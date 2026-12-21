import { escapeHtml } from "./escape.js";
import { ContentError } from "../lib/errors.js";

export function pageShell({ title, description = "", path = "/", noindex = false, image = "/img/og.png", siteUrl = "", body = "", extraScripts = "", currentPath }) {
  if (typeof title !== "string" || title.trim() === "") {
    throw new ContentError("VALIDATION", "Every page needs a title", "unknown");
  }
  if (typeof description !== "string" || description.length < 50 || description.length > 160) {
    throw new ContentError("VALIDATION", `Description for "${title}" must be 50 to 160 characters`, "unknown");
  }
  const base = String(siteUrl || "").replace(/\/+$/, "");
  const pagePath = path.startsWith("/") ? path : `/${path}`;
  const canonical = base ? `${base}${pagePath}` : pagePath;
  const socialImage = image?.startsWith("http") ? image : `${base}${image || "/img/og.png"}`;
  const isCurrent = (href) => currentPath === href || (href !== "/" && currentPath?.startsWith(href));
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${escapeHtml(socialImage)}">
  <meta name="twitter:card" content="summary_large_image">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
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
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="/" aria-label="Developer portfolio home"><span class="brand__mark"></span><span>MO.</span></a>
      <button class="menu-button" type="button" data-menu-button aria-expanded="false" aria-controls="site-menu" aria-label="Open navigation">Menu</button>
      <nav class="site-menu" id="site-menu" data-menu data-open="false" aria-label="Main navigation">
        <a href="/"${isCurrent("/") ? ' aria-current="page"' : ""}>Home</a>
        <a href="/projects/"${isCurrent("/projects/") ? ' aria-current="page"' : ""}>Projects</a>
        <a href="/notes/"${isCurrent("/notes/") ? ' aria-current="page"' : ""}>Notes</a>
        <a href="/about/"${isCurrent("/about/") ? ' aria-current="page"' : ""}>About</a>
        <a href="/contact/"${isCurrent("/contact/") ? ' aria-current="page"' : ""}>Contact</a>
        <button class="button" type="button" data-theme-toggle aria-label="Switch theme">Theme</button>
      </nav>
    </div>
  </header>
  <main class="container section" id="main" tabindex="-1">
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
