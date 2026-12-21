import { tokenizeHtml, tokensToElements } from "./htmlTokens.js";

function problem(file, message) { return { file, message }; }
function elements(root) {
  const found = [];
  const visit = (node) => {
    if (node.type === "element") {
      found.push(node);
      for (const child of node.children ?? []) visit(child);
    }
  };
  visit(root);
  return found;
}
function parse(file, html, tokenize, toElements) {
  const tokenizer = typeof tokenize === "function" ? tokenize : tokenizeHtml;
  const converter = typeof toElements === "function" ? toElements : tokensToElements;
  return converter(tokenizer(html));
}
export function checkLang(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const htmlElement = elements(root).find((item) => item.tag === "html");
  return htmlElement?.attributes.lang ? [] : [problem(file, "The <html> element must have a lang attribute.")];
}
export function checkOneH1(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const count = elements(root).filter((item) => item.tag === "h1").length;
  return count === 1 ? [] : [problem(file, `The page must have exactly one <h1>; found ${count}.`)];
}
export function checkHeadingLevels(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const headings = elements(root).filter((item) => /^h[1-6]$/.test(item.tag));
  let previous = 0;
  for (const heading of headings) {
    const level = Number(heading.tag.slice(1));
    if (previous > 0 && level > previous + 1) return [problem(file, `Heading level skips from h${previous} to h${level}.`)];
    previous = level;
  }
  return [];
}
export function checkOneMain(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const count = elements(root).filter((item) => item.tag === "main").length;
  return count === 1 ? [] : [problem(file, `The page must have exactly one <main>; found ${count}.`)];
}
export function checkNavLabels(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  return elements(root).filter((item) => item.tag === "nav" && !item.attributes["aria-label"]?.trim())
    .map(() => problem(file, "Every <nav> must have an aria-label."));
}
export function checkUniqueIds(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const seen = new Set();
  const duplicate = [];
  for (const item of elements(root)) {
    const id = item.attributes.id;
    if (id && seen.has(id)) duplicate.push(id);
    if (id) seen.add(id);
  }
  return [...new Set(duplicate)].map((id) => problem(file, `Duplicate id "${id}".`));
}
export function checkImagesHaveAlt(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  return elements(root).filter((item) => item.tag === "img" && !Object.hasOwn(item.attributes, "alt"))
    .map(() => problem(file, "Every <img> must have an alt attribute."));
}
export function checkFormFields(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const all = elements(root);
  const labels = new Set(all.filter((item) => item.tag === "label").map((item) => item.attributes.for).filter(Boolean));
  const contains = (node, target) => node === target || (node.children ?? []).some((child) => contains(child, target));
  const labelWraps = (item) => all.some((label) => label.tag === "label" && contains(label, item));
  return all.filter((item) => ["input","select","textarea"].includes(item.tag))
    .filter((item) => item.attributes.type !== "hidden" && !item.attributes["aria-label"] && !(item.attributes.id && labels.has(item.attributes.id)) && !labelWraps(item))
    .map(() => problem(file, "Every form field must have a label or aria-label."));
}
export function checkLinkButtonNames(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const hasText = (item) => item.children?.some((child) => (child.type === "text" && child.text.trim()) || (child.type === "element" && hasText(child)));
  return elements(root).filter((item) => item.tag === "a" || item.tag === "button")
    .filter((item) => !item.attributes["aria-label"] && !hasText(item))
    .map((item) => problem(file, `The <${item.tag}> must have text or an accessible name.`));
}
export function checkTabindex(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  return elements(root).filter((item) => Number(item.attributes.tabindex) > 0)
    .map(() => problem(file, "A tabindex value must not be greater than 0."));
}
export function checkNoInlineContent(file, html, tokenize, toElements) {
  const root = parse(file, html, tokenize, toElements);
  if (!root) return [];
  const tokenizer = typeof tokenize === "function" ? tokenize : tokenizeHtml;
  const problems = [];
  for (const item of elements(root)) {
    if (Object.hasOwn(item.attributes, "style")) problems.push(problem(file, "Inline style attributes are not allowed."));
    if (Object.keys(item.attributes).some((name) => name.startsWith("on"))) problems.push(problem(file, "Inline on* event attributes are not allowed."));
  }
  for (const token of tokenizer(html)) {
    if (token.type === "start" && token.tag === "script" && !Object.hasOwn(token.attributes, "src") && token.attributes.type !== "application/ld+json") {
      problems.push(problem(file, "Inline script elements are not allowed."));
    }
  }
  return problems;
}

export const auditChecks = [
  checkLang, checkOneH1, checkHeadingLevels, checkOneMain, checkNavLabels,
  checkUniqueIds, checkImagesHaveAlt, checkFormFields, checkLinkButtonNames,
  checkTabindex, checkNoInlineContent,
];
export function runAuditChecks(file, html, tokenize, toElements) {
  return auditChecks.flatMap((check) => check(file, html, tokenize, toElements));
}

export const checkLangAttribute = checkLang;
export const checkH1 = checkOneH1;
export const checkHeadingHierarchy = checkHeadingLevels;
export const checkMain = checkOneMain;
export const checkIds = checkUniqueIds;
export const checkAlt = checkImagesHaveAlt;
export const checkFormLabels = checkFormFields;
export const checkAccessibleNames = checkLinkButtonNames;
export const checkTabIndex = checkTabindex;
export const checkInline = checkNoInlineContent;
