import { ContentError } from "../lib/errors.js";

export function validateNote(data, filename) {
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    throw new ContentError("VALIDATION", "Note data must be an object", filename);
  }
  const allowed = new Set(["title","slug","date","summary","tags","draft"]);
  for (const key of Object.keys(data)) {
    if (!allowed.has(key)) throw new ContentError("VALIDATION", `Unknown note key: ${key}`, filename);
  }
  if (typeof data.title !== "string" || data.title.trim() === "") throw new ContentError("VALIDATION", "title must be a non-empty string", filename);
  if (typeof data.slug !== "string" || !/^[-a-z0-9]+$/.test(data.slug)) throw new ContentError("VALIDATION", "slug must contain lowercase letters, digits and hyphens", filename);
  if (typeof data.summary !== "string" || data.summary.trim() === "") throw new ContentError("VALIDATION", "summary must be a non-empty string", filename);
  if (typeof data.date !== "string" || !/^(\d{4})-(\d{2})-(\d{2})$/.test(data.date)) throw new ContentError("VALIDATION", "date must be a real calendar date in YYYY-MM-DD format", filename);
  if (!Array.isArray(data.tags) || data.tags.length < 1) throw new ContentError("VALIDATION", "tags must be a list", filename);
  if (data.tags.some((tag) => typeof tag !== "string" || tag.trim() === "" || tag !== tag.toLowerCase())) throw new ContentError("VALIDATION", "tags must be lowercase strings", filename);
  if (typeof data.draft !== "boolean") throw new ContentError("VALIDATION", "draft must be a boolean", filename);
  return Object.freeze({
    title: data.title.trim(),
    slug: data.slug,
    date: data.date,
    summary: data.summary.trim(),
    tags: Object.freeze([...data.tags]),
    draft: data.draft,
  });
}
