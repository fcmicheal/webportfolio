import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";
import { markdownToHtml } from "../markdown.js";

export function projectDetail(project) {
  return pageShell({
    title: project.title,
    description: project.summary,
    body: `    <article>
      <h1>${escapeHtml(project.title)}</h1>
      <time datetime="${escapeHtml(project.date)}">${escapeHtml(project.date)}</time>
      <ul>${project.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}</ul>
${markdownToHtml(project.body ?? "")}
    </article>`,
  });
}
