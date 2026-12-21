import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";
import { markdownToHtml } from "../markdown.js";
import { readingTime } from "../readingTime.js";

export function noteDetail(note) {
  return pageShell({
    title: note.title,
    description: note.summary,
    body: `    <article class="article-body">
      <header class="page-intro"><p class="eyebrow">Note</p><h1>${escapeHtml(note.title)}</h1></header>
      <time datetime="${escapeHtml(note.date)}">${escapeHtml(note.date)}</time>
      <p>${readingTime(note.body)} min read</p>
      <ul>${note.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join("")}</ul>
${markdownToHtml(note.body ?? "")}
    </article>`,
  });
}
