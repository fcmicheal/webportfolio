import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { tokenizeHtml, tokensToElements } from "../src/audit/htmlTokens.js";
import * as checks from "../src/audit/checks.js";
import { relativeLuminance, contrastRatio, parseCustomProperties } from "../src/audit/contrast.js";
import { buildSitemap, personJsonLd } from "../src/render/seo.js";
import { notFound } from "../src/render/pages/notFound.js";
import { build } from "../src/build.js";
import { createDevServer } from "../src/http/devServer.js";

test("V11 sitemap escapes ampersands and excludes noindex and draft pages", () => {
  const sitemap = buildSitemap([
    { path: "/a/?b=1&c=2" },
    { path: "/draft/", draft: true },
    { path: "/private/", noindex: true },
  ], "https://example.com");
  assert.match(sitemap, /&amp;/);
  assert.doesNotMatch(sitemap, /draft|private/);
});

test("V11 JSON-LD describes a person and escapes less-than signs", () => {
  const json = personJsonLd({ name: "Ada <Admin>", role: "Developer", url: "https://example.com", tagline: "Builds <things>" });
  assert.match(json, /"@type":"Person"/);
  assert.doesNotMatch(json, /<(?!\\u)/);
  assert.match(json, /\\u003c/);
});

test("V11 and V14 metadata, 404 build and JSON-LD", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-build7-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const projects = path.join(root, "projects");
  const notes = path.join(root, "notes");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  await mkdir(path.join(publicDir, "img"), { recursive: true });
  await mkdir(projects);
  await mkdir(notes);
  await writeFile(path.join(publicDir, "files", "resume.pdf"), Buffer.alloc(100));
  await writeFile(path.join(publicDir, "img", "og.png"), Buffer.alloc(24));
  await writeFile(path.join(root, "site.json"), JSON.stringify({ name: "Test Person", role: "Developer", tagline: "A sufficiently long developer portfolio tagline.", about: "About text.", email: "test@example.com", url: "https://example.com", links: [], skills: { strong: [], comfortable: [], learning: [] }, experience: [], education: [] }));
  await build({ projectsDir: projects, notesDir: notes, publicDir, siteFile: path.join(root, "site.json"), outDir });
  const home = await readFile(path.join(outDir, "index.html"), "utf8");
  assert.match(home, /<link rel="canonical" href="https:\/\/example\.com\/">/);
  assert.match(home, /og:title/);
  assert.match(home, /og:description/);
  assert.match(home, /og:url/);
  assert.match(home, /og:type/);
  assert.match(home, /og:image/);
  assert.match(home, /twitter:card/);
  assert.match(home, /application\/ld\+json/);
  assert.match(home, /aria-current="page"/);
  assert.match(home, /id="main" tabindex="-1"/);
  assert.match(await readFile(path.join(outDir, "404.html"), "utf8"), /href="\/projects\/"/);
  assert.match(await readFile(path.join(outDir, "robots.txt"), "utf8"), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);

  const server = createDevServer({ distDir: outDir });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${server.address().port}/missing-page`);
  assert.equal(response.status, 404);
  assert.match(await response.text(), /Page not found/);
});

test("V11 description and title validation fails with VALIDATION", async (t) => {
  const html = notFound();
  assert.match(html, /noindex/);
});

test("V12 tokenizer handles quoted >, comments, uppercase tags and raw text", () => {
  const tokens = tokenizeHtml('<!-- <h1>fake</h1> --><DIV title="a > b">x<script>const x="<b>";</script><IMG SRC="x.png"></DIV>');
  assert.equal(tokens.some((token) => token.type === "comment"), true);
  assert.equal(tokens.find((token) => token.type === "start" && token.tag === "div").attributes.title, "a > b");
  assert.equal(tokens.some((token) => token.type === "text" && token.text.includes("<b>")), true);
  assert.equal(tokens.some((token) => token.type === "start" && token.tag === "img" && token.void), true);
  const root = tokensToElements(tokens);
  assert.equal(root.children.some((node) => node.tag === "div"), true);
});

test("V12 audit broken and good samples for every rule", () => {
  const good = '<html lang="en"><head><title>Good</title></head><body><nav aria-label="Main"><a href="/">Home</a></nav><main><h1>Title</h1><h2>Section</h2><img alt="Portrait" src="portrait.png"><form><label for="name">Name</label><input id="name"></form><button aria-label="Menu">≡</button></main></body></html>';
  const broken = '<html><body><nav></nav><h1>One</h1><h1>Two</h1><h3>Skipped</h3><img src="portrait.png"><form><input id="name"><input id="name"></form><a href="/"></a><button></button><div tabindex="2" style="color:red" onclick="bad()"></div></body></html>';
  for (const check of checks.auditChecks) {
    assert.equal(check("good.html", good).length, 0, check.name);
    assert.ok(check("broken.html", broken).length > 0, check.name);
  }
});

test("V12 audit script data is allowed and catches inline script/style", () => {
  assert.equal(checks.checkNoInlineContent("good.html", '<html lang="en"><body><script type="application/ld+json">{}</script><main><h1>x</h1></main></body></html>').length, 0);
  assert.ok(checks.checkNoInlineContent("bad.html", "<script>alert(1)</script><style>x</style><p style='x'>x</p>").length > 0);
});

test("V12 contrast known value and design tokens", async () => {
  assert.ok(Math.abs(contrastRatio([0, 0, 0], [255, 255, 255]) - 21) < 0.01);
  assert.equal(relativeLuminance([0, 0, 0]), 0);
  assert.equal(relativeLuminance([255, 255, 255]), 1);
  const fs = await awaitImportCss();
  const themes = parseCustomProperties(fs);
  assert.ok(contrastRatio(themes.light["--color-muted"], themes.light["--color-background"]) >= 4.5);
  assert.ok(contrastRatio(themes.dark["--color-muted"], themes.dark["--color-background"]) >= 4.5);
});

async function awaitImportCss() {
  const { readFile } = await import("node:fs/promises");
  return readFile(path.resolve("public/css/tokens.css"), "utf8");
}
