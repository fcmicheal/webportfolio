import http from "node:http";
import { stat, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PORT } from "../config.js";
import { createRouter } from "./router.js";
import { createContactService } from "../services/contactService.js";
import { DomainError } from "../lib/errors.js";

export const MAX_JSON_BODY_BYTES = 10 * 1024;

export function sendJson(response, status, body, headers = {}) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    ...headers,
  });
  response.end(JSON.stringify(body));
}

export function sendError(response, status, code, message, headers = {}) {
  sendJson(response, status, { error: { code, message } }, headers);
}

export function readJsonBody(request, limit = MAX_JSON_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };

    request.on("data", (chunk) => {
      if (settled) return;
      size += chunk.length;
      if (size > limit) {
        settled = true;
        request.pause();
        request.removeAllListeners("data");
        request.resume();
        const error = new Error("Request body too large");
        error.code = "BODY_TOO_LARGE";
        reject(error);
        return;
      }
      chunks.push(chunk);
    });

    request.on("end", () => {
      if (settled) return;
      settled = true;
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(JSON.parse(text));
      } catch (_error) {
        const error = new Error("Invalid JSON body");
        error.code = "INVALID_JSON";
        reject(error);
      }
    });

    request.on("aborted", () => fail(Object.assign(new Error("Request aborted"), { code: "REQUEST_ABORTED" })));
    request.on("error", (error) => fail(error));
  });
}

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
  const contactService = options.contactService ?? createContactService({
    storage: options.storage,
    limiter: options.limiter,
  });
  const router = options.router ?? createRouter();
  if (!options.router) {
    router.post("/api/contact", async (request, response) => {
      try {
        const input = await readJsonBody(request);
        const trustProxy = process.env.TRUST_PROXY === "1";
        let ip = request.socket?.remoteAddress || "unknown";
        if (trustProxy) {
          const forwarded = request.headers["x-forwarded-for"];
          if (typeof forwarded === "string" && forwarded.length > 0) {
            ip = forwarded.split(",")[0].trim();
          } else if (Array.isArray(forwarded) && forwarded.length > 0) {
            ip = String(forwarded[0]).split(",")[0].trim();
          }
        }
        await contactService.sendMessage({ input, ip });
        sendJson(response, 201, { ok: true });
      } catch (error) {
        if (error.code === "BODY_TOO_LARGE") {
          sendError(response, 413, "BODY_TOO_LARGE", "Request body exceeds 10 KB");
        } else if (error.code === "INVALID_JSON") {
          sendError(response, 400, "INVALID_JSON", "Request body must be valid JSON");
        } else if (error instanceof DomainError && error.code === "RATE_LIMITED") {
          const retryAfter = error.retryAfterSeconds ?? options.retryAfterSeconds ?? 3600;
          sendError(
            response,
            429,
            "RATE_LIMITED",
            error.message,
            { "Retry-After": String(retryAfter) },
          );
        } else if (error instanceof DomainError && error.code === "VALIDATION") {
          sendJson(response, 400, {
            error: {
              code: "VALIDATION",
              message: error.message,
              fields: error.fields,
            },
          });
        } else {
          sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
        }
      }
    });
  }

  return http.createServer(async (request, response) => {
    let pathname = "/";
    try {
      pathname = new URL(request.url ?? "/", "http://localhost").pathname;
    } catch (_error) {
      pathname = "/";
    }

    if (pathname.startsWith("/api/")) {
      try {
        const handled = await router.handle(request.method, pathname, request, response);
        if (!handled) {
          sendError(response, 404, "NOT_FOUND", "Unknown API path");
        }
      } catch (_error) {
        if (!response.headersSent) {
          sendError(response, 500, "INTERNAL_ERROR", "An unexpected error occurred");
        }
      }
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : "405 Method Not Allowed");
      return;
    }

    if (pathname === "/health") {
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      response.end(request.method === "HEAD" ? undefined : JSON.stringify({ status: "ok" }));
      return;
    }

    const candidate = resolveRequestPath(request.url ?? "/", distDir);
    if (!candidate) {
      try {
        const notFound = await readFile(path.join(distDir, "404.html"));
        response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        response.end(request.method === "HEAD" ? undefined : notFound);
      } catch (_error) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end(request.method === "HEAD" ? undefined : "404 Not Found");
      }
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
      try {
        const notFound = await readFile(path.join(distDir, "404.html"));
        response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        response.end(request.method === "HEAD" ? undefined : notFound);
      } catch (_readError) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end(request.method === "HEAD" ? undefined : "404 Not Found");
      }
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
