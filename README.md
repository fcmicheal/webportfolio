# Portfolio

A fast, accessible personal portfolio for a software developer. Projects and notes are plain Markdown files; a small build script turns them into a static website. There are no frameworks and no outside packages: everything is plain JavaScript (ES modules), HTML and CSS on Node 22.13 or newer.

> **Status:** built step by step in nine builds. See [docs/milestones.md](docs/milestones.md) for what each build adds. Features marked with a build number below arrive in that build.

## What it does

- **Home, Projects, About, Notes and Contact pages**, built from content files.
- **Projects as case studies**, each with the same seven sections (Overview, Problem, Solution, Technical approach, Challenges and what I learned, Results, Links).
- **Filter and search projects** by text and tag without a page reload, and the page still works with JavaScript off.
- **Light and dark themes** that follow the system and remember the visitor's choice, with no flash on load.
- **Notes (blog)** with reading time, syntax-coloured code and an RSS feed.
- **Contact form** with validation, spam protection and rate limiting; messages are saved to a file.
- **Accessible by design**: skip link, keyboard support, checked colour contrast, reduced-motion support.
- **Search- and share-friendly**: titles, descriptions, social previews, sitemap, `robots.txt`, structured data and a helpful 404.
- **Private page-view counts** with no cookies, no IP addresses and no user agents stored; Do Not Track is respected.
- **Safe by default**: strict Content-Security-Policy and other security headers, no secrets in Git.

## Requirements

- Node 22.13 or newer
- Git

Check your version with `node --version`. There is nothing to install: the project has no dependencies.

## Getting started

```bash
git clone https://github.com/fcmicheal/webportfolio.git
cd webportfolio
npm run dev
```

Open http://localhost:3000. `npm run dev` builds the site into `dist/` and serves it. `http://localhost:3000/health` should answer `{"status":"ok"}`.

## Scripts

| Command | What it does | From |
|---|---|---|
| `npm run demo` | Prints the loaded projects, sorting, tags and validation errors in the terminal | Build 1 |
| `npm run benchmark` | Compares `Map` lookup with `Array.find` | Build 1 |
| `npm run build` | Validates all content, then writes the site to `dist/` | Build 2 |
| `npm test` | Runs every automated test | Build 2 |
| `npm run dev` | Builds, then serves `dist/` with the API routes | Build 3 |
| `npm run audit` | Checks every built page for accessibility and HTML problems | Build 7 |
| `npm run budget` | Fails if any page or asset is over its size limit | Build 8 |
| `npm run links` | Fails if an internal link, image or `#fragment` is broken | Build 8 |
| `npm run stats` | Prints page views for the last 7 days | Build 8 |
| `npm run check-secrets` | Fails if a tracked file looks like it contains a secret | Build 9 |
| `npm run verify` | Runs build, tests, audit, budget, links and secrets check in order | Build 9 |

## Adding a project

Create one file in `content/projects/`, for example `content/projects/budget-tracker.md`:

```markdown
---
title: Budget Tracker
slug: budget-tracker
summary: A small web app that helps students plan monthly spending.
date: 2026-11-02
tags: [javascript, sqlite, accessibility]
featured: true
type: web-app
role: Solo developer
stack: [node, sqlite, css]
liveUrl: https://example.com/budget
repoUrl: https://github.com/your-name/budget-tracker
cover: /img/budget-tracker.png
coverAlt: The dashboard showing monthly spending by category
---

## Overview
...

## Problem
...

## Solution
...

## Technical approach
...

## Challenges and what I learned
...

## Results
...

## Links
...
```

Rules the build enforces:

- `title`, `slug`, `summary`, `date` and `tags` are required. The date must be a real `YYYY-MM-DD` date.
- A key that is not in the schema is an error (this catches typos).
- If you set `cover`, you must also set `coverAlt`.
- The seven headings must be present, in that order.
- Two projects cannot share a slug.

If anything is wrong, the build stops before writing anything and the error names the file.

Notes work the same way in `content/notes/`, with `draft: true` to keep a note unpublished. Site-wide details (name, role, links, skills, experience) live in `content/site.json`.

## Project structure

```text
content/
  projects/        one Markdown file per project
  notes/           one Markdown file per note
  site.json        name, role, links, skills, experience
docs/              build guides, architecture, design system, security, deployment
public/            CSS, browser JavaScript, images, résumé PDF
scripts/           demo, benchmark, audit, budget, link and secret checks
src/
  content/         loading, validating and indexing content
  render/          Markdown converter, templates, highlighter, SEO files
  shared/          code used by both Node and the browser
  http/            dev server, router, security headers
  services/        contact and analytics rules
  repositories/    files where messages and page views are stored
  audit/           HTML tokenizer and the checks that use it
test/              automated tests (node:test)
data/              saved messages and page views (not in Git)
dist/              the built site (not in Git)
```

How the layers fit together is explained, with diagrams, in [docs/architecture.md](docs/architecture.md).

## Configuration

Set these environment variables. Copy `.env.example` for the full list. Never commit real values.

| Variable | Required | Meaning |
|---|---|---|
| `SITE_URL` | Yes | Public address of the site, `https://...` (or `http://localhost` for local work) |
| `PORT` | No | Port to listen on. Default 3000 |
| `DATA_DIR` | No | Folder for saved messages and page views. Default `data` |
| `TRUST_PROXY` | No | Set to `1` only when behind a proxy you control, so the client address is read from `X-Forwarded-For` |
| `FORCE_HSTS` | No | Set to `1` once the site is served over HTTPS |

The server refuses to start, and names the setting, if a required one is missing or invalid. The project does not load `.env` files by itself; set variables in your shell or on your host.

## Quality checks

`npm run verify` runs the same checks that GitHub Actions runs on every push and pull request:

1. Build the site (stops on any content error)
2. Automated tests
3. Accessibility and HTML audit
4. Performance budget (limits live in `budget.config.json`)
5. Link check
6. Secrets check

## Deployment

See [docs/deployment.md](docs/deployment.md). There are two options: a Node host that runs `npm start`, or a static host for `dist/` with the contact and analytics routes on a small Node service. Both use the same security headers, generated from one source.

## Documentation

- [Milestones](docs/milestones.md): the nine builds
- [User stories and Definition of done](docs/user-stories.md)
- [Architecture](docs/architecture.md)
- [Design system](docs/design-system.md)
- [Security checklist](docs/security-checklist.md)
- [Deployment](docs/deployment.md)
- [Demo script](docs/demo-script.md)
- [AI log](docs/ai-log.md): what was asked of the AI tool in each build, and what was wrong with the answers

## Built with AI, checked by a person

Each build was started from a written prompt in `docs/build-n.md`. Every answer was read, run and corrected by hand, and the mistakes are recorded in the [AI log](docs/ai-log.md).

## Licence

The code in this repository is licensed under the [MIT License](LICENSE).

The content is not covered by that licence. The project write-ups and notes in `content/`, the images and the résumé in `public/` are © Micheal Obebe, all rights reserved.
