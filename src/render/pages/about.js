import { escapeHtml } from "../escape.js";
import { pageShell } from "../layout.js";

export function about(siteOrData, resumeSize) {
  const data = siteOrData && typeof siteOrData === "object"
    ? (siteOrData.site ?? siteOrData)
    : {};
  const size = typeof resumeSize === "number"
    ? resumeSize
    : siteOrData?.resumeSize;
  const groups = [
    ["Strong", data.skills?.strong ?? []],
    ["Comfortable", data.skills?.comfortable ?? []],
    ["Learning", data.skills?.learning ?? []],
  ];
  const education = Array.isArray(data.education)
    ? data.education.map((item) => typeof item === "string" ? item : [item.credential, item.degree, item.institution, item.school].filter(Boolean).join(" - ")).join("; ")
    : typeof data.education === "object" && data.education
      ? [data.education.credential, data.education.degree, data.education.institution, data.education.school].filter(Boolean).join(" - ")
      : data.education ?? "";

  return pageShell({
    title: data.name ? `About ${data.name}` : "About",
    description: data.tagline ? `${data.tagline}. Learn about my skills, experience and development approach.` : "Learn about the developer, skills, experience and approach to building useful software.",
    path: "/about/",
    currentPath: "/about/",
    body: `    <header class="page-intro"><p class="eyebrow">About</p><h1>About ${escapeHtml(data.name || "the developer")}</h1></header>
    <section class="about-grid">
      <div class="glass-panel"><p class="eyebrow">My story</p><h2>Building for real people.</h2><p>${escapeHtml(data.about || "")}</p></div>
      <div class="glass-panel"><p class="eyebrow">Skills</p><h2>What I work with</h2>${groups.map(([label, skills]) => `<h3>${label}</h3><ul class="tag-list">${skills.map((skill) => `<li class="tag">${escapeHtml(skill)}</li>`).join("")}</ul>`).join("")}</div>
    </section>
    <section class="section"><p class="eyebrow">Experience</p><h2>Where I have worked</h2><ol class="timeline">${(data.experience ?? []).map((item) => `<li><h3>${escapeHtml(item.title)} at ${escapeHtml(item.company)}</h3><p>${escapeHtml(item.start)} - ${escapeHtml(item.end ?? "Present")}</p><p>${escapeHtml(item.summary)}</p></li>`).join("")}</ol></section>
    <section class="glass-panel"><p class="eyebrow">Education</p><h2>Learning</h2><p>${escapeHtml(education)}</p></section>
    <section class="cta"><div><p class="eyebrow">Get in touch</p><h2>Have a role or project in mind?</h2></div><div class="cta__actions"><a class="button button--primary" href="mailto:${escapeHtml(data.email || "")}">Email me</a><a class="button" href="/files/resume.pdf" download>Download résumé <span>PDF, ${size || 120} KB</span></a></div></section>`,
  });
}
