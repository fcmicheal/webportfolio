# Build 2: Static site generator, backlog, first tests

*Step 2 of 9. Starts from the finished state of Build 1.*

**You deliver:** a small Markdown-to-HTML converter you write yourself, page templates written as plain functions, a build command that turns the content files into a folder of HTML, the backlog written as user stories, and your first automated tests.

**You practise:** string processing, escaping and why it matters (XSS), pure functions, file output, Agile and Scrum, writing user stories with acceptance criteria, `node:test`.

**Done when**
- `npm run build` creates `dist/` with a home page, a projects list and one page for every project.
- A broken content file stops the build before anything is written, and the error names the file.
- Every user story you are building has acceptance criteria.
- `npm test` runs and passes.

## User stories in this build

### V10: As the site owner, I want to add a project by adding one Markdown file, so that updating my portfolio takes minutes

- **Given** a valid Markdown file in `content/projects/`
  **When** the owner runs the build
  **Then** a page exists at `dist/projects/<slug>/index.html` and the project appears on the projects list.
- **Given** a file with a missing title, summary or date, or a date that is not a real date
  **When** the owner runs the build
  **Then** the build fails with `VALIDATION`, the message names the file, and nothing is written to `dist/`.
- **Given** two files with the same slug
  **When** the owner runs the build
  **Then** the build fails with `DUPLICATE_SLUG` and names both files.
- **Given** a project body that contains `<script>alert(1)</script>`
  **When** the page is built
  **Then** the text appears escaped on the page and no script runs.
- **Given** a project body written with headings, lists, links, emphasis and a code block
  **When** the page is built
  **Then** each is turned into the matching HTML element.
- **Given** the same content files
  **When** the build runs twice
  **Then** the output is identical both times.

### V15: As the site owner, I want to run automated tests on every push, so that I notice breakage early

- **Given** the project
  **When** someone runs `npm test`
  **Then** every test runs and the command fails if any test fails. (Build 2)
- **Given** a push to GitHub
  **When** the workflow runs
  **Then** `npm test` runs automatically, and a failing test shows as a failed check. (Build 9)

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-2.md and everything in src/ and content/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 2 of the Developer Portfolio capstone, in plain
JavaScript (ES modules, Node 22.13 or newer, no outside packages). Read
README.md, docs/user-stories.md, docs/build-2.md and everything in src/ and
content/ before you write anything. Do not change what already works.

1. src/render/escape.js: escapeHtml(text) for the characters & < > " '. Every
   piece of text that comes from a content file must pass through it.

2. src/render/markdown.js: markdownToHtml(markdown) written by you, with no
   library. Support: headings (# to ####), paragraphs, bold, italic, inline
   code, links, unordered and ordered lists, block quotes and fenced code
   blocks. Escape all text FIRST, then add the HTML you produce, so a raw
   <script> in the Markdown can never become a real tag. Links may only use
   http, https, mailto or a relative path. Any other scheme (for example
   javascript:) is rendered as plain text.

3. src/render/layout.js: pageShell({ title, description, body }) returns a
   complete HTML document with <html lang="en">, a header, a main element and
   a footer. For now it links one stylesheet at /css/styles.css and has no
   inline scripts and no inline style attributes.

4. src/render/pages/home.js, projectsIndex.js and projectDetail.js: plain
   functions that take data and return HTML strings. The project detail page
   shows the title, the date, the tags and the converted body.

5. src/build.js: loads and validates ALL content first, and only then writes
   anything. Build into a fresh dist/ folder: dist/index.html,
   dist/projects/index.html and dist/projects/<slug>/index.html. Copy public/
   into dist/. The output must not depend on the time of day or on the order
   the files are read (sort first). Add a "build" script to package.json.

6. Tests with node:test and node:assert/strict, in test/. One test for every
   acceptance criterion for V10 in docs/build-2.md. Also test: the escaping of
   all five characters, a javascript: link being refused, nested lists, an
   empty file body, and every error code from Build 1. Use a temporary folder
   for the build tests so they never touch the real dist/.

7. Add an "npm test" script to package.json.

Rules: no inline scripts, no inline style attributes; build output must be
deterministic; errors are ContentError with a code; nothing is written when
any file is invalid. When you are done, list every file you changed and any
rule from this prompt that you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 1](build-1.md) · [Build 3](build-3.md)
