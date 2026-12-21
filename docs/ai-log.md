# AI log: Developer Portfolio

Fill in one entry per prompt, under the build it belongs to. If you send a second prompt in the same build, add a "Prompt 2" entry under that build. Be honest about what was wrong: this log is part of what you show at the demo.

## Build 1: Content model in the terminal
**Name:**
- **What I asked:**
- **What came back:**
- **What was wrong with it (or "nothing"), and what I changed:**

## Build 2: Static site generator, backlog, first tests
**Name:** Micheal Obebe
- **What I asked:** Implement the Build 2 static generator, Markdown renderer, page templates, build script, and automated tests.
- **What came back:** Added the renderer, templates, build pipeline, body-preserving project loading, package scripts, tests, and this AI log entry.
- **What was wrong with it (or "nothing"), and what I changed:** Kept existing Build 1 content validation and loading behavior intact, and preserved the project body as validated content for detail rendering.

## Build 3: Design system, layout, theme, dev server
**Name:** Micheal Obebe
- **What I asked:** Implement the Build 3 architecture diagrams, design tokens and CSS, responsive layout and mobile navigation, theme persistence, dev server, and tests.
- **What came back:** Added tokenized light/dark themes, external theme initialization and toggle modules, mobile menu behavior, responsive CSS, a node:http server, documentation, and Build 3 tests.
- **What was wrong with it (or "nothing"), and what I changed:** Kept the existing project loader, validator and Markdown behavior unchanged; no existing feature needed replacement.

## Build 4: Home, Projects, About and résumé
**Name:** Micheal Obebe
- **What I asked:** Implement Build 4 home, projects, about and résumé features from the written prompt.
- **What came back:** Added site content validation, project types and filtering, the three page renderers, a browser project filter, résumé handling, and automated tests.
- **What was wrong with it (or "nothing"), and what I changed:** Kept existing loaders and detail rendering intact, added Build 4 behavior through the existing build pipeline, and surfaced validation and résumé failures as explicit content errors.

### Prompt 2
- **What I asked:** Replace the old-fashioned Build 4 appearance with a modern portfolio frontend using polished typography, contemporary colours, glass effects, responsive layouts and interactive hover and theme states across the site.
- **What came back:** Updated the design tokens and all shared CSS, plus the home, projects, about, project detail and note templates, to use a modern glass-style visual system with refined cards, navigation, hero sections, filters and call-to-action panels.
- **What was wrong with it (or "nothing"), and what I changed:** The redesign remained within the existing templates and build pipeline. I verified the full test suite and rebuilt the generated site; all 34 tests passed and the build completed successfully. No rule or existing feature required replacement.

### Prompt 3
- **What I asked:** Make the animated success overlay work in light mode as well as dark mode.
- **What came back:** Added explicit light-theme styles for the fullscreen success overlay, card, heading, supporting text, success icon, checkmark, and countdown progress bar.
- **What was wrong with it (or "nothing"), and what I changed:** The animation already worked in dark mode, but it retained dark-overlay styling in light mode. I separated the theme styles so light mode uses a soft light background and high-contrast text while preserving the existing animated checkmark and 10-second countdown. I rebuilt the site and ran the full test suite; all 42 tests passed.

## Build 5: Case studies, images and notes
**Name:** Micheal Obebe
- **What I asked:** Implement Build 5 case studies, safe code highlighting, measured images and a technical-notes section with RSS.
- **What came back:** Added project template validation and detail details, related-project ranking, a dependency-free highlighter, PNG/SVG image sizing, note pages and reading time, an RSS feed, navigation, CSS token colours and Build 5 tests.
- **What was wrong with it (or "nothing"), and what I changed:** Nothing significant remained. I kept the existing loader and build structure intact, updated the sample projects and older test fixtures for the case-study template, and fixed integration issues found during testing.

## Build 6: Contact form and a small backend
**Name:** Micheal Obebe
- **What I asked:** Implement the Build 6 contact form, domain validation, honeypot, sliding-window rate limiting, JSON API, file-backed message storage, accessible browser behavior and automated tests.
- **What came back:** Added contact page rendering and frontend behavior, server API routing and JSON body handling, domain/service/repository modules, plain-text JSONL storage, and Build 6 tests.
- **What was wrong with it (or "nothing"), and what I changed:** Kept existing static serving behavior and build output intact. Added Build 6 behavior through existing server and build layers, and verified the implementation with the full Node test suite.

## Build 7: Accessibility, SEO and a 404 page
**Name:** Micheal Obebe
- **What I asked:** Implement Build 7 accessibility, HTML auditing, contrast checks, page metadata, sitemap and robots output, JSON-LD, and a 404 page while preserving the existing site.
- **What came back:** Added a dependency-free HTML tokenizer and audit checks, contrast utilities and tests, skip-link and reduced-motion behavior, page metadata and canonical/social tags, sitemap and robots generation, structured data on the home page, a 404 template and server handling, and Build 7 tests.
- **What was wrong with it (or "nothing"), and what I changed:** The first audit run found that the tokenizer treated the HTML doctype as an unterminated comment, and a Markdown H1 in the note body created two H1 elements. I corrected declaration handling in the tokenizer and demoted the note body H1 to H2. I then rebuilt the site and the final audit passed.

## Build 8: Performance, link checks, private analytics, test suite
**Name:**
- **What I asked:**
- **What came back:**
- **What was wrong with it (or "nothing"), and what I changed:**

## Build 9: Security, CI, deployment, demo-ready
**Name:**
- **What I asked:**
- **What came back:**
- **What was wrong with it (or "nothing"), and what I changed:**
