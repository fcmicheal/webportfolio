# Build 7: Accessibility, SEO and a 404 page

*Step 7 of 9. Starts from the finished state of Build 6.*

**You deliver:** a site that works with a keyboard and a screen reader, passes colour contrast checks, shows good previews when shared, can be found by search engines, and has a helpful 404 page. You also write the audit tool that checks all of this for you.

**You practise:** semantic HTML, WCAG 2.1 AA, parsing HTML, colour contrast maths, metadata, structured data.

**Done when**
- `npm run audit` checks every built page and fails when it finds a problem.
- You can use the whole site with only the keyboard, and the focus is always visible.
- `sitemap.xml`, `robots.txt` and a 404 page are built.
- Every page has its own title, description and social preview tags.
- `npm test` passes, including the contrast and audit tests.

## User stories in this build

### V12: As a visitor using a keyboard or a screen reader, I want to use every part of the site, so that nothing is closed to me

- **Given** any page
  **When** a visitor presses Tab first
  **Then** a "Skip to content" link appears and moves focus to the main content.
- **Given** any built page
  **When** the audit runs
  **Then** it checks that the page has `lang` on `<html>`, one `<h1>`, headings that never skip a level, one `<main>`, a `<nav>` with a label, unique ids, and no empty links or buttons.
- **Given** an image, a form field or an icon button
  **When** the audit runs
  **Then** every image has `alt`, every field has a label, and every icon button has an accessible name.
- **Given** the colours in both themes
  **When** the contrast test runs
  **Then** normal text reaches at least 4.5:1 and large text and interface borders reach at least 3:1.
- **Given** a visitor whose system asks for reduced motion
  **When** any page is shown
  **Then** animations and smooth scrolling are switched off.
- **Given** any interactive element
  **When** it receives focus from the keyboard
  **Then** a visible focus outline appears.

### V11: As a visitor sharing or searching for the site, I want good titles, descriptions and previews, so that the right people find it

- **Given** any page
  **When** it is built
  **Then** it has a unique `<title>`, a description of 50 to 160 characters, a canonical URL, and Open Graph and Twitter card tags.
- **Given** the build
  **When** it finishes
  **Then** `sitemap.xml` lists every public page with its absolute URL, and `robots.txt` points to the sitemap.
- **Given** the home page
  **When** it is built
  **Then** it contains JSON-LD structured data describing the developer as a `Person`, and any `<` in the data is escaped so the data cannot close the script tag.
- **Given** a draft note or a page marked `noindex`
  **When** the build finishes
  **Then** it is not in the sitemap.

### V14: As a visitor who follows a broken link, I want a helpful page, so that I am not lost

- **Given** an address that does not exist
  **When** the visitor opens it
  **Then** the response has status 404 and shows a page with a link home, a link to the projects, and a search hint.
- **Given** the 404 page
  **When** the audit runs
  **Then** it passes the same checks as every other page and is not in the sitemap.

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-7.md, docs/design-system.md and everything in src/ and public/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 7 of the Developer Portfolio capstone, in plain
JavaScript, HTML and CSS (ES modules, Node 22.13 or newer, no outside
packages). Read README.md, docs/user-stories.md, docs/build-7.md,
docs/design-system.md and everything in src/ and public/ before you write
anything. Do not change what already works.

1. src/audit/htmlTokens.js: a small HTML tokenizer written by you (no library)
   that handles start and end tags, attributes with and without quotes,
   comments, void elements such as img and input, and the raw text inside
   <script> and <style>. Add a helper that turns the tokens into a simple list
   of elements with their attributes and text.

2. src/audit/checks.js: one small function per rule, each returning a list of
   problems with the file name and a plain-language message: lang on <html>;
   exactly one <h1>; heading levels never skip; exactly one <main>; every
   <nav> has an aria-label; ids are unique; every <img> has alt; every form
   field has a label or aria-label; links and buttons have text or an
   accessible name; no tabindex above 0; no inline script, no inline style
   attribute and no on* attribute. scripts/audit.js runs all checks on every
   file in dist/, prints the problems and exits with code 1 if there are any.
   Add an "audit" script.

3. src/audit/contrast.js: relativeLuminance(rgb), contrastRatio(a, b) and a
   parser for the custom properties in public/css/tokens.css. A test lists the
   text/background pairs of the design (text on background, text on surface,
   muted text on background, accent on background, button text on accent) and
   checks 4.5:1 in BOTH themes (3:1 for borders and large text). Fix any token
   that fails.

4. Accessibility in the layout and CSS: a "Skip to content" link that is the
   first focusable element and becomes visible on focus; <main id="main"
   tabindex="-1">; visible focus styles using a token; a @media
   (prefers-reduced-motion: reduce) block that turns off animations,
   transitions and smooth scrolling; the current page marked with
   aria-current="page" in the navigation.

5. Metadata: extend pageShell so every page takes title, description, path,
   noindex and an optional image. Output a canonical URL, og:title,
   og:description, og:url, og:type, og:image, twitter:card and the robots meta
   when noindex. Validate that a description is 50 to 160 characters and a
   title is unique across pages; a problem fails the build with VALIDATION.
   Use one default social image at public/img/og.png (1200x630) that the
   instructor or I provide.

6. src/render/seo.js: buildSitemap(pages) and buildRobots(siteUrl), written to
   dist/sitemap.xml and dist/robots.txt (absolute URLs, XML escaped, drafts and
   noindex pages left out); and personJsonLd(site) written into the home page
   as <script type="application/ld+json">. Escape < as \u003c inside the JSON.
   (This script type is data, not code, so it is allowed under our rules.)

7. A 404 page: src/render/pages/notFound.js built to dist/404.html with links
   home and to the projects. The dev server returns it with status 404 for
   unknown paths.

8. Tests: every V11, V12 and V14 criterion; the tokenizer on tricky input
   (an attribute containing >, a comment containing a tag, uppercase tags); one
   test per audit check with a broken sample that must fail and a good sample
   that must pass; the contrast function against a known value (black on white
   is 21:1); the sitemap escaping an ampersand.

Rules: the audit must be able to FAIL (prove it with a broken sample page); no
inline scripts or styles; colours only from tokens. When you are done, list
every file you changed and any rule from this prompt that you were unsure
about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 6](build-6.md) · [Build 8](build-8.md)
