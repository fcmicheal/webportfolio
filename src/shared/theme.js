export function normalizeStoredTheme(value) {
  return value === "light" || value === "dark" ? value : null;
}

export function nextTheme(current) {
  return normalizeStoredTheme(current) === "dark" ? "light" : "dark";
}
