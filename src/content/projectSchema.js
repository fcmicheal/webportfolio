import { ContentError } from "../lib/errors.js";

function fail(filename, message) {
  throw new ContentError("VALIDATION", message, filename);
}

function isList(value) {
  return Array.isArray(value);
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^(\d{4})-(\d{2})-(\d{2})$/.test(value)) {
    return false;
  }

  const [, yearText, monthText, dayText] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12 || day < 1) {
    return false;
  }

  const monthLengths = [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= monthLengths[month - 1];
}

export function validateProject(data, filename, body) {
  if (typeof filename !== "string" || filename === "") {
    throw new ContentError("VALIDATION", "Project filename must be a non-empty string", "unknown");
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    fail(filename, "Project data must be an object");
  }

  const allowed = new Set([
    "title",
    "slug",
    "summary",
    "date",
    "tags",
    "featured",
    "type",
    "role",
    "stack",
    "liveUrl",
    "repoUrl",
    "cover",
    "coverAlt",
  ]);

  for (const key of Object.keys(data)) {
    if (!allowed.has(key)) {
      fail(filename, `Unknown project key: ${key}`);
    }
  }

  if (typeof data.title !== "string" || data.title.trim().length < 1 || data.title.trim().length > 80) {
    fail(filename, "title must be a string from 1 to 80 characters");
  }
  if (typeof data.slug !== "string" || !/^[a-z0-9-]+$/.test(data.slug)) {
    fail(filename, "slug must contain lowercase letters, digits and hyphens");
  }
  if (typeof data.summary !== "string" || data.summary.trim().length < 1 || data.summary.trim().length > 200) {
    fail(filename, "summary must be a string from 1 to 200 characters");
  }
  if (!isRealDate(data.date)) {
    fail(filename, "date must be a real calendar date in YYYY-MM-DD format");
  }
  if (!isList(data.tags) || data.tags.length < 1 || data.tags.length > 8) {
    fail(filename, "tags must be a list containing 1 to 8 lowercase strings");
  }
  for (const tag of data.tags) {
    if (typeof tag !== "string" || tag.trim() === "" || tag !== tag.toLowerCase()) {
      fail(filename, "tags must be lowercase strings");
    }
  }

  if (Object.hasOwn(data, "featured") && typeof data.featured !== "boolean") {
    fail(filename, "featured must be a boolean");
  }
  if (Object.hasOwn(data, "type") && !["web-app", "api", "mobile", "library", "open-source"].includes(data.type)) {
    fail(filename, "type must be web-app, api, mobile, library or open-source");
  }
  if (Object.hasOwn(data, "role") && (typeof data.role !== "string" || data.role.trim() === "")) {
    fail(filename, "role must be a non-empty string");
  }
  if (Object.hasOwn(data, "stack")) {
    if (!isList(data.stack)) {
      fail(filename, "stack must be a list");
    }
    for (const item of data.stack) {
      if (typeof item !== "string" || item.trim() === "") {
        fail(filename, "stack items must be non-empty strings");
      }
    }
  }
  for (const key of ["liveUrl", "repoUrl"]) {
    if (Object.hasOwn(data, key) && (typeof data[key] !== "string" || !data[key].startsWith("https://"))) {
      fail(filename, `${key} must start with https://`);
    }
  }
  if (Object.hasOwn(data, "cover") && (typeof data.cover !== "string" || data.cover.trim() === "")) {
    fail(filename, "cover must be a non-empty string");
  }
  if (Object.hasOwn(data, "cover") && (!Object.hasOwn(data, "coverAlt") || typeof data.coverAlt !== "string" || data.coverAlt.trim() === "")) {
    fail(filename, "coverAlt is required when cover is set");
  }
  if (Object.hasOwn(data, "coverAlt") && (typeof data.coverAlt !== "string" || data.coverAlt.trim() === "")) {
    fail(filename, "coverAlt must be a non-empty string");
  }

  if (typeof body === "string") {
    const required = [
      "Overview",
      "Problem",
      "Solution",
      "Technical approach",
      "Challenges and what I learned",
      "Results",
      "Links",
    ];
    const headings = [...body.matchAll(/^##\s+(.+?)\s*$/gm)].map((match) => match[1].trim());
    for (let index = 0; index < required.length; index += 1) {
      if (!headings.includes(required[index])) {
        fail(filename, `Missing project heading: ${required[index]}`);
      }
      if (headings[index] !== required[index]) {
        fail(filename, `Project heading is misspelled or out of order: ${required[index]} (found ${headings[index] ?? "a missing heading"})`);
      }
    }
  }

  return Object.freeze({
    title: data.title.trim(),
    slug: data.slug,
    summary: data.summary.trim(),
    date: data.date,
    tags: Object.freeze([...data.tags]),
    featured: data.featured ?? false,
    ...(Object.hasOwn(data, "type") ? { type: data.type } : {}),
    ...(Object.hasOwn(data, "role") ? { role: data.role.trim() } : {}),
    ...(Object.hasOwn(data, "stack") ? { stack: Object.freeze(data.stack.map((item) => item.trim())) } : {}),
    ...(Object.hasOwn(data, "liveUrl") ? { liveUrl: data.liveUrl } : {}),
    ...(Object.hasOwn(data, "repoUrl") ? { repoUrl: data.repoUrl } : {}),
    ...(Object.hasOwn(data, "cover") ? { cover: data.cover } : {}),
    ...(Object.hasOwn(data, "coverAlt") ? { coverAlt: data.coverAlt } : {}),
  });
}
