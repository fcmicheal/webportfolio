import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function home(projectsOrData) {
  const projects = Array.isArray(projectsOrData) ? projectsOrData : projectsOrData.projects ?? [];
  const cards = projects.map((project) =>
    `    <article class="card">
      <h2><a href="/projects/${encodeURIComponent(project.slug)}/">${escapeHtml(project.title)}</a></h2>
      <p>${escapeHtml(project.summary)}</p>
    </article>`,
  ).join("\n");

  return pageShell({
    title: "Developer Portfolio",
    description: "Selected software development projects",
    body: `    <h1>Developer Portfolio</h1>
    <p>Selected projects and case studies.</p>
    <section class="project-grid" aria-label="Selected projects">
${cards}
    </section>`,
  });
}
