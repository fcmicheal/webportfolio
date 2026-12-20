# Architecture

## Build pipeline

```mermaid
flowchart LR
  A[Content files] --> B[Loader]
  B --> C[Validator]
  C --> D[Renderer]
  D --> E[Templates]
  E --> F[dist/]
```

**Content files** may store validated project and future note content; they may not contain executable application logic.

**Loader** may read and group content files; it may not mutate or silently repair invalid content.

**Validator** may reject missing, duplicate or malformed values; it may not guess or replace the author's data.

**Renderer** may convert validated content into safe HTML; it may not execute content or bypass escaping.

**Templates** may compose page structure and navigation; they may not read files or perform validation.

**dist/** may contain only generated files ready for the server or a static host; it may not modify source content or contain build-time secrets.

## Site map

```mermaid
flowchart TD
  Home[/Home/] --> Projects[/Projects/]
  Home --> About[/About/]
  Home --> Notes[/Notes/]
  Home --> Contact[/Contact/]
  Projects --> Detail[/Project detail/]
  Detail --> Projects
  Detail --> Contact
  Notes --> NoteDetail[/Note detail/]
  NoteDetail --> Notes
  NoteDetail --> Contact
  About --> Contact
  About --> Projects
  Contact --> Home
  Missing[Unknown URL] --> NotFound[404]
  NotFound --> Home
```

## Content model

```mermaid
erDiagram
  PROJECT {
    string title
    string slug
    string summary
    date date
    list tags
    boolean featured
  }
  NOTE {
    string title
    string slug
    string summary
    date date
    list tags
    boolean draft
  }
  SITE_SETTINGS {
    string name
    string role
    list links
    list skills
    list experience
  }
  CONTACT_MESSAGE {
    string name
    string email
    string message
    datetime receivedAt
  }

  PROJECT ||--o{ TAG : has
  NOTE ||--o{ TAG : has
  SITE_SETTINGS ||--o{ LINK : has
  CONTACT_MESSAGE }o--|| SITE_SETTINGS : addressedTo
```
