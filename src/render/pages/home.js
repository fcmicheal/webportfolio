import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function home(projectsOrData, siteOrResumeSize) {
  const data = projectsOrData && !Array.isArray(projectsOrData) ? projectsOrData : { projects: projectsOrData ?? [], site: siteOrResumeSize };
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const site = data.site && typeof data.site === "object" ? data.site : (
    siteOrResumeSize && typeof siteOrResumeSize === "object" && !Object.hasOwn(siteOrResumeSize, "resumeSize") ? siteOrResumeSize : {}
  );
  const resumeSize = data.resumeSize ?? (siteOrResumeSize && typeof siteOrResumeSize === "object" ? siteOrResumeSize.resumeSize : null);
  const featured = [...projects]
    .filter((project) => project.featured)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 3);
  const selected = featured.length > 0
    ? featured
    : [...projects].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
  const cards = selected.map((project) =>
    `    <article class="card">
      <h2><a href="/projects/${encodeURIComponent(project.slug)}/">${escapeHtml(project.title)}</a></h2>
      <p>${escapeHtml(project.summary)}</p>
      <ul>${(project.tags ?? []).map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join("")}</ul>
    </article>`,
  ).join("\n");

  return pageShell({
    title: site.name ? `${site.name} - Developer Portfolio` : "Developer Portfolio",
    description: site.tagline || "Selected software development projects",
    body: `    <section class="hero">
      <h1>${escapeHtml(site.name || "Developer Portfolio")}</h1>
      <p class="hero__role">${escapeHtml(site.role || "Software developer")}</p>
      ${site.tagline ? `<p>${escapeHtml(site.tagline)}</p>` : ""}
      <p>
        <a class="button" href="/projects/">View projects</a>
        <a class="button" href="mailto:${escapeHtml(site.email || "")}">Contact me</a>
      </p>
    </section>
    <section class="project-grid" aria-label="Selected projects">
${cards}
    </section>
    ${site.about ? `<section><h2>About</h2><p>${escapeHtml(site.about)}</p><a href="/about/">More about me</a></section>` : ""}
    ${site.skills ? `<section><h2>Skills snapshot</h2><ul>${[...(site.skills.strong ?? [])].slice(0, 8).map((skill) => `<li class="tag">${escapeHtml(skill)}</li>`).join("")}</ul></section>` : ""}
    <section><h2>Let us work together</h2><p>Interested in a project or role? Get in touch.</p><a class="button" href="/about/">Get in touch</a>${resumeSize ? ` <a href="/files/resume.pdf" download>Download résumé</a> <span>PDF, ${resumeSize} KB</span>` : ""}</section>`,
  });
}
