# Build 6: Contact form and a small backend

*Step 6 of 9. Starts from the finished state of Build 5.*

**You deliver:** a contact form that works with and without JavaScript, and a small API that validates messages, blocks spam, limits how often one visitor can send, and saves every message to a file.

**You practise:** HTTP `POST`, `fetch`, validation, status codes, `async`/`await`, accessible forms, rate limiting, separating routes from rules.

**Done when**
- You can send a message from the browser and find it saved in `data/messages.jsonl`.
- Wrong input shows a clear error next to the right field and keeps what the visitor typed.
- Sending too many messages from one address is refused.
- Errors always come back in the same shape: `{"error":{"code","message"}}`.
- `npm test` includes API-level tests on a real server.

## User stories in this build

### V06: As a visitor, I want to send the developer a message, so that I can start a conversation

- **Given** a name, a valid email and a message of 10 to 2000 characters
  **When** the visitor sends the form
  **Then** the request succeeds with status 201, the message is saved, and the page shows a confirmation.
- **Given** an empty name, an email that is not an email address, or a message that is too short or too long
  **When** the visitor sends the form
  **Then** the request is rejected with `VALIDATION`, the response lists each wrong field, nothing is saved, and the page shows the error next to each field and keeps what was typed.
- **Given** the hidden spam field is filled in
  **When** the form is sent
  **Then** the response looks like a success, but nothing is saved.
- **Given** one address that has already sent 5 messages in the last hour
  **When** it sends a sixth
  **Then** the request is rejected with `RATE_LIMITED` and status 429, with a `Retry-After` header.
- **Given** a body that is not valid JSON, or is larger than 10 KB
  **When** it is sent
  **Then** the request is rejected with status 400 or 413 in the standard error shape.
- **Given** a name or message with `<` and `>` in it
  **When** it is saved
  **Then** it is stored as plain text and is never turned into HTML anywhere.
- **Given** the visitor's JavaScript is switched off or fails to load
  **When** the contact page is shown
  **Then** a plain `mailto:` link is shown so the visitor can still reach the owner.
- **Given** the message is being sent
  **When** the visitor looks at the form
  **Then** the button is disabled and says "Sending", and the result is announced to screen readers.

## AI prompt

Give your AI tool these files first: README.md, docs/user-stories.md, docs/build-6.md, docs/architecture.md and everything in src/ and public/.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are building Build 6 of the Developer Portfolio capstone, in plain
JavaScript, HTML and CSS (ES modules, Node 22.13 or newer, no outside
packages). Read README.md, docs/user-stories.md, docs/build-6.md,
docs/architecture.md and everything in src/ and public/ before you write
anything. Follow the layer rules in the architecture doc. Do not change what
already works.

1. src/http/router.js: a tiny router (method plus path). Extend the dev server
   in src/http/devServer.js so it handles /api routes first and static files
   second. Every error has the shape {"error":{"code","message"}} and a stack
   trace must never reach the client. Unknown /api paths return a JSON 404. A
   body that is not valid JSON returns 400. A body larger than 10 KB returns
   413 (stop reading as soon as the limit is passed).

2. src/domain/contactMessage.js: validateContactMessage(input) returns a clean
   object { name, email, message } or throws a DomainError with the code
   VALIDATION and a "fields" object listing each wrong field and why.
   name 1 to 80 characters, a simple but sensible email check, message 10 to
   2000 characters. Trim the strings. Do not change or escape the text: it is
   stored as plain text.

3. src/lib/rateLimit.js: createRateLimiter({ limit, windowMs, now }) with a
   sliding window per key, and a clock you can pass in so tests control time.
   It returns { allowed, retryAfterSeconds }. Old entries must be removed so
   memory does not grow forever.

4. src/services/contactService.js: sendMessage({ input, ip, now }). Order:
   rate limit, then the honeypot, then validation, then save. The honeypot is
   an input called "website" that real people never see; if it is not empty,
   return a success-looking result and save nothing. The service receives its
   storage as an argument.

5. src/repositories/messageStore.js: appendMessage(message) writes one JSON
   object per line to data/messages.jsonl (create the folder if needed) with a
   new id and a createdAt time. Add data/ to .gitignore.

6. POST /api/contact. Success returns 201 with {"ok":true}. RATE_LIMITED
   returns 429 with a Retry-After header. Take the client address from the
   socket. Only read X-Forwarded-For when the environment variable
   TRUST_PROXY is "1".

7. Frontend: src/render/pages/contact.js builds the page. The form has
   labelled fields, a visually hidden honeypot field with tabindex="-1" and
   autocomplete="off", and a <noscript> block with a mailto: link built from
   site.json. public/js/contactForm.js is an ES module: it validates on the
   client with the same rules, sends with fetch, disables the button while
   sending, shows errors next to the right field with aria-describedby and
   aria-invalid, keeps what the visitor typed, and announces the result in an
   aria-live region. Move focus to the first wrong field.

8. Tests with node:test: every criterion for V06 in docs/build-6.md, a real
   server on a free port, the rate limiter with a fake clock (including the
   exact moment a window ends), the honeypot, the body size limit, and a
   message that contains <script> being stored as plain text.

Rules: never log or return another visitor's message; the client checks are
only a convenience and the server checks everything again; no secrets in the
code. When you are done, list every file you changed and any rule from this
prompt that you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 5](build-5.md) · [Build 7](build-7.md)
