import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";
import { markdownToHtml } from "../markdown.js";
import { readingTime } from "../readingTime.js";

export function noteDetail(note) {
  const summary = String(note.summary ?? "").trim();
  const description = summary.length >= 50
    ? summary
    : `${summary || "Read this technical note"}. Learn practical ideas about software development and accessibility.`;
  const articleBody = markdownToHtml(note.body ?? "").replace(/<h1\b/g, "<h2").replace(/<\/h1>/g, "</h2>");
  return pageShell({
    title: note.title,
    description,
    path: `/notes/${encodeURIComponent(note.slug)}/`,
    currentPath: "/notes/",
    body: `    <article class="article-body">
      <header class="page-intro"><p class="eyebrow">Note</p><h1>${escapeHtml(note.title)}</h1></header>
      <time datetime="${escapeHtml(note.date)}">${escapeHtml(note.date)}</time>
      <p>${readingTime(note.body)} min read</p>
      <ul>${note.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join("")}</ul>
${articleBody}
    </article>`,
  });
}
