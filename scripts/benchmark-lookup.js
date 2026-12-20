import { performance } from "node:perf_hooks";

const projectCount = 10_000;
const lookupCount = 100_000;
const projects = [];
const map = new Map();

for (let index = 0; index < projectCount; index += 1) {
  const slug = `project-${index}`;
  const project = { title: `Project ${index}`, slug };
  projects.push(project);
  map.set(slug, project);
}

const slugs = [];
for (let index = 0; index < lookupCount; index += 1) {
  slugs.push(`project-${(index * 37) % projectCount}`);
}

let mapResult = 0;
const mapStart = performance.now();
for (const slug of slugs) {
  if (map.get(slug) !== undefined) {
    mapResult += 1;
  }
}
const mapTime = performance.now() - mapStart;

let arrayResult = 0;
const arrayStart = performance.now();
for (const slug of slugs) {
  if (projects.find((project) => project.slug === slug) !== undefined) {
    arrayResult += 1;
  }
}
const arrayTime = performance.now() - arrayStart;

console.log(`Generated ${projectCount.toLocaleString()} projects`);
console.log(`Performed ${lookupCount.toLocaleString()} lookups`);
console.log(`Map.get: ${mapTime.toFixed(3)} ms (${mapResult.toLocaleString()} matches)`);
console.log(`Array.find: ${arrayTime.toFixed(3)} ms (${arrayResult.toLocaleString()} matches)`);
