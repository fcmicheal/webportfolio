import { escapeHtml } from "./escape.js";

export function pageShell({ title, description = "", body = "", extraScripts = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <script src="/js/theme-init.js"></script>
  <link rel="stylesheet" href="/css/tokens.css">
  <link rel="stylesheet" href="/css/base.css">
  <link rel="stylesheet" href="/css/layout.css">
  <link rel="stylesheet" href="/css/components.css">
</head>
<body>
  <header class="site-header">
    <div class="container site-header__inner">
      <a href="/">Developer Portfolio</a>
      <button class="menu-button" type="button" data-menu-button aria-expanded="false" aria-controls="site-menu">Menu</button>
      <nav class="site-menu" id="site-menu" data-menu data-open="false" aria-label="Main navigation">
        <a href="/">Home</a>
        <a href="/projects/">Projects</a>
        <a href="/notes/">Notes</a>
        <a href="/about/">About</a>
        <button class="button" type="button" data-theme-toggle>Theme</button>
      </nav>
    </div>
  </header>
  <main class="container section">
${body}
  </main>
  <footer class="site-footer">
    <div class="container">
      <p>&copy; Developer Portfolio</p>
    </div>
  </footer>
  <script type="module" src="/js/nav.js"></script>
  <script type="module" src="/js/theme-toggle.js"></script>
${extraScripts}
</body>
</html>
`;
}
