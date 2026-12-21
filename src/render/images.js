import { readFileSync } from "node:fs";
import path from "node:path";
import { ContentError } from "../lib/errors.js";
import { escapeHtml } from "./escape.js";

export function pngSize(file) {
  const buffer = typeof file === "string" ? readFileSync(file) : file;
  if (!Buffer.isBuffer(buffer) || buffer.length < 24 ||
      buffer.readUInt32BE(0) !== 0x89504e47 ||
      buffer.readUInt32BE(4) !== 0x0d0a1a0a) {
    throw new ContentError("VALIDATION", "Invalid PNG image; supported formats are PNG and SVG", "unknown");
  }

  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

export const readPngSize = pngSize;

export function svgSize(file) {
  const text = typeof file === "string"
    ? (/^\s*<svg\b/i.test(file) ? file : readFileSync(file, "utf8"))
    : String(file);
  const match = /<svg\b[^>]*\bviewBox\s*=\s*(["'])([^"']+)\1/i.exec(text);
  if (!match) {
    throw new ContentError("VALIDATION", "Invalid SVG: missing viewBox; supported formats are PNG and SVG", "unknown");
  }

  const parts = match[2].trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value)) || parts[2] <= 0 || parts[3] <= 0) {
    throw new ContentError("VALIDATION", "Invalid SVG viewBox; supported formats are PNG and SVG", "unknown");
  }
  return { width: parts[2], height: parts[3] };
}

export const readSvgSize = svgSize;

function resolveImageFile(src) {
  if (path.isAbsolute(src)) return src;
  const cleaned = src.replace(/^[/\\]+/, "");
  for (const candidate of [path.resolve(cleaned), path.resolve("public", cleaned)]) {
    try { readFileSync(candidate); return candidate; } catch {}
  }
  return path.resolve("public", cleaned);
}

export function imageTag({ src, alt, eager = false } = {}) {
  if (typeof src !== "string" || src.trim() === "") {
    throw new ContentError("VALIDATION", "Image src must be a non-empty string; supported formats are PNG and SVG", "unknown");
  }
  if (typeof alt !== "string") {
    throw new ContentError("VALIDATION", "Image alt text is required; supported formats are PNG and SVG", "unknown");
  }
  const lower = src.split(/[?#]/)[0].toLowerCase();
  if (!lower.endsWith(".png") && !lower.endsWith(".svg")) {
    throw new ContentError("VALIDATION", `Unsupported image format for "${src}". Supported formats are PNG and SVG.`, "unknown");
  }
  const file = resolveImageFile(src);
  let size;
  try {
    size = lower.endsWith(".png") ? pngSize(file) : svgSize(file);
  } catch (error) {
    if (error instanceof ContentError) throw error;
    throw new ContentError("VALIDATION", `Could not read image "${src}"; supported formats are PNG and SVG`, "unknown");
  }
  const loading = eager ? "" : ' loading="lazy"';
  const priority = eager ? ' fetchpriority="high"' : "";
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" width="${size.width}" height="${size.height}"${loading} decoding="async"${priority}>`;
}
