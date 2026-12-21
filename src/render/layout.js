import { escapeHtml } from "./escape.js";

export function pageShell({ title, description = "", body = "", extraScripts = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap" rel="stylesheet">
  <script src="/js/theme-init.js"></script>
  <link rel="stylesheet" href="/css/tokens.css">
  <link rel="stylesheet" href="/css/base.css">
  <link rel="stylesheet" href="/css/layout.css">
  <link rel="stylesheet" href="/css/components.css">
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="/" aria-label="Developer portfolio home"><span class="brand__mark"></span><span>MO.</span></a>
      <button class="menu-button" type="button" data-menu-button aria-expanded="false" aria-controls="site-menu" aria-label="Open navigation">Menu</button>
      <nav class="site-menu" id="site-menu" data-menu data-open="false" aria-label="Main navigation">
        <a href="/">Home</a>
        <a href="/projects/">Projects</a>
        <a href="/notes/">Notes</a>
        <a href="/about/">About</a>
        <a href="/contact/">Contact</a>
        <button class="button" type="button" data-theme-toggle aria-label="Switch theme">Theme</button>
      </nav>
    </div>
  </header>
  <main class="container section" id="main-content">
${body}
  </main>
  <footer class="site-footer">
    <div class="container">
      <p>&copy; Developer Portfolio</p>
    </div>
  </footer>
  <script type="module" src="/js/nav.js"></script>
  <script type="module" src="/js/theme-toggle.js"></script>
  <script type="module" src="/js/interactions.js"></script>
${extraScripts}
</body>
</html>
`;
}
