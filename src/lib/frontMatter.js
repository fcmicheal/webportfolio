import { ContentError } from "./errors.js";

function parseScalar(value, filename, lineNumber) {
  const trimmed = value.trim();

  if (trimmed === "") {
    return "";
  }
  if (trimmed === "true") {
    return true;
  }
  if (trimmed === "false") {
    return false;
  }
  if (/^-?(?:0|[1-9]\d*)$/.test(trimmed)) {
    return Number(trimmed);
  }
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    const quote = trimmed[0];
    if (trimmed.length < 2 || trimmed[trimmed.length - 1] !== quote) {
      throw new ContentError(
        "PARSE",
        `Unclosed quoted string on line ${lineNumber}`,
        filename,
      );
    }

    const inner = trimmed.slice(1, -1);
    if (quote === '"') {
      try {
        return JSON.parse(trimmed);
      } catch {
        throw new ContentError(
          "PARSE",
          `Invalid quoted string on line ${lineNumber}`,
          filename,
        );
      }
    }

    return inner.replace(/\\'/g, "'").replace(/\\\\/g, "\\");
  }
  if (trimmed.startsWith("[") || trimmed.endsWith("]")) {
    if (!(trimmed.startsWith("[") && trimmed.endsWith("]"))) {
      throw new ContentError(
        "PARSE",
        `Invalid inline list on line ${lineNumber}`,
        filename,
      );
    }
    const inside = trimmed.slice(1, -1).trim();
    if (inside === "") {
      return [];
    }
    return inside.split(",").map((item) => {
      const parsed = parseScalar(item, filename, lineNumber);
      if (typeof parsed !== "string" && typeof parsed !== "number" && typeof parsed !== "boolean") {
        throw new ContentError(
          "PARSE",
          `Invalid inline list item on line ${lineNumber}`,
          filename,
        );
      }
      return parsed;
    });
  }

  return trimmed;
}

export function parseFrontMatter(text, filename) {
  if (typeof text !== "string" || typeof filename !== "string") {
    throw new ContentError(
      "PARSE",
      "Front matter text and filename must be strings",
      typeof filename === "string" ? filename : "unknown",
    );
  }

  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (lines[0] !== "---") {
    throw new ContentError(
      "PARSE",
      "Missing opening front matter delimiter on line 1",
      filename,
    );
  }

  let closingLine = -1;
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index] === "---") {
      closingLine = index;
      break;
    }
  }

  if (closingLine === -1) {
    throw new ContentError(
      "PARSE",
      `Unclosed front matter block near line ${lines.length}`,
      filename,
    );
  }

  const data = {};
  for (let index = 1; index < closingLine; index += 1) {
    const line = lines[index];
    if (line.trim() === "") {
      continue;
    }

    const match = /^([^:]+):\s*(.*)$/.exec(line);
    if (!match) {
      throw new ContentError(
        "PARSE",
        `Invalid front matter line ${index + 1}`,
        filename,
      );
    }

    const key = match[1].trim();
    if (key === "") {
      throw new ContentError(
        "PARSE",
        `Invalid front matter line ${index + 1}`,
        filename,
      );
    }
    data[key] = parseScalar(match[2], filename, index + 1);
  }

  return {
    data,
    body: lines.slice(closingLine + 1).join("\n"),
  };
}
