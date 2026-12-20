import { readFile } from "node:fs/promises";
import path from "node:path";
import { ContentError } from "../lib/errors.js";

function fail(file, message) {
  throw new ContentError("VALIDATION", message, path.basename(file));
}

function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function httpsUrl(value) {
  return typeof value === "string" && /^https:\/\/[^\s]+$/i.test(value);
}

export function validateSite(data, file = "content/site.json") {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    fail(file, "site data must be an object");
  }

  const allowed = new Set(["name", "role", "tagline", "about", "email", "url", "links", "skills", "experience", "education"]);
  for (const key of Object.keys(data)) {
    if (!allowed.has(key)) {
      fail(file, `Unknown site key: ${key}`);
    }
  }

  for (const key of ["name", "role", "tagline", "about", "email", "url"]) {
    if (!Object.hasOwn(data, key) || !nonEmptyString(data[key])) {
      fail(file, `${key} must be a non-empty string`);
    }
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) {
    fail(file, "email must be a valid email address");
  }
  if (!httpsUrl(data.url)) {
    fail(file, "url must start with https://");
  }

  if (!Array.isArray(data.links)) {
    fail(file, "links must be a list");
  }
  for (const link of data.links) {
    if (link === null || typeof link !== "object" || !nonEmptyString(link.label) || !httpsUrl(link.url)) {
      fail(file, "links items must contain label and an https URL");
    }
  }

  if (data.skills === null || typeof data.skills !== "object" || Array.isArray(data.skills)) {
    fail(file, "skills must be an object");
  }
  for (const key of ["strong", "comfortable", "learning"]) {
    if (!Object.hasOwn(data.skills, key) || !Array.isArray(data.skills[key])) {
      fail(file, `skills.${key} must be a list`);
    }
    for (const skill of data.skills[key]) {
      if (!nonEmptyString(skill)) {
        fail(file, `skills.${key} items must be non-empty strings`);
      }
    }
  }

  if (!Array.isArray(data.experience)) {
    fail(file, "experience must be a list");
  }
  for (const item of data.experience) {
    if (item === null || typeof item !== "object") {
      fail(file, "experience items must be objects");
    }
    for (const key of ["company", "title", "start", "summary"]) {
      if (!Object.hasOwn(item, key) || !nonEmptyString(item[key])) {
        fail(file, `experience.${key} must be a non-empty string`);
      }
    }
    if (!Object.hasOwn(item, "end") || (item.end !== null && !nonEmptyString(item.end))) {
      fail(file, "experience.end must be null or a non-empty string");
    }
  }

  if (!Object.hasOwn(data, "education")) {
    fail(file, "education is required");
  }
  if (typeof data.education !== "string" && !Array.isArray(data.education) && (data.education === null || typeof data.education !== "object")) {
    fail(file, "education must be a string, list or object");
  }
  if (typeof data.education === "string" && data.education.trim() === "") {
    fail(file, "education must not be empty");
  }

  return Object.freeze({
    name: data.name.trim(),
    role: data.role.trim(),
    tagline: data.tagline.trim(),
    about: data.about.trim(),
    email: data.email.trim(),
    url: data.url.trim(),
    links: Object.freeze(data.links.map((link) => Object.freeze({ label: link.label.trim(), url: link.url.trim() }))),
    skills: Object.freeze({
      strong: Object.freeze(data.skills.strong.map((skill) => skill.trim())),
      comfortable: Object.freeze(data.skills.comfortable.map((skill) => skill.trim())),
      learning: Object.freeze(data.skills.learning.map((skill) => skill.trim())),
    }),
    experience: Object.freeze(data.experience.map((item) => Object.freeze({
      company: item.company.trim(),
      title: item.title.trim(),
      start: item.start.trim(),
      end: item.end === null ? null : item.end.trim(),
      summary: item.summary.trim(),
    }))),
    education: typeof data.education === "string"
      ? data.education.trim()
      : Array.isArray(data.education)
        ? Object.freeze(data.education.map((item) => typeof item === "string" ? item : Object.freeze({ ...item })))
        : Object.freeze({ ...data.education }),
  });
}

export async function loadSite(file = "content/site.json") {
  if (file && typeof file === "object") {
    file = file.filePath ?? file.path ?? file.siteFile ?? "content/site.json";
  }
  if (typeof file !== "string" || file.trim() === "") {
    throw new ContentError("VALIDATION", "Site file must be a non-empty string", "unknown");
  }
  let text;
  try {
    text = await readFile(file, "utf8");
  } catch (error) {
    throw new ContentError("NOT_FOUND", `Could not read site file: ${error.message}`, path.basename(file));
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (_error) {
    throw new ContentError("VALIDATION", "Site data must be valid JSON", path.basename(file));
  }
  return validateSite(data, file);
}
