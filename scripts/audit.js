import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { runAuditChecks } from "../src/audit/checks.js";
import { tokenizeHtml, tokensToElements } from "../src/audit/htmlTokens.js";

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(full));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(full);
  }
  return files;
}

export async function auditDirectory(directory = "dist") {
  let files;
  try { files = await htmlFiles(directory); } catch (error) {
    throw new Error(`AUDIT: Could not read ${directory}: ${error.message}`);
  }
  const problems = [];
  for (const file of files) {
    const html = await readFile(file, "utf8");
    problems.push(...runAuditChecks(path.relative(process.cwd(), file).replace(/\\/g, "/"), html, tokenizeHtml, tokensToElements));
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve("scripts/audit.js")) {
  auditDirectory("dist").then((problems) => {
    if (problems.length === 0) {
      console.log("Audit passed.");
      return;
    }
    for (const item of problems) console.log(`${item.file}: ${item.message}`);
    process.exitCode = 1;
  }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
