# Build 3: Design system, layout, theme, dev server

*Step 3 of 9. Starts from the finished state of Build 2.*

**You deliver:** a written architecture (with diagrams), a small design system built from CSS tokens, a responsive layout with a mobile menu, light and dark themes with a toggle, and a dev server that serves `dist/`.

**You practise:** system architecture, CSS custom properties, mobile-first design, media queries, `localStorage`, HTTP basics.

**Done when**
- A diagram of your build pipeline, your site map and your content model is in `docs/`.
- The site looks right at 375px, 768px and 1280px wide, in both themes, with no sideways scrolling.
- `npm run dev` builds the site and serves it, and `/health` responds.
- `npm test` passes, including a test that a path cannot escape the `dist/` folder.

## User stories in this build

### V07: As a visitor, I want a light and a dark theme, so that the site is comfortable to read

- **Given** a visitor with no saved choice whose system is set to dark
  **When** they open the site
  **Then** the dark theme is shown from the first paint, with no flash of the light theme.
- **Given** a visitor who uses the theme toggle
  **When** they reload the page or open another page
  **Then** their choice is remembered.
- **Given** a saved value that is not `light` or `dark`
  **When** the page loads
  **Then** the saved value is ignored and the system preference is used.
- **Given** storage that is blocked by the browser
  **When** the visitor uses the toggle
  **Then** the theme still changes for this page and nothing breaks.

### V08: As a visitor, I want the site to work on my phone, so that I can read it anywhere

- **Given** a screen 375px wide
  **When** any page is shown
  **Then** nothing scrolls sideways, and the navigation is collapsed into a menu button.
- **Given** the menu button
  **When** a visitor opens it with the keyboard
  **Then** `aria-expanded` is true, Escape closes the menu, and focus goes back to the button.
- **Given** a project grid
  **When** the screen is narrow, medium or wide
  **Then** it shows 1, 2 or 3 columns.
- **Given** any button or link in the navigation
  **When** it is shown on a touch screen
  **Then** its tap area is at least 44 by 44 pixels.

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-3.md and everything in src/ and public/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 3 of the Developer Portfolio capstone, in plain
JavaScript, HTML and CSS (ES modules, Node 22.13 or newer, no outside
packages, no CSS framework). Read README.md, docs/user-stories.md,
docs/build-3.md and everything in src/ and public/ before you write anything.
Do not change what already works.

1. docs/architecture.md with three Mermaid diagrams: the build pipeline
   (content files, loader, validator, renderer, templates, dist/), the site map
   (every page and how they link) and the content model (project, note, site
   settings, contact message). Under the pipeline diagram write one sentence
   for each layer saying what it may and may not do.

2. docs/design-system.md and public/css/tokens.css. Tokens as CSS custom
   properties: colours (background, surface, text, muted text, border, one
   accent, success, danger), a type scale, a spacing scale based on 4px and 8px,
   radii and shadows. Define the light values on :root, the dark values inside
   @media (prefers-color-scheme: dark), and both again under
   :root[data-theme="light"] and :root[data-theme="dark"] so a saved choice wins
   over the system.

3. public/css/base.css, layout.css and components.css. Mobile first, with
   breakpoints at 640px and 1024px. Components: button, card, tag, section,
   container (max width about 1100px), site header, site footer. Use only the
   tokens for colours and spacing, sizes in rem, and a visible focus outline.
   Update src/render/layout.js to link these files in that order.

4. Theme: public/js/theme-init.js is a tiny CLASSIC script, loaded in <head> as
   an external file (not inline, not deferred). It reads localStorage inside
   try/catch and sets data-theme on <html> only if the value is exactly "light"
   or "dark". src/shared/theme.js exports normalizeStoredTheme(value) and
   nextTheme(current). public/js/theme-toggle.js is an ES module that wires the
   toggle button, saves the choice inside try/catch, and still works when
   storage throws.

5. public/js/nav.js: the mobile menu. A real <button> with aria-expanded and
   aria-controls, Escape closes it, focus returns to the button.

6. src/http/devServer.js built on node:http only. GET /health returns
   {"status":"ok"}. Everything else is a file from dist/ with the right
   Content-Type; a folder serves its index.html. A path must never escape
   dist/ (test ../ and encoded %2e%2e%2f). An unknown path returns a plain 404
   page. Never send a stack trace. src/config.js reads PORT (default 3000).
   Add a "dev" script that builds and then starts the server.

7. Tests with node:test: normalizeStoredTheme, nextTheme, path traversal
   attempts, content types, /health, and one real HTTP request.

Rules: no inline scripts and no inline style attributes anywhere (we will
turn on a strict Content-Security-Policy in Build 9); colours come only from
tokens; body text must reach a 4.5:1 contrast ratio in both themes. When you
are done, list every file you changed and any rule from this prompt that you
were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 2](build-2.md) · [Build 4](build-4.md)
