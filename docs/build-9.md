# Build 9: Security, CI, deployment, demo-ready

*Step 9 of 9. Starts from the finished state of Build 8.*

**You deliver:** security headers with a strict Content-Security-Policy, safe handling of secrets and configuration, automated checks on every push, a deployment guide, one command that checks everything, and a project ready to demo.

**You practise:** web security basics, continuous integration, handling secrets, deployment, writing for the next reader.

**Done when**
- Every response carries the security headers, and a test fails if one is removed.
- The server refuses to start with a clear message when a required setting is missing, and no secret is in Git.
- A push to GitHub runs build, tests, audit, budget and link checks automatically, and they pass.
- `npm run verify` runs the same checks on your own machine.
- The site is live at a public address, or `docs/deployment.md` shows each step to put it there.
- You have one "the AI got this wrong" story ready for the demo.

## User stories in this build

### V16: As the site owner, I want the site to be safe by default, so that visitors and I are protected

- **Given** any response from the server
  **When** its headers are inspected
  **Then** they include a `Content-Security-Policy` that allows scripts, styles, images and connections only from the site itself, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` and a rule that stops other sites from framing the page.
- **Given** the built pages
  **When** the audit runs
  **Then** it fails if any page contains an inline script, an inline style attribute or an `on...` event attribute, because the policy would block them.
- **Given** the static-host headers file `dist/_headers`
  **When** it is generated
  **Then** it is made from the same code as the server's headers, so the two can never disagree.
- **Given** a request for a path such as `/../.env` or `/%2e%2e/package.json`
  **When** the server receives it
  **Then** it responds 404 and sends no file from outside `dist/`.
- **Given** a missing required setting such as `SITE_URL`
  **When** the server starts
  **Then** it refuses to start and names the missing setting, without printing any value.
- **Given** the repository
  **When** `npm run check-secrets` runs
  **Then** it fails if a tracked file contains something that looks like a private key or an API token, and a `.env` file is ignored by Git.
- **Given** any unexpected error in the server
  **When** the visitor sees the response
  **Then** it is a generic message with status 500 and no stack trace, while the details are logged on the server.

### V15: As the site owner, I want to run automated tests on every push, so that I notice breakage early

Build 9 adds the automated workflow. The criteria are in the second bullet below.

- **Given** the project
  **When** someone runs `npm test`
  **Then** every test runs and the command fails if any test fails. (Build 2)
- **Given** a push or a pull request on GitHub
  **When** the workflow runs
  **Then** it builds the site and runs the tests, the audit, the budget check, the link check and the secrets check, and a failing step shows as a failed check. (Build 9)

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-9.md and everything in src/, scripts/, public/ and test/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 9 of the Developer Portfolio capstone, in plain
JavaScript (ES modules, Node 22.13 or newer, no outside packages). Read
README.md, docs/user-stories.md, docs/build-9.md and everything in src/,
scripts/, public/ and test/ before you write anything. Do not change what
already works.

1. src/http/securityHeaders.js: securityHeaders() returns one object used
   everywhere. Content-Security-Policy: default-src 'self'; script-src 'self';
   style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none';
   form-action 'self'; frame-ancestors 'none'. Also X-Content-Type-Options:
   nosniff, Referrer-Policy: strict-origin-when-cross-origin and
   Permissions-Policy: camera=(), microphone=(), geolocation=(). Add
   Strict-Transport-Security only when the environment variable FORCE_HSTS is
   "1" (the site must be on HTTPS first). The dev server adds these headers to
   EVERY response, including errors and 404s. The build also writes
   dist/_headers for static hosts from the same function.

2. Make the page pass the policy: if the audit or a browser console shows an
   inline script, inline style attribute or on* attribute anywhere (the
   JSON-LD data script is allowed because it is not executable), move it into
   an external file. Fix the cause, do not loosen the policy.

3. src/config.js: read PORT, SITE_URL, DATA_DIR and TRUST_PROXY. SITE_URL is
   required (it must be an https:// address, or http://localhost for local
   work). If anything required is missing or wrong, throw an error that names
   the setting and never prints a value, and the server exits with a non-zero
   code. Add .env.example with every setting and no real values, make sure
   .env is in .gitignore, and do not add a dotenv package: the README explains
   how to set variables.

4. scripts/check-secrets.js ("check-secrets" script): scan every file that Git
   tracks (use git ls-files) for private key headers, long random-looking
   tokens next to words such as key, secret or token, and .env files. Print
   file and line, never the secret itself, and exit 1 on a match. Test it with
   fixtures built in the test, not with real secrets.

5. Server hardening: a global error handler that returns a generic 500 in the
   standard error shape and logs the real error to the server console only;
   graceful shutdown on SIGINT and SIGTERM (finish in-flight requests, then
   exit); a request timeout; and make sure the contact and analytics routes
   still obey the body-size limit.

6. package.json script "verify": build, then test, audit, budget, links and
   check-secrets, in that order, stopping at the first failure. Add
   .github/workflows/ci.yml: on every push and pull request, check out the
   code, set up Node 22, run npm run verify.

7. Documentation: docs/security-checklist.md (what we protect, how, and how it
   is tested), docs/deployment.md (two options, a Node host that runs npm
   start, or a static host for dist/ plus the contact and analytics routes on a
   small Node service; list every setting and every step; no real secrets) and
   a README that explains what the project is, how to run it, how to add a
   project, how to run the checks and how to deploy. Also docs/demo-script.md:
   a 5-minute walk-through (home, filter projects, a case study, theme switch,
   the contact form, the audit failing on a broken page and passing again) with
   a place to write my "the AI got this wrong" story.

8. Tests: the headers on a normal response, a 404, a 500 and an API error;
   dist/_headers matching the server headers; path traversal attempts; missing
   and invalid settings; the secrets checker catching a fake key and ignoring a
   clean file; the audit failing on a page with an inline script.

Rules: no secret in Git, ever; do not weaken the policy to make something
work; error responses never contain a stack trace; every check must be able
to fail. When you are done, list every file you changed and any rule from
this prompt that you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 8](build-8.md)
