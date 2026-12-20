import { mkdir, rm, writeFile, cp, access } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { loadProjects } from "./content/loadProjects.js";
import { createProjectIndex } from "./content/projectIndex.js";
import { home } from "./render/pages/home.js";
import { projectsIndex } from "./render/pages/projectsIndex.js";
import { projectDetail } from "./render/pages/projectDetail.js";

export async function build(options = {}) {
  const projectsDir = options.projectsDir ?? options.contentDir ?? "content/projects";
  const publicDir = options.publicDir ?? "public";
  const outDir = options.outDir ?? options.distDir ?? "dist";

  const projects = await loadProjects(projectsDir);
  const index = createProjectIndex(projects);
  const sortedProjects = index.sortProjects("date");

  const pages = [
    { file: path.join(outDir, "index.html"), html: home(sortedProjects) },
    { file: path.join(outDir, "projects", "index.html"), html: projectsIndex(sortedProjects) },
  ];
  for (const project of sortedProjects) {
    pages.push({
      file: path.join(outDir, "projects", project.slug, "index.html"),
      html: projectDetail(project),
    });
  }

  await rm(outDir, { recursive: true, force: true });
  for (const page of pages) {
    await mkdir(path.dirname(page.file), { recursive: true });
  }
  for (const page of pages) {
    await writeFile(page.file, page.html, "utf8");
  }

  try {
    await access(publicDir);
    await cp(publicDir, outDir, { recursive: true });
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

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
