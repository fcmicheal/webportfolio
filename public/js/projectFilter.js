import { filterProjects } from "./filterProjects.js";

const form = document.querySelector("[data-project-filters]");
const search = document.querySelector("#project-search");
const cards = [...document.querySelectorAll("[data-project-card]")];
const status = document.querySelector("[data-filter-status]");
const noResults = document.querySelector("[data-no-results]");
const tagButtons = [...document.querySelectorAll("[data-tag-button]")];
const typeButtons = [...document.querySelectorAll("[data-type-button]")];
const clearButton = document.querySelector("[data-clear-filters]");

if (form) {
  form.addEventListener("submit", (event) => event.preventDefault());
}

function cardProject(card) {
  return {
    title: card.dataset.title ?? "",
    summary: card.dataset.summary ?? "",
    type: card.dataset.type ?? "",
    tags: [...card.querySelectorAll("[data-tag]")].map((tag) => tag.dataset.tag ?? ""),
    stack: (card.dataset.stack ?? "").split(/\s+/).filter(Boolean),
  };
}

function readFilters() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: search ? (search.value || params.get("q") || "") : (params.get("q") || ""),
    tag: params.get("tag") || "",
    type: params.get("type") || "",
  };
}

function applyFilters(filters) {
  const projects = cards.map(cardProject);
  const matches = new Set(filterProjects(projects, filters));
  let count = 0;

  cards.forEach((card, index) => {
    const visible = matches.has(projects[index]);
    card.hidden = !visible;
    if (visible) count += 1;
  });

  tagButtons.forEach((button) => {
    const active = (button.dataset.tag ?? "") === (filters.tag || "");
    button.setAttribute("aria-pressed", String(active));
  });
  typeButtons.forEach((button) => {
    const active = (button.dataset.type ?? "") === (filters.type || "");
    button.setAttribute("aria-pressed", String(active));
  });
  if (status) {
    status.textContent = count === 0
      ? "No projects match"
      : `${count} project${count === 1 ? "" : "s"} found`;
  }
  if (noResults) {
    noResults.hidden = count !== 0;
  }
  if (clearButton) {
    clearButton.hidden = !filters.q && !filters.tag && !filters.type;
  }

  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.type) params.set("type", filters.type);
  const query = params.toString();
  history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}

if (search) {
  search.value = new URLSearchParams(window.location.search).get("q") || "";
  search.addEventListener("input", () => applyFilters(readFilters()));
}
tagButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);
    const tag = button.dataset.tag || "";
    if (tag) params.set("tag", tag);
    else params.delete("tag");
    applyFilters({
      q: search ? search.value : params.get("q") || "",
      tag,
      type: params.get("type") || "",
    });
  });
});
typeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const params = new URLSearchParams(window.location.search);
    const type = button.dataset.type || "";
    if (type) params.set("type", type);
    else params.delete("type");
    applyFilters({
      q: search ? search.value : params.get("q") || "",
      tag: params.get("tag") || "",
      type,
    });
  });
});
if (clearButton) {
  clearButton.addEventListener("click", () => {
    if (search) search.value = "";
    applyFilters({ q: "", tag: "", type: "" });
  });
}

applyFilters(readFilters());
