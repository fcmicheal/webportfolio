import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm, readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { filterProjects } from "../src/shared/filterProjects.js";
import { loadSite } from "../src/content/loadSite.js";
import { home } from "../src/render/pages/home.js";
import { projects as projectsPage } from "../src/render/pages/projects.js";
import { about } from "../src/render/pages/about.js";
import { build } from "../src/build.js";

async function tempDirectory() {
  return mkdtemp(path.join(os.tmpdir(), "webportfolio-build4-test-"));
}

const sampleProjects = [
  { title: "Budget Tracker", summary: "Monthly planning", tags: ["javascript", "css"], stack: ["node"], type: "web-app", date: "2026-01-01", featured: true },
  { title: "Task API", summary: "Team operations", tags: ["node", "sql"], stack: ["express"], type: "api", date: "2026-02-01", featured: false },
];

test("filterProjects supports each filter, combined filters, case and empty results", () => {
  assert.deepEqual(filterProjects(sampleProjects, { q: "BUDGET" }).map((project) => project.title), ["Budget Tracker"]);
  assert.deepEqual(filterProjects(sampleProjects, { tag: "node" }).map((project) => project.title), ["Task API"]);
  assert.deepEqual(filterProjects(sampleProjects, { type: "web-app" }).map((project) => project.title), ["Budget Tracker"]);
  assert.deepEqual(filterProjects(sampleProjects, { q: "team", tag: "node", type: "api" }).map((project) => project.title), ["Task API"]);
  assert.deepEqual(filterProjects(sampleProjects, { q: "missing" }), []);
});

test("filterProjects is pure and does not mutate its input", () => {
  const original = structuredClone(sampleProjects);
  const result = filterProjects(sampleProjects, { tag: "node" });
  assert.notEqual(result, sampleProjects);
  assert.deepEqual(sampleProjects, original);
});

test("loadSite reports missing and wrong fields with VALIDATION", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const missing = path.join(root, "missing.json");
  await writeFile(missing, JSON.stringify({ name: "Test" }), "utf8");
  await assert.rejects(loadSite(missing), (error) => error.code === "VALIDATION" && /role/.test(error.message));

  const wrong = path.join(root, "wrong.json");
  await writeFile(wrong, JSON.stringify({ name: "Test", role: 42 }), "utf8");
  await assert.rejects(loadSite(wrong), (error) => error.code === "VALIDATION" && /role/.test(error.message));
});

test("home chooses newest featured projects and falls back to newest projects", () => {
  const site = { name: "Test", role: "Developer", tagline: "Building", about: "Story", email: "test@example.com", skills: { strong: ["JavaScript"] } };
  const projects = [
    { title: "Old", summary: "Old summary", tags: ["css"], date: "2024-01-01", featured: true, slug: "old" },
    { title: "New", summary: "New summary", tags: ["node"], date: "2026-01-01", featured: true, slug: "new" },
  ];
  assert.match(home({ projects, site }), /New/);

  const fallback = home({ projects: [
    { title: "A", summary: "", tags: [], date: "2026-01-01", featured: false, slug: "a" },
    { title: "B", summary: "", tags: [], date: "2026-03-01", featured: false, slug: "b" },
  ], site });
  assert.match(fallback, />B</);
});

test("home, projects and about pages contain exactly one h1", () => {
  const site = { name: "Test", role: "Developer", tagline: "Tag", about: "Story", email: "test@example.com", skills: { strong: [], comfortable: [], learning: [] }, experience: [], education: "School" };
  for (const html of [home({ projects: sampleProjects, site }), projectsPage(sampleProjects), about(site)]) {
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  }
});

test("build fails with RESUME_MISSING when the PDF is absent", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const contentDir = path.join(root, "content");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await mkdir(contentDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });
  await writeFile(path.join(contentDir, "test.md"), `---
title: Test
slug: test
summary: Test summary
date: 2026-01-01
tags: [javascript]
---
 
## Overview

Overview.

## Problem

Problem.

## Solution

Solution.

## Technical approach

Approach.

## Challenges and what I learned

Challenges.

## Results

Results.

## Links

Links.
`, "utf8");

  await assert.rejects(build({ contentDir, publicDir, outDir }), (error) => error.code === "RESUME_MISSING");
});

test("built résumé link contains the real 120 KB size", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const publicDir = path.join(root, "public");
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  const resume = path.join(publicDir, "files", "resume.pdf");
  await writeFile(resume, Buffer.alloc(122880), "utf8");
  assert.equal((await stat(resume)).size, 122880);

  const contentDir = path.join(root, "content");
  await mkdir(contentDir, { recursive: true });
  await writeFile(path.join(contentDir, "test.md"), `---
title: Test
slug: test
summary: Test summary
date: 2026-01-01
tags: [javascript]
---
 
## Overview

Overview.

## Problem

Problem.

## Solution

Solution.

## Technical approach

Approach.

## Challenges and what I learned

Challenges.

## Results

Results.

## Links

Links.
`, "utf8");
  await build({ contentDir, publicDir, outDir: path.join(root, "dist") });
  const html = await readFile(path.join(root, "dist", "index.html"), "utf8");
  assert.match(html, /Download résumé/);
  assert.match(html, /PDF, 120 KB/);
});
