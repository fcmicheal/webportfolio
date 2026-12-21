import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm, readdir, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { build } from "../src/build.js";
import { loadProjects } from "../src/content/loadProjects.js";
import { parseFrontMatter } from "../src/lib/frontMatter.js";
import { validateProject } from "../src/content/projectSchema.js";

async function tempDirectory() {
  return mkdtemp(path.join(os.tmpdir(), "webportfolio-test-"));
}

async function writeProject(directory, filename, fields, body = "") {
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), fields + body, "utf8");
}

const validFields = (extra = "") => `---
title: Test Project
slug: test-project
summary: A test project summary.
date: 2026-12-01
tags: [javascript, css]
featured: true
${extra}---
 
## Overview

Overview text.

## Problem

Problem text.

## Solution

Solution text.

## Technical approach

Approach text.

## Challenges and what I learned

Challenge text.

## Results

Result text.

## Links

Links text.
`;

test("V10: valid project produces home, project index and detail pages", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await writeProject(contentDir, "test.md", validFields(), "\n## Overview\n\nA useful project.");
  await mkdir(publicDir, { recursive: true });
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  await writeFile(path.join(publicDir, "files", "resume.pdf"), Buffer.alloc(122880), "utf8");
  await writeFile(path.join(publicDir, "asset.txt"), "copied", "utf8");

  await build({ contentDir, publicDir, outDir });

  assert.equal(await readFile(path.join(outDir, "index.html"), "utf8").then((s) => s.includes("Test Project")), true);
  assert.equal(await readFile(path.join(outDir, "projects", "index.html"), "utf8").then((s) => s.includes("Test Project")), true);
  const detail = await readFile(path.join(outDir, "projects", "test-project", "index.html"), "utf8");
  assert.match(detail, /Test Project/);
  assert.match(detail, /2026-12-01/);
  assert.match(detail, /javascript/);
  assert.match(detail, /<h2>Overview<\/h2>/);
  assert.equal(await readFile(path.join(outDir, "asset.txt"), "utf8"), "copied");
});

test("V10: missing required fields or invalid date fail with VALIDATION and do not write", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const outDir = path.join(root, "dist");
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "sentinel.txt"), "unchanged", "utf8");

  await writeProject(contentDir, "bad.md", `---
slug: bad-project
summary: Missing title.
date: 2026-02-31
tags: [javascript]
---
`);
  await assert.rejects(build({ contentDir, publicDir: path.join(root, "missing-public"), outDir }), (error) => {
    assert.equal(error.code, "VALIDATION");
    assert.equal(error.file, "bad.md");
    return true;
  });
  assert.equal(await readFile(path.join(outDir, "sentinel.txt"), "utf8"), "unchanged");
});

test("V10: duplicate slugs fail and name both files", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  await writeProject(contentDir, "a.md", validFields(), "");
  await writeProject(contentDir, "b.md", validFields(), "");
  await assert.rejects(build({ contentDir, outDir: path.join(root, "dist") }), (error) => {
    assert.equal(error.code, "DUPLICATE_SLUG");
    assert.match(error.message, /a\.md/);
    assert.match(error.message, /b\.md/);
    return true;
  });
});

test("V10: raw script text is escaped in the built detail page", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  await writeFile(path.join(publicDir, "files", "resume.pdf"), Buffer.alloc(122880), "utf8");
  await writeProject(contentDir, "test.md", validFields(), "\n<script>alert(1)</script>");
  await build({ contentDir, publicDir, outDir });
  const detail = await readFile(path.join(outDir, "projects", "test-project", "index.html"), "utf8");
  assert.match(detail, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(detail, /<script>/);
});

test("V10: Markdown headings, lists, links, emphasis and code become HTML", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const outDir = path.join(root, "dist");
  const body = "\n# Overview\n\nA **bold** *text* [site](https://example.com) `code`\n\n- One\n- Two";
  await writeProject(contentDir, "test.md", validFields(), body);
  await build({ contentDir, outDir });
  const detail = await readFile(path.join(outDir, "projects", "test-project", "index.html"), "utf8");
  assert.match(detail, /<h1>Overview<\/h1>/);
  assert.match(detail, /<strong>bold<\/strong>/);
  assert.match(detail, /<em>text<\/em>/);
  assert.match(detail, /<a href="https:\/\/example\.com">site<\/a>/);
  assert.match(detail, /<code>code<\/code>/);
  assert.match(detail, /<ul><li>One<\/li><li>Two<\/li><\/ul>/);
});

test("V10: repeated builds produce identical output", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const outDir = path.join(root, "dist");
  await writeProject(contentDir, "test.md", validFields(), "\n## Overview");

  await build({ contentDir, outDir });
  const first = await readdir(outDir, { recursive: true });
  const snapshots = [];
  for (const name of first.filter((name) => typeof name === "string").sort()) {
    const full = path.join(outDir, name);
    if ((await stat(full)).isFile()) {
      snapshots.push([name, await readFile(full, "utf8")]);
    }
  }

  await build({ contentDir, outDir });
  const second = await readdir(outDir, { recursive: true });
  const snapshots2 = [];
  for (const name of second.filter((name) => typeof name === "string").sort()) {
    const full = path.join(outDir, name);
    if ((await stat(full)).isFile()) {
      snapshots2.push([name, await readFile(full, "utf8")]);
    }
  }
  assert.deepEqual(snapshots2, snapshots);
});

test("ContentError PARSE is produced for missing front matter closing delimiter", async () => {
  const root = await tempDirectory();
  const text = "---\ntitle: Broken\n";
  assert.throws(
    () => parseFrontMatter(text, "broken.md"),
    (error) => error.code === "PARSE" && error.file === "broken.md",
  );
  await rm(root, { recursive: true, force: true });
});

test("ContentError VALIDATION is produced for invalid project data", () => {
  assert.throws(
    () => validateProject({ title: "", slug: "bad", summary: "", date: "2026-02-31", tags: [] }, "bad.md"),
    (error) => error.code === "VALIDATION" && error.file === "bad.md",
  );
});

test("ContentError DUPLICATE_SLUG is produced by loading duplicate projects", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "projects");
  await writeProject(contentDir, "a.md", validFields(), "");
  await writeProject(contentDir, "b.md", validFields(), "");
  await assert.rejects(loadProjects(contentDir), (error) => {
    assert.equal(error.code, "DUPLICATE_SLUG");
    assert.match(error.message, /a\.md/);
    assert.match(error.message, /b\.md/);
    return true;
  });
});

test("ContentError NOT_FOUND is produced for a missing projects directory", async () => {
  await assert.rejects(loadProjects("Z:/definitely-missing-webportfolio-directory"), (error) => error.code === "NOT_FOUND");
});
