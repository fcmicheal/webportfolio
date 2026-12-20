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
    description: data.tagline || "About the developer",
    body: `    <h1>About ${escapeHtml(data.name || "the developer")}</h1>
    <section><h2>My story</h2><p>${escapeHtml(data.about || "")}</p></section>
    <section><h2>Skills</h2>${groups.map(([label, skills]) => `<div><h3>${label}</h3><ul>${skills.map((skill) => `<li class="tag">${escapeHtml(skill)}</li>`).join("")}</ul></div>`).join("")}</section>
    <section><h2>Experience</h2><ol class="timeline">${(data.experience ?? []).map((item) => `<li><h3>${escapeHtml(item.title)} at ${escapeHtml(item.company)}</h3><p>${escapeHtml(item.start)} - ${escapeHtml(item.end ?? "Present")}</p><p>${escapeHtml(item.summary)}</p></li>`).join("")}</ol></section>
    <section><h2>Education</h2><p>${escapeHtml(education)}</p></section>
    <section><h2>Get in touch</h2><p><a class="button" href="mailto:${escapeHtml(data.email || "")}">Email me</a></p><p><a href="/files/resume.pdf" download>Download résumé</a> <span>PDF, ${size || 120} KB</span></p></section>`,
  });
}
