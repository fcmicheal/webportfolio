import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";
import { markdownToHtml } from "../markdown.js";
import { relatedProjects } from "../../content/related.js";
import { imageTag } from "../images.js";

export function projectDetail(project, all = []) {
  const details = [];
  if (project.role) details.push(`<dt>Role</dt><dd>${escapeHtml(project.role)}</dd>`);
  details.push(`<dt>Date</dt><dd><time datetime="${escapeHtml(project.date)}">${escapeHtml(project.date)}</time></dd>`);
  if (project.stack) details.push(`<dt>Stack</dt><dd>${project.stack.map((item) => escapeHtml(item)).join(", ")}</dd>`);
  if (project.liveUrl) details.push(`<dt>Live site</dt><dd><a href="${escapeHtml(project.liveUrl)}">Live site</a></dd>`);
  if (project.repoUrl) details.push(`<dt>Repository</dt><dd><a href="${escapeHtml(project.repoUrl)}">Repository</a></dd>`);
  const related = relatedProjects(project, all);
  const cover = project.cover
    ? imageTag({ src: project.cover, alt: project.coverAlt, eager: true })
    : "";
  const summary = String(project.summary ?? "").trim();
  const description = summary.length >= 50
    ? summary
    : `${summary || "Explore this software development project"}. Read its goals, implementation, results and key lessons.`;
  return pageShell({
    title: project.title,
    description,
    path: `/projects/${encodeURIComponent(project.slug)}/`,
    currentPath: "/projects/",
    body: `    <article class="article-body">
      <header class="page-intro"><p class="eyebrow">${project.type ? escapeHtml(project.type) : "Project"}</p><h1>${escapeHtml(project.title)}</h1><p>${escapeHtml(project.summary)}</p></header>
      ${cover}
      <dl class="project-details">${details.join("")}</dl>
      <ul>${project.tags.map((tag) => `<li>${escapeHtml(tag)}</li>`).join("")}</ul>
${markdownToHtml(project.body ?? "")}
      ${related.length ? `<section><h2>Related projects</h2><ul>${related.map((item) => `<li><a href="/projects/${encodeURIComponent(item.slug)}/">${escapeHtml(item.title)}</a></li>`).join("")}</ul></section>` : ""}
    </article>`,
  });
}
