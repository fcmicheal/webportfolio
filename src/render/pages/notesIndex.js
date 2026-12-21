import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";
import { readingTime } from "../readingTime.js";

export { readingTime };

export function notesIndex(notes = []) {
  const items = [...notes].sort((a,b) => String(b.date).localeCompare(String(a.date))).map((note) =>
    `    <article class="card">
      <h2><a href="/notes/${encodeURIComponent(note.slug)}/">${escapeHtml(note.title)}</a></h2>
      <time datetime="${escapeHtml(note.date)}">${escapeHtml(note.date)}</time>
      <p>${escapeHtml(note.summary)}</p>
      <p>${readingTime(note.body)} min read</p>
      <ul>${note.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join("")}</ul>
    </article>`).join("\n");
  return pageShell({
    title: "Notes",
    description: "Read technical notes and project write-ups about accessible, reliable software development.",
    path: "/notes/",
    currentPath: "/notes/",
    body: `    <header class="page-intro"><p class="eyebrow">Field notes</p><h1>Notes</h1><p>Ideas, experiments and lessons from the work.</p></header>\n    <section class="project-grid" aria-label="Notes">\n${items}\n    </section>`,
  });
}
