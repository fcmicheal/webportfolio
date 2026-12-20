import test from "node:test";
import assert from "node:assert/strict";
import { escapeHtml } from "../src/render/escape.js";
import { markdownToHtml } from "../src/render/markdown.js";

test("escapeHtml escapes all five special characters", () => {
  assert.equal(
    escapeHtml(`& < > " '`),
    "&amp; &lt; &gt; &quot; &#39;",
  );
});

test("javascript links are refused", () => {
  const html = markdownToHtml("[unsafe](javascript:alert(1))");
  assert.doesNotMatch(html, /href=/);
  assert.match(html, /unsafe/);
});

test("nested unordered and ordered lists render nested elements", () => {
  const html = markdownToHtml("- Parent\n  - Child\n  - Other\n- Next\n\n1. First\n   1. Nested");
  assert.match(html, /<ul>[\s\S]*<li>Parent<ul><li>Child<\/li>[\s\S]*<\/li>[\s\S]*<\/ul>/);
  assert.match(html, /<ol><li>First<ol><li>Nested<\/li><\/ol><\/li><\/ol>/);
});

test("markdown converts headings, paragraphs, emphasis, code, links, quotes and fences", () => {
  const markdown = [
    "# Heading",
    "",
    "A **bold** and *italic* paragraph with `code` and [link](https://example.com).",
    "",
    "- Item",
    "",
    "1. First",
    "",
    "> Quote",
    "",
    "```html",
    "<script>alert(1)</script>",
    "```",
  ].join("\n");
  const html = markdownToHtml(markdown);
  assert.match(html, /<h1>Heading<\/h1>/);
  assert.match(html, /<strong>bold<\/strong>/);
  assert.match(html, /<em>italic<\/em>/);
  assert.match(html, /<code>code<\/code>/);
  assert.match(html, /<a href="https:\/\/example\.com">link<\/a>/);
  assert.match(html, /<ul><li>Item<\/li><\/ul>/);
  assert.match(html, /<ol><li>First<\/li><\/ol>/);
  assert.match(html, /<blockquote><p>Quote<\/p><\/blockquote>/);
  assert.match(html, /<pre><code>&lt;script&gt;alert\(1\)&lt;\/script&gt;<\/code><\/pre>/);
});

test("an empty Markdown body renders no body content", () => {
  assert.equal(markdownToHtml(""), "");
  assert.equal(markdownToHtml("   \n"), "");
});
