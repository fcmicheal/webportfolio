import { ContentError } from "../lib/errors.js";

function compareText(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function createProjectIndex(projects) {
  if (!Array.isArray(projects)) {
    throw new ContentError("VALIDATION", "Projects must be an array", "unknown");
  }

  const slugMap = new Map();
  const tagMap = new Map();

  for (const project of projects) {
    if (project === null || typeof project !== "object" || typeof project.slug !== "string") {
      throw new ContentError("VALIDATION", "Each project must have a string slug", "unknown");
    }
    slugMap.set(project.slug, project);

    if (!Array.isArray(project.tags)) {
      throw new ContentError("VALIDATION", `Project ${project.slug} must have tags`, "unknown");
    }
    for (const tag of project.tags) {
      if (!tagMap.has(tag)) {
        tagMap.set(tag, new Set());
      }
      tagMap.get(tag).add(project);
    }
  }

  return {
    getBySlug(slug) {
      if (typeof slug !== "string") {
        throw new ContentError("VALIDATION", "Slug must be a string", "unknown");
      }
      if (!slugMap.has(slug)) {
        throw new ContentError("NOT_FOUND", `No project found for slug "${slug}"`, "unknown");
      }
      return slugMap.get(slug);
    },

    getByTag(tag) {
      if (typeof tag !== "string") {
        throw new ContentError("VALIDATION", "Tag must be a string", "unknown");
      }
      return new Set(tagMap.get(tag) ?? []);
    },

    listTags() {
      return [...tagMap.entries()]
        .map(([tag, projectsWithTag]) => ({ tag, count: projectsWithTag.size }))
        .sort((a, b) => b.count - a.count || compareText(a.tag, b.tag));
    },

    sortProjects(by) {
      if (!["date", "title", "featured"].includes(by)) {
        throw new ContentError("VALIDATION", `Unknown sort option: ${by}`, "unknown");
      }

      return [...projects].sort((a, b) => {
        let primary = 0;
        if (by === "date") {
          primary = compareText(b.date, a.date);
        } else if (by === "title") {
          primary = compareText(a.title, b.title);
        } else {
          if (a.featured !== b.featured) {
            primary = a.featured ? -1 : 1;
          } else {
            primary = compareText(b.date, a.date);
          }
        }
        return primary || compareText(a.slug, b.slug);
      });
    },
  };
}
