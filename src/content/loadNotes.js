import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseFrontMatter } from "../lib/frontMatter.js";
import { validateNote } from "./noteSchema.js";
import { ContentError } from "../lib/errors.js";

export async function loadNotes(directory = "content/notes") {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return Object.freeze([]);
    throw new ContentError("NOT_FOUND", `Could not read notes directory: ${error.message}`, path.basename(directory));
  }
  const slugs = new Map();
  const notes = [];
  for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith(".md")).sort((a,b) => a.name.localeCompare(b.name))) {
    const fullPath = path.join(directory, entry.name);
    let text;
    try { text = await readFile(fullPath, "utf8"); } catch (error) {
      throw new ContentError("NOT_FOUND", `Could not read note file: ${error.message}`, entry.name);
    }
    const { data, body } = parseFrontMatter(text, entry.name);
    const note = validateNote(data, entry.name);
    if (slugs.has(note.slug)) throw new ContentError("DUPLICATE_SLUG", `Duplicate slug "${note.slug}" in ${slugs.get(note.slug)} and ${entry.name}`, `${slugs.get(note.slug)}, ${entry.name}`);
    slugs.set(note.slug, entry.name);
    if (!note.draft) notes.push(Object.freeze({ ...note, body }));
  }
  return Object.freeze(notes.sort((a,b) => String(b.date).localeCompare(String(a.date)) || a.slug.localeCompare(b.slug)));
}
