# Build 4: Home, Projects, About and résumé

*Step 4 of 9. Starts from the finished state of Build 3.*

**You deliver:** the three main pages built from your content: a home page with a clear first impression, a projects page you can filter without reloading, and an About page with skills and experience. Plus a résumé download.

**You practise:** data-driven rendering, progressive enhancement, sharing one pure function between Node and the browser, the DOM, `URLSearchParams`, live regions.

**Done when**
- A visitor understands who you are and what you do within 10 seconds of opening the home page.
- Filtering projects by text and by tag works in the browser, and the same filter is covered by tests in Node.
- With JavaScript turned off, all projects are still visible and the résumé link still works.
- `npm test` passes.

## User stories in this build

### V01: As a visitor, I want to see who the developer is and what they do straight away, so that I know if I am in the right place

- **Given** the home page
  **When** it loads
  **Then** it shows the name, a one-line role statement, a "View projects" button and a "Contact me" button, all above the fold on a 375px-wide screen.
- **Given** featured projects in the content
  **When** the home page is built
  **Then** it shows up to 3 of them, newest first, each with title, summary and tags.
- **Given** no featured projects
  **When** the home page is built
  **Then** it shows the 3 newest projects instead.
- **Given** the home page
  **When** it is built
  **Then** it has exactly one `<h1>`.

### V02: As a visitor, I want to filter and search the projects, so that I can find the ones that matter to me

- **Given** projects tagged `node` and `css`
  **When** the visitor chooses the tag "node"
  **Then** only the projects with that tag are shown, and no page reload happens.
- **Given** a project titled "Budget Tracker"
  **When** the visitor types "BUDGET" in the search box
  **Then** that project is shown, whatever the capital letters, and the search also looks in the summary, tags and stack.
- **Given** a text and a tag filter at the same time
  **When** both are set
  **Then** only projects that match both are shown.
- **Given** a filter that matches nothing
  **When** it is applied
  **Then** a "No projects match" message is announced to screen readers and a "Clear filters" button is shown.
- **Given** a filter in use
  **When** the visitor copies the address
  **Then** it contains the filter (for example `?tag=node`), and opening that address shows the same filtered list.
- **Given** JavaScript is switched off
  **When** the projects page loads
  **Then** every project is visible.

### V04: As a visitor, I want to read about the developer's skills and experience, so that I can judge if they fit

- **Given** the About page
  **When** it is built
  **Then** it shows a short story, skills in the groups Strong, Comfortable and Learning, an experience timeline and education.
- **Given** the site settings file is missing a required field such as the name
  **When** the build runs
  **Then** it fails with `VALIDATION` and names the field.

### V05: As a recruiter, I want to download the résumé, so that I can share it with my team

- **Given** the résumé file exists
  **When** a visitor clicks "Download résumé"
  **Then** the PDF downloads, and the link text says it is a PDF and how large it is.
- **Given** the résumé file is missing
  **When** the build runs
  **Then** the build fails with `RESUME_MISSING`.

### V10: As the site owner, I want to add a project by adding one Markdown file, so that updating my portfolio takes minutes

Criteria: see [Build 2](build-2.md). They must now also hold for the home page and the projects page.

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-4.md, docs/architecture.md, docs/design-system.md and everything in src/, content/ and public/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 4 of the Developer Portfolio capstone, in plain
JavaScript, HTML and CSS (ES modules, Node 22.13 or newer, no outside
packages, no framework). Read README.md, docs/user-stories.md, docs/build-4.md,
docs/architecture.md, docs/design-system.md and everything in src/, content/
and public/ before you write anything. Follow the layer rules in the
architecture doc. Do not change what already works.

1. content/site.json and src/content/loadSite.js. Fields: name, role, tagline,
   about (a short paragraph), email, url, links (label and https URL), skills
   (groups called strong, comfortable and learning, each a list of names),
   experience (company, title, start, end or null, summary), education. Validate
   it like the projects: a missing or wrong field is VALIDATION and names the
   field.

2. Add an optional "type" field to the project schema (web-app, api, mobile,
   library or open-source). Update the sample projects.

3. src/shared/filterProjects.js: a pure function filterProjects(projects, {
   q, tag, type }). q matches title, summary, tags and stack, ignoring case.
   tag and type match exactly. All given filters must match. It never changes
   the input. The build copies this file into dist/js/ so the browser uses the
   exact same code that the tests use.

4. Pages in src/render/pages/: home.js (hero with name, role and two buttons;
   up to 3 featured projects, falling back to the 3 newest; short about with a
   link; skills snapshot; closing call to action), projects.js (every project
   as a card, a search box with a real <label>, tag buttons, a "Clear filters"
   button, and a live region) and about.js. Exactly one <h1> per page.

5. public/js/projectFilter.js: an ES module. All cards are already in the HTML;
   the script only hides the ones that do not match by using the hidden
   attribute. It reads and writes the filter in the address with
   URLSearchParams and history.replaceState, announces the result count in an
   aria-live="polite" region, and does nothing harmful if a part of the page is
   missing.

6. Résumé: public/files/resume.pdf. The "Download résumé" link uses the
   download attribute and shows "PDF, 120 KB" with the real size read at
   build time. If the file is missing the build fails with the code
   RESUME_MISSING.

7. Tests: filterProjects (each filter alone, combined, empty result, case,
   no mutation), loadSite errors, the home page choosing featured projects and
   the fallback, exactly one h1 per page, and the résumé error.

Rules: all text from content goes through escapeHtml; no inline scripts or
inline styles; the page must be fully usable without JavaScript; every control
has a visible label. When you are done, list every file you changed and any
rule from this prompt that you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 3](build-3.md) · [Build 5](build-5.md)
