import { escapeHtml } from "./escape.js";
import { highlight } from "./highlight.js";
import { imageTag } from "./images.js";

function safeLink(href) {
  const value = href.trim();
  if (value.startsWith("//") || value.includes("\\") || /[\u0000-\u0020]/.test(value)) {
    return null;
  }
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value);
  if (!scheme) {
    return value;
  }
  return ["http", "https", "mailto"].includes(scheme[1].toLowerCase()) ? value : null;
}

function inlineMarkdown(text) {
  const tokens = [];
  let working = text;

  working = working.replace(/`([^`\n]+)`/g, (_match, code) => {
    const token = `\uE000${tokens.length}\uE001`;
    tokens.push(`<code>${escapeHtml(code)}</code>`);
    return token;
  });

  working = working.replace(/!\[([^\]\n]*)\]\(([^)\s]+)\)/g, (_match, alt, src) => {
    const token = `\uE000${tokens.length}\uE001`;
    tokens.push(imageTag({ src, alt }));
    return token;
  });

  working = working.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (_match, label, href) => {
    const token = `\uE000${tokens.length}\uE001`;
    const safeHref = safeLink(href);
    if (safeHref === null) {
      tokens.push(inlineMarkdown(label));
    } else {
      tokens.push(`<a href="${escapeHtml(safeHref)}">${inlineMarkdown(label)}</a>`);
    }
    return token;
  });

  working = working
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<strong>$1</strong>")
    .replace(/\*([^*\n]+)\*/g, "<em>$1</em>")
    .replace(/_([^_\n]+)_/g, "<em>$1</em>");

  return working
    .split(/(\uE000\d+\uE001)/)
    .map((part) => {
      const match = /^\uE000(\d+)\uE001$/.exec(part);
      return match ? tokens[Number(match[1])] : escapeHtml(part);
    })
    .join("")
    .replace(/&lt;(strong|em)&gt;/g, "<$1>")
    .replace(/&lt;\/(strong|em)&gt;/g, "</$1>");
}

function listMarker(line) {
  const match = /^(\s*)([-+*]|\d+\.)\s+(.+)$/.exec(line);
  if (!match) {
    return null;
  }
  return {
    indent: match[1].length,
    ordered: /^\d+\.$/.test(match[2]),
    text: match[3],
  };
}

function parseList(lines, start, baseIndent, baseOrdered) {
  const tag = baseOrdered ? "ol" : "ul";
  let html = `<${tag}>`;
  let index = start;

  while (index < lines.length) {
    const marker = listMarker(lines[index]);
    if (!marker || marker.indent < baseIndent) {
      break;
    }
    if (marker.indent === baseIndent && marker.ordered !== baseOrdered) {
      break;
    }
    if (marker.indent > baseIndent) {
      break;
    }

    html += `<li>${inlineMarkdown(marker.text)}`;
    index += 1;

    if (index < lines.length) {
      const next = listMarker(lines[index]);
      if (next && next.indent > baseIndent) {
        const nested = parseList(lines, index, next.indent, next.ordered);
        html += nested.html;
        index = nested.next;
      }
    }
    html += "</li>";
  }

  return { html: `${html}</${tag}>`, next: index };
}

export function markdownToHtml(markdown) {
  if (typeof markdown !== "string") {
    return "";
  }

  const lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
  const output = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (line.trim() === "") {
      index += 1;
      continue;
    }

    if (/^(```|~~~)/.test(line.trim())) {
      const fence = /^(```|~~~)\s*([^\s]*)/.exec(line.trim());
      const language = fence?.[2] ?? "";
      index += 1;
      const codeLines = [];
      while (index < lines.length && !/^(```|~~~)/.test(lines[index].trim())) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) {
        index += 1;
      }
      output.push(`<pre><code>${language ? highlight(codeLines.join("\n"), language) : escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = /^(#{1,4})\s+(.+)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      output.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }

    if (line.trim().startsWith(">")) {
      const quoteLines = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) {
        quoteLines.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      output.push(`<blockquote>${markdownToHtml(quoteLines.join("\n"))}</blockquote>`);
      continue;
    }

    const marker = listMarker(line);
    if (marker) {
      const list = parseList(lines, index, marker.indent, marker.ordered);
      output.push(list.html);
      index = list.next;
      continue;
    }

    const paragraph = [];
    while (index < lines.length && lines[index].trim() !== "") {
      if (/^(#{1,4})\s+/.test(lines[index]) ||
          /^(```|~~~)/.test(lines[index].trim()) ||
          lines[index].trim().startsWith(">") ||
          listMarker(lines[index])) {
        break;
      }
      paragraph.push(lines[index].trim());
      index += 1;
    }
    if (paragraph.length > 0) {
      output.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`);
    }
  }

  return output.join("\n");
}
