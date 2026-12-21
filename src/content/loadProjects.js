import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseFrontMatter } from "../lib/frontMatter.js";
import { validateProject } from "./projectSchema.js";
import { ContentError } from "../lib/errors.js";

export async function loadProjects(directory = "content/projects") {
  if (typeof directory !== "string" || directory === "") {
    throw new ContentError("VALIDATION", "Projects directory must be a non-empty string", "unknown");
  }

  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    throw new ContentError("NOT_FOUND", `Could not read projects directory: ${error.message}`, path.basename(directory));
  }

  const markdownFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const projects = [];
  const slugs = new Map();

  for (const filename of markdownFiles) {
    const fullPath = path.join(directory, filename);
    let text;
    try {
      text = await readFile(fullPath, "utf8");
    } catch (error) {
      throw new ContentError("NOT_FOUND", `Could not read project file: ${error.message}`, filename);
    }

    const { data, body } = parseFrontMatter(text, filename);
    const project = validateProject(data, filename, body);

    if (slugs.has(project.slug)) {
      throw new ContentError(
        "DUPLICATE_SLUG",
        `Duplicate slug "${project.slug}" in ${slugs.get(project.slug)} and ${filename}`,
        `${slugs.get(project.slug)}, ${filename}`,
      );
    }
    slugs.set(project.slug, filename);
    projects.push(Object.freeze({ ...project, body }));
  }

  return Object.freeze(projects);
}
