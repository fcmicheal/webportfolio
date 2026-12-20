# Build 5: Case studies, images and notes

*Step 5 of 9. Starts from the finished state of Build 4.*

**You deliver:** project pages that follow one case-study template, code blocks with syntax colours from a highlighter you write yourself, safe and fast images, related projects, and a notes (blog) section with an RSS feed.

**You practise:** tokenizing text, regular expressions, reading file headers, `Set` operations, XML escaping, content structure.

**Done when**
- Every project page has the seven case-study sections, and a project that misses one fails the build.
- Code blocks in JavaScript, JSON, CSS and shell are coloured without any outside library.
- Every image has `alt`, `width` and `height`, and images below the fold load lazily.
- The notes list, a note page and `notes/feed.xml` are built, and drafts are left out.
- `npm test` passes.

## User stories in this build

### V03: As a visitor, I want to read a project as a short case study, so that I understand the problem, the solution and the result

- **Given** a project page
  **When** it is built
  **Then** it shows these sections in order: Overview, Problem, Solution, Technical approach, Challenges and what I learned, Results, Links.
- **Given** a project file that is missing one of those headings
  **When** the build runs
  **Then** it fails with `VALIDATION` and names the file and the missing heading.
- **Given** a project with `role`, `stack`, `liveUrl` and `repoUrl`
  **When** its page is built
  **Then** a details block shows each of them, and the links open correctly.
- **Given** a project with no `liveUrl`
  **When** its page is built
  **Then** no empty "Live site" link is shown.
- **Given** a code block marked as `js`
  **When** the page is built
  **Then** keywords, strings, numbers and comments are wrapped in elements with token classes, and the code text is escaped.
- **Given** a code block with an unknown language
  **When** the page is built
  **Then** it is shown as plain escaped text.
- **Given** a project that shares tags with others
  **When** its page is built
  **Then** it shows up to 3 related projects, the ones with the most shared tags first, and never itself.
- **Given** an image in a project
  **When** the page is built
  **Then** it has non-empty `alt` text, `width` and `height`, and loads lazily unless it is the cover at the top of the page.
- **Given** an image file type that the build cannot measure
  **When** the build runs
  **Then** it fails with `VALIDATION` and says which formats are supported.

### V09: As a visitor, I want to read the developer's technical notes and follow them by RSS, so that I can learn from them

- **Given** note files with `draft: false`
  **When** the build runs
  **Then** the notes list shows them newest first, each with title, date, reading time and tags.
- **Given** a note with `draft: true`
  **When** the build runs
  **Then** it is not in the list, has no page and is not in the feed.
- **Given** a note of 650 words
  **When** its reading time is shown
  **Then** it says "4 min read" (200 words a minute, rounded up).
- **Given** the notes
  **When** the build runs
  **Then** `notes/feed.xml` is a valid RSS 2.0 feed with absolute URLs, and any `&`, `<` or `>` in a title is escaped.

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-5.md, docs/architecture.md and everything in src/, content/ and public/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 5 of the Developer Portfolio capstone, in plain
JavaScript, HTML and CSS (ES modules, Node 22.13 or newer, no outside
packages). Read README.md, docs/user-stories.md, docs/build-5.md,
docs/architecture.md and everything in src/, content/ and public/ before you
write anything. Follow the layer rules in the architecture doc. Do not change
what already works.

1. Case-study template. A project body must contain these level-2 headings, in
   this order: Overview, Problem, Solution, Technical approach, Challenges and
   what I learned, Results, Links. A missing, misspelled or out-of-order
   heading is a VALIDATION error naming the file and the heading. Update the
   sample projects so they pass. src/render/pages/projectDetail.js shows a
   details block (role, date, stack, live and repo links; leave out a link that
   is not set) and a "Related projects" list.

2. src/content/related.js: relatedProjects(project, all, limit = 3) ranks other
   projects by how many tags they share (use Set intersection), ties by newest,
   never includes the project itself, and returns an empty list when nothing is
   shared.

3. src/render/highlight.js: highlight(code, language) written by you with a
   small tokenizer (no library). Support js, json, css and bash/shell. Return
   HTML where keywords, strings, numbers, comments and punctuation are wrapped
   in <span class="tok-..."> and everything else is escaped. An unknown
   language returns escaped plain text. Tokenize the raw code and escape each
   piece, so the code can never inject markup. Add token colours to the CSS
   using tokens that work in both themes. Update markdown.js so a fenced block
   with a language uses it.

4. src/render/images.js: imageTag({ src, alt, eager }) reads the width and
   height from the file itself: PNG from its header and SVG from its viewBox.
   Any other format throws VALIDATION and says which formats are supported.
   alt is required (an empty alt is allowed only for a purely decorative image
   written as ![](src)). Output width and height attributes and
   loading="lazy" decoding="async", except for an image marked eager, which
   gets fetchpriority="high" and no lazy loading. Markdown images use this.

5. Notes: content/notes/*.md with front matter title, slug, date, summary, tags
   and draft (boolean). Reuse the front matter parser. Build src/render/pages/
   notesIndex.js and noteDetail.js, readingTime(text) (200 words a minute,
   rounded up, minimum 1) and notes/feed.xml as RSS 2.0 with absolute URLs
   from the url in site.json. Escape XML special characters. Drafts are never
   rendered and never in the feed. Add "Notes" to the navigation.

6. Tests: every V03 and V09 criterion in docs/build-5.md, plus: the highlighter
   on an unterminated string and on code containing </script>, the PNG and SVG
   size readers (use tiny generated fixtures), related projects with no shared
   tags, the feed escaping an ampersand in a title, and the build failing when
   a heading is missing.

Rules: all content text is escaped; no inline scripts or inline styles; the
build is still deterministic and writes nothing if any file is invalid. When
you are done, list every file you changed and any rule from this prompt that
you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 4](build-4.md) · [Build 6](build-6.md)
