import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function projectsIndex(projectsOrData) {
  const projects = Array.isArray(projectsOrData) ? projectsOrData : projectsOrData.projects ?? [];
  const cards = projects.map((project) =>
    `    <article class="card">
      <h2><a href="/projects/${encodeURIComponent(project.slug)}/">${escapeHtml(project.title)}</a></h2>
      <p>${escapeHtml(project.summary)}</p>
      <p><time datetime="${escapeHtml(project.date)}">${escapeHtml(project.date)}</time></p>
      <ul>${project.tags.map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join("")}</ul>
    </article>`,
  ).join("\n");

  return pageShell({
    title: "Projects",
    description: "Projects by the developer",
    body: `    <h1>Projects</h1>
    <section class="project-grid" aria-label="Projects">
${cards}
    </section>`,
  });
}
