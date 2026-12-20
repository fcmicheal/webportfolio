import { loadProjects } from "../src/content/loadProjects.js";
import { createProjectIndex } from "../src/content/projectIndex.js";
import { parseFrontMatter } from "../src/lib/frontMatter.js";
import { validateProject } from "../src/content/projectSchema.js";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

function printProjects(label, projects) {
  console.log(`\n${label}`);
  for (const project of projects) {
    console.log(`- ${project.title} (${project.slug}) [${project.date}] featured=${project.featured}`);
  }
}

const projects = await loadProjects();
const index = createProjectIndex(projects);

printProjects("Sorted by date:", index.sortProjects("date"));
printProjects("Sorted by title:", index.sortProjects("title"));
printProjects("Sorted by featured:", index.sortProjects("featured"));

console.log("\nTags:");
for (const { tag, count } of index.listTags()) {
  console.log(`- ${tag}: ${count}`);
}

const found = index.getBySlug(projects[0].slug);
console.log(`\nFound by slug "${found.slug}": ${found.title}`);

const invalidDirectory = "content/_invalid";
const invalidFiles = (await readdir(invalidDirectory))
  .filter((name) => name.endsWith(".md"))
  .sort();

console.log("\nInvalid files:");
for (const name of invalidFiles) {
  try {
    const text = await readFile(path.join(invalidDirectory, name), "utf8");
    const { data } = parseFrontMatter(text, name);
    validateProject(data, name);
  } catch (error) {
    console.log(`${error.code}: ${error.file}`);
  }
}
