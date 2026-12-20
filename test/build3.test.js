import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { normalizeStoredTheme, nextTheme } from "../src/shared/theme.js";
import {
  contentType,
  createDevServer,
  isTraversalAttempt,
  resolveRequestPath,
} from "../src/http/devServer.js";

test("normalizeStoredTheme accepts only light and dark", () => {
  assert.equal(normalizeStoredTheme("light"), "light");
  assert.equal(normalizeStoredTheme("dark"), "dark");
  assert.equal(normalizeStoredTheme("blue"), null);
  assert.equal(normalizeStoredTheme(null), null);
});

test("nextTheme toggles in both directions", () => {
  assert.equal(nextTheme("light"), "dark");
  assert.equal(nextTheme("dark"), "light");
  assert.equal(nextTheme("invalid"), "dark");
});

test("path resolver rejects plain and encoded traversal attempts", () => {
  const root = path.resolve("dist");
  assert.equal(isTraversalAttempt("../secret.txt"), true);
  assert.equal(isTraversalAttempt("/%2e%2e%2fsecret.txt"), true);
  assert.equal(isTraversalAttempt("/%2e%2e\\secret.txt"), true);
  assert.equal(resolveRequestPath("../secret.txt", root), null);
  assert.equal(resolveRequestPath("/%2e%2e%2fsecret.txt", root), null);
  assert.equal(resolveRequestPath("/%2e%2e%5csecret.txt", root), null);
});

test("content types cover HTML, CSS, JavaScript and JSON", () => {
  assert.match(contentType("index.html"), /^text\/html/);
  assert.match(contentType("tokens.css"), /^text\/css/);
  assert.match(contentType("nav.js"), /^text\/javascript/);
  assert.match(contentType("data.json"), /^application\/json/);
  assert.equal(contentType("archive.unknown"), "application/octet-stream");
});

test("GET /health returns JSON status", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-server-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(root, { recursive: true });
  const server = createDevServer({ distDir: root });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/health`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/json; charset=utf-8");
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("server serves a real dist file and returns plain 404", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "webportfolio-http-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, "css"), { recursive: true });
  await writeFile(path.join(root, "css", "base.css"), "body{}", "utf8");

  const server = createDevServer({ distDir: root });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const address = server.address();

  const cssResponse = await fetch(`http://127.0.0.1:${address.port}/css/base.css`);
  assert.equal(cssResponse.status, 200);
  assert.equal(cssResponse.headers.get("content-type"), "text/css; charset=utf-8");
  assert.equal(await cssResponse.text(), "body{}");

  const missingResponse = await fetch(`http://127.0.0.1:${address.port}/missing-page`);
  assert.equal(missingResponse.status, 404);
  assert.equal(await missingResponse.text(), "404 Not Found");
});
