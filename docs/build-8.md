# Build 8: Performance, link checks, private analytics, real test suite

*Step 8 of 9. Starts from the finished state of Build 7.*

**You deliver:** a performance budget that fails the build when a page is too heavy, cache-friendly asset names, a link checker, privacy-friendly page-view counting, and a test suite that proves every rule so far. You finish with a debugging exercise.

**You practise:** measuring before optimising, content hashing and caching, unit and integration tests, boundary cases, a controllable clock, debugging method.

**Done when**
- `npm run budget` prints a table of page and asset sizes and fails if anything is over its limit.
- `npm run links` fails when an internal link, image or `#fragment` points to something that does not exist.
- Built CSS and JavaScript files have a hash in their name, and every page uses the new names.
- Page views are counted with no cookies, no IP address and no user agent stored.
- Your debugging exercise write-up in `docs/debugging-exercise.md` is complete.
- `npm test` passes.

## User stories in this build

### V13: As a visitor on a slow connection, I want pages to load quickly, so that I do not give up

- **Given** the built site
  **When** `npm run budget` runs
  **Then** it fails with a list of the offenders if any HTML page is over 30 KB, total CSS is over 40 KB, total JavaScript is over 60 KB, or any image is over 250 KB.
- **Given** the limits
  **When** someone wants to change them
  **Then** they are in one file, `budget.config.json`, and not hidden in the code.
- **Given** a built page
  **When** the link checker runs
  **Then** it fails if any internal `href`, `src` or `#fragment` does not resolve to a file or an id that exists.
- **Given** a CSS or JavaScript file
  **When** the build runs
  **Then** its name contains a hash of its content (for example `styles.3f9a1c.css`), every page links the hashed name, and the hash changes only when the content changes.
- **Given** the dev server
  **When** it serves a hashed file
  **Then** it sends `Cache-Control: public, max-age=31536000, immutable`, and HTML pages are sent with `no-cache`.
- **Given** images in the built site
  **When** the audit runs
  **Then** every image has `width` and `height`, so the page does not jump while loading.

### V17: As the site owner, I want to know which pages are read, without tracking my visitors, so that I can improve the site and respect privacy

- **Given** a visitor who opens a page
  **When** the page loads
  **Then** a request to `POST /api/hit` adds 1 to that page's count for today.
- **Given** the stored data
  **When** it is inspected
  **Then** it contains only the date, the page path and a count: no cookie, no IP address, no user agent.
- **Given** a visitor whose browser sends Do Not Track
  **When** a page loads
  **Then** no request is made, and the server also ignores a request that carries `DNT: 1`.
- **Given** a path that is not a real page of the site
  **When** it is sent to `/api/hit`
  **Then** the request is rejected with `VALIDATION` and nothing is stored.
- **Given** a day that has no visits
  **When** the owner runs `npm run stats`
  **Then** that day is shown with 0 rather than being left out.

### V15: As the site owner, I want to run automated tests on every push, so that I notice breakage early

Build 8 makes the test suite complete. The workflow itself comes in [Build 9](build-9.md). The criteria are in [Build 2](build-2.md).

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-8.md, docs/debugging-exercise.md (when your instructor gives it to you) and everything in src/, scripts/ and test/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 8 of the Developer Portfolio capstone, in plain
JavaScript (ES modules, Node 22.13 or newer, no outside packages). Read
README.md, docs/user-stories.md, docs/build-8.md and everything in src/,
scripts/ and test/ before you write anything. Do not change what already
works.

1. budget.config.json and scripts/budget.js: limits for one HTML page
   (30 KB), total CSS (40 KB), total JavaScript (60 KB) and one image (250
   KB). Measure files in dist/, print a table (name, size, limit, status),
   list every offender and exit with code 1 if there is any. Add a "budget"
   script.

2. Asset fingerprinting in the build: copy public/css and public/js into
   dist with the first 8 characters of a SHA-256 hash of the content in the
   file name, write a manifest (original name to hashed name) and rewrite the
   links in every HTML page, including the ES module imports between your own
   scripts. The hash must not change when the content does not change, and
   must change when it does.

3. Cache headers in the dev server: hashed files get Cache-Control: public,
   max-age=31536000, immutable; HTML gets Cache-Control: no-cache.

4. src/audit/links.js and scripts/check-links.js: using the HTML tokenizer
   from Build 7, collect every internal href and src and every #fragment and
   check that the file exists in dist/ (a folder means its index.html) and that
   the id exists on the target page. Ignore http(s) links to other sites
   (do not fetch them), mailto: and tel:. Print each broken link with the page
   it is on and exit with code 1 if there are any. Add a "links" script. Make
   the audit also require width and height on every image.

5. Private analytics. src/services/analyticsService.js, POST /api/hit with
   { path }, and src/repositories/statsStore.js storing a JSON file
   data/stats.json shaped like { "2026-12-19": { "/": 4, "/projects/": 2 } }.
   Take the date from a clock you can pass in. Accept only paths that are real
   pages of the site (the build writes a list of them to dist/pages.json). Do
   not read or store the IP address, cookies or the user agent. Ignore a
   request with the header DNT: 1. Write atomically (write a temporary file,
   then rename) and handle two hits at the same moment without losing one.
   public/js/analytics.js is a tiny module that does nothing when
   navigator.doNotTrack is "1" and otherwise sends the hit with
   navigator.sendBeacon. scripts/stats.js ("stats" script) prints the last 7
   days including days with no visits.

6. Complete the test suite so each rule has a test: every acceptance criterion
   for V13 and V17; the budget script failing on an oversized fixture; the
   link checker catching a broken link, a broken #fragment and a missing image;
   fingerprint stability; two simultaneous hits; the date boundary just before
   and just after midnight (use the fake clock); an unknown path; DNT.

7. docs/debugging-exercise.md: a template with the headings "The bug", "How I
   reproduced it", "What I thought it was", "What it really was", "The fix",
   "The test that now protects it" and "What I would do differently". Fill in
   only the headings. I will write the content myself from a real bug.

Rules: never store anything that can identify a visitor; limits live in one
file; the checks must be able to fail (prove it with a broken fixture). When
you are done, list every file you changed and any rule from this prompt that
you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 7](build-7.md) · [Build 9](build-9.md)
