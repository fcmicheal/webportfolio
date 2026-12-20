import http from "node:http";
import { stat, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PORT } from "../config.js";

export function contentType(filename) {
  const extension = filename.startsWith(".")
    ? filename.toLowerCase()
    : path.extname(filename).toLowerCase();
  const types = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".webp": "image/webp",
    ".pdf": "application/pdf",
    ".xml": "application/xml; charset=utf-8",
  };
  return types[extension] ?? "application/octet-stream";
}

export function getContentType(filename) {
  return contentType(filename);
}

export function isTraversalAttempt(rawUrl) {
  try {
    const decoded = decodeURIComponent(rawUrl).split("?")[0].split("#")[0];
    return decoded.includes("\0") ||
      decoded.includes("\\") ||
      decoded.split("/").some((segment) => segment === ".." || segment === ".");
  } catch (_error) {
    return true;
  }
}

export function resolveRequestPath(rawUrl, distDir) {
  if (typeof rawUrl !== "string" || typeof distDir !== "string") {
    return null;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(rawUrl);
  } catch (_error) {
    return null;
  }
  decoded = decoded.split("?")[0].split("#")[0];
  if (decoded.includes("\0") || decoded.includes("\\")) {
    return null;
  }
  if (decoded.split("/").some((segment) => segment === ".." || segment === ".")) {
    return null;
  }

  let pathname;
  try {
    pathname = new URL(rawUrl, "http://localhost").pathname;
    pathname = decodeURIComponent(pathname);
  } catch (_error) {
    return null;
  }
  if (pathname.includes("\0") || pathname.includes("\\")) {
    return null;
  }

  const root = path.resolve(distDir);
  const relative = pathname.replace(/^\/+/, "");
  const candidate = path.resolve(root, relative || ".");
  if (candidate !== root && !candidate.startsWith(`${root}${path.sep}`)) {
    return null;
  }
  return candidate;
}

export function createDevServer(options = {}) {
  const distDir = path.resolve(options.distDir ?? "dist");

  return http.createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : "405 Method Not Allowed");
      return;
    }

    let pathname = "/";
    try {
      pathname = new URL(request.url ?? "/", "http://localhost").pathname;
    } catch (_error) {
      pathname = "/";
    }

    if (pathname === "/health") {
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : JSON.stringify({ status: "ok" }));
      return;
    }

    const candidate = resolveRequestPath(request.url ?? "/", distDir);
    if (!candidate) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : "404 Not Found");
      return;
    }

    try {
      let filePath = candidate;
      const details = await stat(filePath);
      if (details.isDirectory()) {
        filePath = path.join(filePath, "index.html");
        await stat(filePath);
      } else if (!details.isFile()) {
        throw new Error("Not a file");
      }

      const realRoot = await realpath(distDir);
      const realFile = await realpath(filePath);
      if (realFile !== realRoot && !realFile.startsWith(`${realRoot}${path.sep}`)) {
        throw new Error("Outside dist");
      }

      const data = await readFile(realFile);
      response.writeHead(200, { "Content-Type": contentType(filePath) });
      response.end(request.method === "HEAD" ? undefined : data);
    } catch (_error) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : "404 Not Found");
    }
  });
}

export const devServer = createDevServer;
export const createServer = createDevServer;

export function startDevServer(options = {}) {
  const port = options.port ?? PORT;
  const server = createDevServer(options);
  server.listen(port, () => {
    console.log(`Development server listening on http://localhost:${port}`);
  });
  return server;
}

const invokedDirectly = process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  startDevServer();
}
