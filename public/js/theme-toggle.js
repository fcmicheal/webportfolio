const button = document.querySelector("[data-theme-toggle]");

function normalizeStoredTheme(value) {
  return value === "light" || value === "dark" ? value : null;
}

function nextTheme(current) {
  return normalizeStoredTheme(current) === "dark" ? "light" : "dark";
}

function currentTheme() {
  const selected = normalizeStoredTheme(document.documentElement.dataset.theme);
  if (selected) {
    return selected;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function updateButton(theme) {
  if (!button) {
    return;
  }
  button.setAttribute("aria-pressed", String(theme === "dark"));
  button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  button.textContent = theme === "dark" ? "Light theme" : "Dark theme";
}

if (button) {
  updateButton(currentTheme());
  button.addEventListener("click", () => {
    const theme = nextTheme(currentTheme());
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (_error) {
      // The theme still changes for this page when storage is blocked.
    }
    updateButton(theme);
  });
}
