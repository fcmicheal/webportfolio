import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { highlight } from "../src/render/highlight.js";
import { markdownToHtml } from "../src/render/markdown.js";
import { pngSize, svgSize, imageTag } from "../src/render/images.js";
import { relatedProjects } from "../src/content/related.js";
import { readingTime } from "../src/render/readingTime.js";
import { feedXml } from "../src/render/feed.js";
import { build } from "../src/build.js";

const fullBody = `\n## Overview\nOverview text.\n## Problem\nProblem text.\n## Solution\nSolution text.\n## Technical approach\nApproach text.\n## Challenges and what I learned\nChallenge text.\n## Results\nResult text.\n## Links\nLinks text.\n`;

async function tempDirectory() {
  return mkdtemp(path.join(os.tmpdir(), "webportfolio-build5-test-"));
}

test("V03 highlighter colours JS, supports unterminated strings and escapes script text", () => {
  const html = highlight("const n = 42; // note\nconst s = \"safe\"", "js");
  assert.match(html, /tok-keyword/);
  assert.match(html, /tok-number/);
  assert.match(html, /tok-comment/);
  assert.match(html, /tok-string/);
  assert.match(highlight('const s = "unterminated', "js"), /tok-string/);
  assert.equal(highlight("</script>", "js").includes("&lt;/script&gt;"), true);
  assert.doesNotMatch(highlight("</script>", "js"), /<script>/);
  assert.equal(highlight("<b>", "unknown"), "&lt;b&gt;");
});

test("V03 markdown fences use the highlighter for known languages", () => {
  const html = markdownToHtml("```js\nconst n = 12;\n```");
  assert.match(html, /<span class="tok-keyword">const<\/span>/);
  assert.match(html, /<span class="tok-number">12<\/span>/);
  assert.match(markdownToHtml("```txt\n<script>\n```"), /&lt;script&gt;/);
});

test("V03 PNG and SVG readers and image tags read dimensions", async (t) => {
  const png = Buffer.alloc(24);
  png.writeUInt32BE(0x89504e47, 0);
  png.writeUInt32BE(0x0d0a1a0a, 4);
  png.writeUInt32BE(640, 16);
  png.writeUInt32BE(480, 20);
  assert.deepEqual(pngSize(png), { width: 640, height: 480 });
  assert.deepEqual(svgSize('<svg viewBox="0 0 300 200"></svg>'), { width: 300, height: 200 });

  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const fixture = path.join(root, "fixture.svg");
  await writeFile(fixture, '<svg viewBox="0 0 300 200"></svg>', "utf8");
  const html = imageTag({ src: fixture, alt: "" });
  assert.match(html, /alt=""/);
});

test("V03 related projects rank shared tags and return no matches", () => {
  const a = { slug: "a", date: "2026-01-01", tags: ["js", "css"] };
  const b = { slug: "b", date: "2026-03-01", tags: ["js"] };
  const c = { slug: "c", date: "2026-04-01", tags: ["js", "css", "node"] };
  const d = { slug: "d", date: "2026-05-01", tags: ["ruby"] };
  assert.deepEqual(relatedProjects(a, [a,b,c,d]).map((item) => item.slug), ["c", "b"]);
  assert.deepEqual(relatedProjects(d, [a,b,c,d]), []);
});

test("V09 reading time, RSS escaping and drafts", async (t) => {
  assert.equal(readingTime("word ".repeat(650)), 4);
  const xml = feedXml([{ title: "A & <tag> > B", slug: "a", date: "2026-12-01", summary: "Summary" }], { name: "Test", url: "https://example.com", tagline: "Tag" });
  assert.match(xml, /A &amp; &lt;tag&gt; &gt; B/);
  assert.match(xml, /https:\/\/example\.com\/notes\/a\//);

  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const projectsDir = path.join(root, "projects");
  const notesDir = path.join(root, "notes");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await mkdir(projectsDir, { recursive: true });
  await mkdir(notesDir, { recursive: true });
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  await writeFile(path.join(publicDir, "files", "resume.pdf"), Buffer.alloc(122880), "utf8");
  await writeFile(path.join(projectsDir, "test.md"), `---
title: Test
slug: test
summary: Summary
date: 2026-12-01
tags: [javascript]
---
${fullBody}`, "utf8");
  await writeFile(path.join(notesDir, "public.md"), `---
title: Public & <Note>
slug: public
date: 2026-12-10
summary: Summary
tags: [javascript]
draft: false
---
${"word ".repeat(650)}`, "utf8");
  await writeFile(path.join(notesDir, "draft.md"), `---
title: Draft
slug: draft
date: 2026-12-11
summary: Draft summary
tags: [javascript]
draft: true
---
Draft body`, "utf8");

  await build({ projectsDir, notesDir, publicDir, outDir });
  const index = await readFile(path.join(outDir, "notes", "index.html"), "utf8");
  assert.match(index, /Public &amp; &lt;Note&gt;/);
  assert.match(index, /4 min read/);
  assert.doesNotMatch(index, /Draft/);
  assert.doesNotMatch(await readFile(path.join(outDir, "notes", "feed.xml"), "utf8"), /Draft/);
});

test("V03 build fails for a missing heading and leaves existing output unchanged", async (t) => {
  const root = await tempDirectory();
  t.after(() => rm(root, { recursive: true, force: true }));
  const projectsDir = path.join(root, "projects");
  const publicDir = path.join(root, "public");
  const outDir = path.join(root, "dist");
  await mkdir(projectsDir, { recursive: true });
  await mkdir(publicDir, { recursive: true });
  await mkdir(path.join(publicDir, "files"), { recursive: true });
  await writeFile(path.join(publicDir, "files", "resume.pdf"), Buffer.alloc(122880), "utf8");
  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "sentinel.txt"), "unchanged", "utf8");
  await writeFile(path.join(projectsDir, "bad.md"), `---
title: Bad
slug: bad
summary: Summary
date: 2026-12-01
tags: [javascript]
---
## Overview
## Problem
`, "utf8");
  await assert.rejects(build({ projectsDir, publicDir, outDir }), (error) => {
    assert.equal(error.code, "VALIDATION");
    assert.equal(error.file, "bad.md");
    assert.match(error.message, /Solution|Results|Links/);
    return true;
  });
  assert.equal(await readFile(path.join(outDir, "sentinel.txt"), "utf8"), "unchanged");
});
