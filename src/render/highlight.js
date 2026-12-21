import { escapeHtml } from "./escape.js";

const KEYWORDS = {
  js: new Set(["break","case","catch","class","const","continue","default","delete","do","else","export","extends","false","finally","for","function","if","import","in","instanceof","let","new","null","return","static","super","switch","this","throw","true","try","typeof","undefined","var","void","while","yield","async","await"]),
  json: new Set(["true","false","null"]),
  css: new Set(["@charset","@import","@keyframes","@media","@supports","from","to"]),
  bash: new Set(["if","then","else","elif","fi","for","in","do","done","while","until","case","esac","function","select","time","break","continue","export","readonly","local","unset","return","true","false"]),
};

export function highlight(code, language) {
  const raw = String(code ?? "");
  const normalized = String(language ?? "").toLowerCase();
  const lang = normalized === "shell" ? "bash" : normalized;
  if (!KEYWORDS[lang]) return escapeHtml(raw);

  let output = "";
  let i = 0;
  while (i < raw.length) {
    if (raw.startsWith("//", i) && (lang === "js" || lang === "bash")) {
      let end = i;
      while (end < raw.length && raw[end] !== "\n") end += 1;
      output += `<span class="tok-comment">${escapeHtml(raw.slice(i, end))}</span>`;
      i = end;
    } else if (raw.startsWith("/*", i) && (lang === "js" || lang === "css")) {
      let end = raw.indexOf("*/", i + 2);
      end = end === -1 ? raw.length : end + 2;
      output += `<span class="tok-comment">${escapeHtml(raw.slice(i, end))}</span>`;
      i = end;
    } else if ((lang === "bash") && raw[i] === "#") {
      let end = i;
      while (end < raw.length && raw[end] !== "\n") end += 1;
      output += `<span class="tok-comment">${escapeHtml(raw.slice(i, end))}</span>`;
      i = end;
    } else if (raw[i] === '"' || raw[i] === "'" || raw[i] === "`") {
      const quote = raw[i];
      let end = i + 1;
      while (end < raw.length) {
        if (raw[end] === "\\" && end + 1 < raw.length) { end += 2; continue; }
        if (raw[end] === quote) { end += 1; break; }
        end += 1;
      }
      output += `<span class="tok-string">${escapeHtml(raw.slice(i, end))}</span>`;
      i = end;
    } else if (/[0-9]/.test(raw[i])) {
      const match = /^\d+(?:\.\d+)?/.exec(raw.slice(i));
      output += `<span class="tok-number">${escapeHtml(match[0])}</span>`;
      i += match[0].length;
    } else if (/[A-Za-z_$@-]/.test(raw[i])) {
      const match = /^[A-Za-z_$@][A-Za-z0-9_$@.-]*/.exec(raw.slice(i));
      const word = match[0];
      if (KEYWORDS[lang].has(word)) {
        output += `<span class="tok-keyword">${escapeHtml(word)}</span>`;
      } else {
        output += escapeHtml(word);
      }
      i += word.length;
    } else if ((lang === "css" && raw[i] === "#" && /[0-9A-Za-z]/.test(raw[i + 1] ?? ""))) {
      const match = /^#[0-9A-Za-z]+/.exec(raw.slice(i));
      output += `<span class="tok-string">${escapeHtml(match[0])}</span>`;
      i += match[0].length;
    } else if (/[][{}(),.;:=+\-*\/%!&|<>~?#]/.test(raw[i])) {
      output += `<span class="tok-punctuation">${escapeHtml(raw[i])}</span>`;
      i += 1;
    } else {
      output += escapeHtml(raw[i]);
      i += 1;
    }
  }
  return output;
}
