import { escapeHtml } from "./escape.js";

export function pageShell({ title, description = "", body = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body>
  <header>
    <nav aria-label="Main navigation">
      <a href="/">Home</a>
      <a href="/projects/">Projects</a>
    </nav>
  </header>
  <main>
${body}
  </main>
  <footer>
    <p>&copy; Developer Portfolio</p>
  </footer>
</body>
</html>
`;
}
