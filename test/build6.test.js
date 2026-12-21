import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { validateContactMessage } from "../src/domain/contactMessage.js";
import { createRateLimiter } from "../src/lib/rateLimit.js";
import { appendMessage } from "../src/repositories/messageStore.js";
import { createContactService } from "../src/services/contactService.js";
import { createDevServer } from "../src/http/devServer.js";
import { contact } from "../src/render/pages/contact.js";
import { build } from "../src/build.js";

async function startServer(options = {}) {
  const server = createDevServer({ distDir: options.distDir ?? "dist", ...options });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { server, address: server.address() };
}

test("V06 validation trims text and reports every wrong field", () => {
  const clean = validateContactMessage({ name: "  Ada  ", email: " ada@example.com ", message: "  A useful message  " });
  assert.deepEqual(clean, { name: "Ada", email: "ada@example.com", message: "A useful message" });
  assert.throws(
    () => validateContactMessage({ name: " ", email: "bad", message: "short" }),
    (error) => error.code === "VALIDATION" &&
      Object.keys(error.fields).sort().join(",") === "email,message,name",
  );
});

test("V06 sliding limiter supports a fake clock and expires at the exact window end", () => {
  let time = 1000;
  const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => time });
  assert.equal(limiter("visitor").allowed, true);
  assert.equal(limiter("visitor").allowed, true);
  assert.equal(limiter("visitor").allowed, false);
  assert.equal(limiter("visitor").retryAfterSeconds, 1);
  time = 2000;
  assert.equal(limiter("visitor").allowed, true);
});

test("V06 honeypot looks successful and saves nothing", async () => {
  const saved = [];
  const service = createContactService({
    limiter: createRateLimiter({ limit: 5, windowMs: 60_000 }),
    storage: async (message) => saved.push(message),
  });
  assert.deepEqual(await service.sendMessage({
    input: { name: "", website: "filled", message: "" },
    ip: "198.51.100.1",
  }), { ok: true });
  assert.equal(saved.length, 0);
});

test("V06 message store creates JSONL data and preserves script text", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-message-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const record = await appendMessage({
    name: "Ada",
    email: "ada@example.com",
    message: "<script>alert(1)</script>",
  }, { dataDir: root, now: 1_700_000_000_000 });
  const text = await readFile(path.join(root, "messages.jsonl"), "utf8");
  const stored = JSON.parse(text.trim());
  assert.equal(stored.message, "<script>alert(1)</script>");
  assert.equal(record.message, "<script>alert(1)</script>");
  assert.equal(typeof record.id, "string");
  assert.equal(record.createdAt, new Date(1_700_000_000_000).toISOString());
});

test("V06 contact page is labelled, includes honeypot and noscript mailto", () => {
  const html = contact({ site: { email: "owner@example.com" } });
  assert.match(html, /<label for="contact-name">Name<\/label>/);
  assert.match(html, /<label for="contact-email">Email<\/label>/);
  assert.match(html, /tabindex="-1"/);
  assert.match(html, /autocomplete="off"/);
  assert.match(html, /<noscript>/);
  assert.match(html, /mailto:owner@example\.com/);
  assert.match(html, /script type="module" src="\/js\/contactForm\.js"/);
});

test("V06 real server validates, saves, limits and handles unknown API routes", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-api-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  let saved = [];
  const limiter = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000, now: Date.now });
  const service = createContactService({
    limiter,
    storage: async (message) => saved.push(message),
  });
  const { server, address } = await startServer({ distDir: root, contactService: service });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${address.port}`;

  let response = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "", email: "bad", message: "no" }),
  });
  assert.equal(response.status, 400);
  const validation = await response.json();
  assert.equal(validation.error.code, "VALIDATION");
  assert.ok(validation.error.fields.name);
  assert.equal(saved.length, 0);

  for (let index = 0; index < 4; index++) {
    response = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Ada", email: "ada@example.com", message: `A useful message ${index}` }),
    });
    assert.equal(response.status, 201);
  }
  assert.equal(saved.length, 4);

  response = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Ada", email: "ada@example.com", message: "A useful sixth message" }),
  });
  assert.equal(response.status, 429);
  assert.ok(response.headers.get("retry-after"));
  assert.equal((await response.json()).error.code, "RATE_LIMITED");

  response = await fetch(`${base}/api/unknown`);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).error.code, "NOT_FOUND");
});

test("V06 real server rejects invalid JSON and bodies over 10 KB", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-body-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const { server, address } = await startServer({ distDir: root });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${address.port}`;

  let response = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{bad",
  });
  assert.equal(response.status, 400);
  assert.equal((await response.json()).error.code, "INVALID_JSON");

  response = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: " ".repeat(10 * 1024 + 1),
  });
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, "BODY_TOO_LARGE");
});

test("V06 build includes the contact page and script", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-build6-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await mkdir(path.join(contentDir, "projects"), { recursive: true });
  await mkdir(path.join(contentDir, "notes"), { recursive: true });
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  await writeFile(path.join(publicDir, "files", "resume.pdf"), Buffer.alloc(122880), "utf8");
  await writeFile(path.join(contentDir, "site.json"), JSON.stringify({
    name: "Test",
    role: "Developer",
    tagline: "Tag",
    about: "About",
    email: "test@example.com",
    url: "https://example.com",
    links: [],
    skills: { strong: [], comfortable: [], learning: [] },
    experience: [],
    education: [],
  }), "utf8");
  await build({
    projectsDir: path.join(contentDir, "projects"),
    notesDir: path.join(contentDir, "notes"),
    publicDir,
    siteFile: path.join(contentDir, "site.json"),
    outDir,
  });
  const html = await readFile(path.join(outDir, "contact", "index.html"), "utf8");
  assert.match(html, /<form class="contact-form"/);
  assert.match(html, /\/js\/contactForm\.js/);
});
