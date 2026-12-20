# User stories and Definition of done

The backlog for the Developer Portfolio capstone. The acceptance criteria for each story are written in the build where the story is finished.

| ID | Story | Finished in |
|---|---|---|
| V01 | As a visitor, I want to see who the developer is and what they do straight away | [Build 4](build-4.md) |
| V02 | As a visitor, I want to filter and search the projects | [Build 4](build-4.md) |
| V03 | As a visitor, I want to read a project as a short case study | [Build 5](build-5.md) |
| V04 | As a visitor, I want to read about the developer's skills and experience | [Build 4](build-4.md) |
| V05 | As a recruiter, I want to download the résumé | [Build 4](build-4.md) |
| V06 | As a visitor, I want to send the developer a message | [Build 6](build-6.md) |
| V07 | As a visitor, I want a light and a dark theme | [Build 3](build-3.md) |
| V08 | As a visitor, I want the site to work on my phone | [Build 3](build-3.md) |
| V09 | As a visitor, I want to read the technical notes and follow them by RSS | [Build 5](build-5.md) |
| V10 | As the site owner, I want to add a project by adding one Markdown file | [Build 2](build-2.md) |
| V11 | As a visitor sharing or searching for the site, I want good titles, descriptions and previews | [Build 7](build-7.md) |
| V12 | As a visitor using a keyboard or a screen reader, I want to use every part of the site | [Build 7](build-7.md) |
| V13 | As a visitor on a slow connection, I want pages to load quickly | [Build 8](build-8.md) |
| V14 | As a visitor who follows a broken link, I want a helpful page | [Build 7](build-7.md) |
| V15 | As the site owner, I want automated tests on every push | [Build 2](build-2.md) and [Build 9](build-9.md) |
| V16 | As the site owner, I want the site to be safe by default | [Build 9](build-9.md) |
| V17 | As the site owner, I want to know which pages are read, without tracking visitors | [Build 8](build-8.md) |

## Definition of done

A story is done only when all of these are true.

- Every acceptance criterion for the story has an automated test, and `npm test` passes.
- The page works with the keyboard only, and works at 375px, 768px and 1280px wide, in both themes.
- There are no errors in the browser console, and nothing is written to the page with `innerHTML` from content or user input.
- No inline scripts, no inline style attributes, and no secrets in Git.
- The AI log (`docs/ai-log.md`) has an entry for the build that says what was asked, what came back, and what was wrong with it.
- Another person has reviewed the pull request, and it is merged.

[All milestones](milestones.md)
