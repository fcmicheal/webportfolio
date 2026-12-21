import { mkdir, rm, writeFile, cp, access, stat, copyFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadProjects } from "./content/loadProjects.js";
import { createProjectIndex } from "./content/projectIndex.js";
import { home } from "./render/pages/home.js";
import { projectsIndex } from "./render/pages/projectsIndex.js";
import { projectDetail } from "./render/pages/projectDetail.js";
import { loadSite } from "./content/loadSite.js";
import { about } from "./render/pages/about.js";
import { projects as projectsPage } from "./render/pages/projects.js";
import { ContentError } from "./lib/errors.js";
import { loadNotes } from "./content/loadNotes.js";
import { notesIndex } from "./render/pages/notesIndex.js";
import { noteDetail } from "./render/pages/noteDetail.js";
import { feedXml } from "./render/feed.js";
import { contact } from "./render/pages/contact.js";
import { notFound } from "./render/pages/notFound.js";
import { buildSitemap, buildRobots, personJsonLd } from "./render/seo.js";
import { escapeHtml } from "./render/escape.js";

export async function build(options = {}) {
  const projectsDir = options.projectsDir ?? options.contentDir ?? "content/projects";
  const publicDir = options.publicDir ?? "public";
  const siteFile = options.siteFile ?? "content/site.json";
  const outDir = options.outDir ?? options.distDir ?? "dist";
  const notesDir = options.notesDir ?? "content/notes";

  const projects = await loadProjects(projectsDir);
  const site = await loadSite(siteFile);
  const notes = await loadNotes(notesDir);
  const index = createProjectIndex(projects);
  const sortedProjects = index.sortProjects("date");

  const resumePath = options.resumePath ?? path.join(publicDir, "files", "resume.pdf");
  let resumeStats;
  try {
    resumeStats = await stat(resumePath);
  } catch (error) {
    if (error.code === "ENOENT") {
      throw new ContentError("RESUME_MISSING", "Résumé PDF is missing", resumePath);
    }
    throw error;
  }
  if (!resumeStats.isFile()) {
    throw new ContentError("RESUME_MISSING", "Résumé PDF is missing", resumePath);
  }

  const resumeSize = resumeStats.size;
  const resumeKb = Math.round(resumeSize / 1024);
  const siteUrl = String(site.url ?? process.env.SITE_URL ?? "").replace(/\/+$/, "");

  const pages = [
    { file: path.join(outDir, "index.html"), path: "/", html: home({ projects: sortedProjects, site, resumeSize: resumeKb, structuredData: personJsonLd(site) }) },
    { file: path.join(outDir, "projects", "index.html"), path: "/projects/", html: projectsPage(sortedProjects) },
    { file: path.join(outDir, "about", "index.html"), path: "/about/", html: about({ site, resumeSize: resumeKb }) },
    { file: path.join(outDir, "notes", "index.html"), path: "/notes/", html: notesIndex(notes) },
    { file: path.join(outDir, "notes", "feed.xml"), html: feedXml(notes, site) },
    { file: path.join(outDir, "contact", "index.html"), path: "/contact/", html: contact({ site }) },
  ];
  for (const project of sortedProjects) {
    pages.push({
      file: path.join(outDir, "projects", project.slug, "index.html"),
      path: `/projects/${encodeURIComponent(project.slug)}/`,
      html: projectDetail(project, sortedProjects),
    });
  }
  for (const note of notes) {
    pages.push({
      file: path.join(outDir, "notes", note.slug, "index.html"),
      path: `/notes/${encodeURIComponent(note.slug)}/`,
      html: noteDetail(note),
    });
  }
  pages.push({ file: path.join(outDir, "404.html"), path: "/404.html", noindex: true, html: notFound() });

  const htmlPages = pages.filter((page) => page.file.endsWith(".html"));
  const titleMap = new Map();
  for (const page of htmlPages) {
    const titleMatch = page.html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]*>/g, "") : "";
    const descriptionMatch = page.html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    const description = descriptionMatch ? descriptionMatch[1] : "";
    if (description.length < 50 || description.length > 160) {
      throw new ContentError("VALIDATION", `Description for "${title}" must be 50 to 160 characters`, path.basename(page.file));
    }
    if (titleMap.has(title)) {
      throw new ContentError("VALIDATION", `Duplicate page title "${title}"`, `${titleMap.get(title)}, ${page.path}`);
    }
    titleMap.set(title, page.path);
  }

  await rm(outDir, { recursive: true, force: true });
  for (const page of pages) {
    await mkdir(path.dirname(page.file), { recursive: true });
  }
  for (const page of pages) {
    let html = page.html;
    if (siteUrl && page.file.endsWith(".html")) {
      const canonical = `${siteUrl}${page.path ?? "/"}`;
      html = html
        .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${escapeHtml(canonical)}">`)
        .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${escapeHtml(canonical)}">`)
        .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(`${siteUrl}/img/og.png`)}">`);
    }
    await writeFile(page.file, html, "utf8");
  }

  try {
    await access(publicDir);
    await cp(publicDir, outDir, { recursive: true });
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  await mkdir(path.join(outDir, "js"), { recursive: true });
  await copyFile(
    path.resolve("src", "shared", "filterProjects.js"),
    path.join(outDir, "js", "filterProjects.js"),
  );
  await writeFile(path.join(outDir, "sitemap.xml"), buildSitemap(pages, siteUrl), "utf8");
  await writeFile(path.join(outDir, "robots.txt"), buildRobots(siteUrl), "utf8");

  return outDir;
}

export const buildSite = build;

const invokedDirectly = process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  build().catch((error) => {
    console.error(`${error.code ?? "ERROR"}: ${error.message}`);
    process.exitCode = 1;
  });
}
