import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function home(projectsOrData, siteOrResumeSize) {
  const data = projectsOrData && !Array.isArray(projectsOrData) ? projectsOrData : { projects: projectsOrData ?? [], site: siteOrResumeSize };
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const site = data.site && typeof data.site === "object" ? data.site : (
    siteOrResumeSize && typeof siteOrResumeSize === "object" && !Object.hasOwn(siteOrResumeSize, "resumeSize") ? siteOrResumeSize : {}
  );
  const resumeSize = data.resumeSize ?? (siteOrResumeSize && typeof siteOrResumeSize === "object" ? siteOrResumeSize.resumeSize : null);
  const structuredData = data.structuredData ? `  <script type="application/ld+json">${data.structuredData}</script>` : "";
  const featured = [...projects]
    .filter((project) => project.featured)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 3);
  const selected = featured.length > 0
    ? featured
    : [...projects].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
  const cards = selected.map((project) =>
    `    <article class="card project-card">
      <h2><a href="/projects/${encodeURIComponent(project.slug)}/">${escapeHtml(project.title)}</a></h2>
      <p>${escapeHtml(project.summary)}</p>
      <ul class="tag-list">${(project.tags ?? []).map((tag) => `<li class="tag">${escapeHtml(tag)}</li>`).join("")}</ul>
    </article>`,
  ).join("\n");

  return pageShell({
    title: site.name ? `${site.name} - Developer Portfolio` : "Developer Portfolio",
    description: (() => {
      const text = String(site.tagline ?? "").trim();
      return text.length >= 50
        ? text
        : "Selected software development projects and practical engineering case studies.";
    })(),
    path: "/",
    currentPath: "/",
    extraScripts: structuredData,
    body: `    <section class="hero">
      <div class="hero__content">
        <p class="eyebrow">Portfolio / 2026</p>
        <h1>${escapeHtml(site.name || "Developer Portfolio")}</h1>
        <p class="hero__role">${escapeHtml(site.role || "Software developer")}</p>
        ${site.tagline ? `<p class="hero__tagline">${escapeHtml(site.tagline)}</p>` : ""}
        <div class="hero__actions">
          <a class="button button--primary" href="/projects/">View projects <span aria-hidden="true">↗</span></a>
          <a class="button" href="mailto:${escapeHtml(site.email || "")}">Contact me</a>
        </div>
      </div>
      <div class="hero__portrait" role="img" aria-label="${escapeHtml(site.name || "Developer Portfolio")} profile">
        <span class="hero__portrait-ring" aria-hidden="true"></span>
        <span class="hero__monogram" aria-hidden="true">${escapeHtml((site.name || "MO").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase())}</span>
      </div>
    </section>
    <section aria-label="Selected projects">
      <div class="section-heading"><div><p class="eyebrow">Selected work</p><h2>Projects with purpose</h2></div><a href="/projects/">View all ↗</a></div>
      <div class="project-grid">
${cards}
      </div>
    </section>
    ${site.about ? `<section class="about-grid section">
      <div class="glass-panel"><p class="eyebrow">About me</p><h2>Design-minded, delivery-focused.</h2><p>${escapeHtml(site.about)}</p><a class="button" href="/about/">More about me</a></div>
      ${site.skills ? `<div class="glass-panel"><p class="eyebrow">Core toolkit</p><h2>Skills snapshot</h2><ul class="skills-grid">${[...(site.skills.strong ?? [])].slice(0, 8).map((skill) => `<li>${escapeHtml(skill)}</li>`).join("")}</ul></div>` : ""}
    </section>` : ""}
    <section class="cta"><div><p class="eyebrow">Available for opportunities</p><h2>Let us build something useful.</h2><p>Interested in a project or role? Get in touch.</p></div><div class="cta__actions"><a class="button button--primary" href="/about/">Get in touch</a>${resumeSize ? ` <a class="button" href="/files/resume.pdf" download>Download résumé <span>PDF, ${resumeSize} KB</span></a>` : ""}</div></section>`,
  });
}
