# Build 1: Content model in the terminal

*Step 1 of 9. You start from an empty folder.*

**You deliver:** project entries written as Markdown files with front matter, a parser you write yourself, strict validation, an index that finds a project by its slug instantly, and sorting by date, title or featured. It runs in the terminal. No website yet.

**You practise:** functions and objects, string parsing, `Map` and `Set`, validation, errors with codes, Big O, Git.

**Done when**
- `npm run demo` loads the sample projects, prints them sorted three ways, lists the tags with counts, finds one project by slug, and shows a broken file being rejected with a clear error that names the file.
- `npm run benchmark` shows a `Map` lookup far faster than `Array.find`, and you can explain why in Big O terms.
- Your first pull request is merged.

## User stories in this build

No stories are finished in this build. It builds the content rules that V10, V02 and V03 will rely on. The backlog and the criteria are written in [user-stories.md](user-stories.md) and in Build 2.

## AI prompt

Give your AI tool these files first: README.md and docs/build-1.md.

Then paste the prompt below. When it answers, do not trust it yet: read the code, run the checks in "Done when", and write what was wrong in `docs/ai-log.md`.

```text
We are starting the Developer Portfolio capstone in plain JavaScript (ES
modules, Node 22.13 or newer, no outside packages). In this build it runs in
the terminal only: no website, no server. Read README.md and docs/build-1.md
before you write anything.

Create these files, and set "type": "module" in package.json.

1. src/lib/errors.js: a ContentError class that extends Error and carries a
   machine-readable code (PARSE, VALIDATION, DUPLICATE_SLUG, NOT_FOUND) and a
   "file" field with the name of the file that caused it.

2. src/lib/frontMatter.js: parseFrontMatter(text, filename) returns
   { data, body }. A file starts with a line of ---, then key: value lines,
   then a closing ---, then the Markdown body. Write the parser yourself.
   Support: plain or quoted strings, whole numbers, true and false, inline
   lists such as [node, sql, css], and dates kept as ISO strings. A missing or
   unclosed block is a PARSE error that names the file and the line.

3. src/content/projectSchema.js: validateProject(data, filename) returns a
   clean project object or throws VALIDATION.
   - Required: title (1 to 80 characters), slug (lowercase letters, digits and
     hyphens), summary (1 to 200 characters), date (a real calendar date as
     YYYY-MM-DD, so 2026-02-31 is rejected), tags (1 to 8 lowercase strings).
   - Optional: featured (boolean, default false), role, stack (list), liveUrl
     and repoUrl (must start with https://), cover, coverAlt (required
     whenever cover is set).
   - A key that is not in the schema is a VALIDATION error that names the key.
     This catches typos.

4. src/content/loadProjects.js: reads every .md file in content/projects with
   node:fs/promises, parses and validates each one, and returns a frozen array.
   Two files with the same slug throw DUPLICATE_SLUG and name both files.

5. src/content/projectIndex.js: createProjectIndex(projects) returns
   - getBySlug(slug): O(1), built on a Map; an unknown slug throws NOT_FOUND
   - getByTag(tag): built on a Map of Sets
   - listTags(): tags with their counts, most used first, then A to Z
   - sortProjects(by) where by is 'date' (newest first), 'title' (A to Z) or
     'featured' (featured first, then newest). Ties are broken by slug. It
     returns a NEW array and never changes the original.

6. content/projects/: three valid sample projects (made-up but realistic). Also
   create content/_invalid/ with three broken files: one with no closing ---,
   one with a bad date, one with a misspelled key.

7. scripts/demo.js: loads the valid projects, prints them sorted three ways,
   prints the tags with counts, finds one project by slug, then tries each file
   in content/_invalid/ and prints the error code and file name for each.

8. scripts/benchmark-lookup.js: generates 10,000 fake projects and compares
   Map.get with Array.find over many lookups. Print both timings. Add "demo"
   and "benchmark" scripts to package.json.

Rules: validate every input and throw a ContentError with a code; no function
may change the data it is given; no Math.random in the code that is not part of
the benchmark. When you are done, list every file you created and any rule
from this prompt that you were unsure about.
```

## Definition of done

The Definition of done in [user-stories.md](user-stories.md) applies to every story in this build.

[All milestones](milestones.md) · [Build 2](build-2.md)
