import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function projects(projectsOrData) {
  const projects = Array.isArray(projectsOrData) ? projectsOrData : projectsOrData?.projects ?? [];
  const tags = [...new Set(projects.flatMap((project) => project.tags ?? []))].sort();
  const types = [...new Set(projects.map((project) => project.type).filter(Boolean))].sort();

  const cards = projects.map((project) => {
    const title = escapeHtml(project.title);
    const summary = escapeHtml(project.summary);
    const stack = (project.stack ?? []).join(" ");
    return `    <article class="card project-card" data-project-card data-title="${title}" data-summary="${summary}" data-stack="${escapeHtml(stack)}"${project.type ? ` data-type="${escapeHtml(project.type)}"` : ""}>
      <h2><a href="/projects/${encodeURIComponent(project.slug)}/">${title}</a></h2>
      <p>${summary}</p>
      ${project.type ? `<p class="tag">${escapeHtml(project.type)}</p>` : ""}
      <ul class="tag-list">${(project.tags ?? []).map((tag) => `<li class="tag" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</li>`).join("")}</ul>
    </article>`;
  }).join("\n");

  return pageShell({
    title: "Projects",
    description: "Search and filter software development projects, case studies and technical work.",
    path: "/projects/",
    currentPath: "/projects/",
    body: `    <header class="page-intro"><p class="eyebrow">Selected work</p><h1>Projects</h1><p>Interfaces, systems and tools built with care.</p></header>
    <form class="filters" role="search" data-project-filters>
      <div>
        <label for="project-search">Search projects</label>
        <input id="project-search" name="q" type="search" autocomplete="off">
      </div>
      <fieldset>
        <legend>Filter by tag</legend>
        <button class="tag" type="button" data-tag-button data-tag="">All tags</button>
${tags.map((tag) => `        <button class="tag" type="button" data-tag-button data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join("\n")}
      </fieldset>
      ${types.length ? `<fieldset><legend>Filter by type</legend>
        <button class="tag" type="button" data-type-button data-type="">All types</button>
${types.map((type) => `        <button class="tag" type="button" data-type-button data-type="${escapeHtml(type)}">${escapeHtml(type)}</button>`).join("\n")}
      </fieldset>` : ""}
      <button class="button" type="button" data-clear-filters>Clear filters</button>
    </form>
    <p aria-live="polite" aria-atomic="true" data-filter-status></p>
    <p data-no-results hidden>No projects match</p>
    <section class="project-grid" aria-label="Projects">
${cards}
    </section>`,
    extraScripts: `  <script type="module" src="/js/projectFilter.js"></script>`,
  });
}
