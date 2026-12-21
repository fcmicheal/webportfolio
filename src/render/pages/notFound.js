import { pageShell } from "../layout.js";

export function notFound() {
  return pageShell({
    title: "Page not found",
    description: "The page could not be found. Return home, browse projects or use search to find your way.",
    path: "/404.html",
    noindex: true,
    currentPath: "",
    body: `    <header class="page-intro">
      <p class="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>This address does not exist. Try one of these links or use the browser search to find what you need.</p>
      <div class="hero__actions">
        <a class="button button--primary" href="/">Go home</a>
        <a class="button" href="/projects/">Browse projects</a>
      </div>
    </header>`,
  });
}
