export function filterProjects(projects, filters = {}) {
  if (!Array.isArray(projects)) {
    return [];
  }

  const q = typeof filters.q === "string" ? filters.q.trim().toLowerCase() : "";
  const tag = typeof filters.tag === "string" ? filters.tag : "";
  const type = typeof filters.type === "string" ? filters.type : "";

  return projects.filter((project) => {
    if (!project || typeof project !== "object") {
      return false;
    }
    if (tag && !Array.isArray(project.tags) || tag && !project.tags.includes(tag)) {
      return false;
    }
    if (type && project.type !== type) {
      return false;
    }
    if (q) {
      const searchable = [
        project.title,
        project.summary,
        ...(Array.isArray(project.tags) ? project.tags : []),
        ...(Array.isArray(project.stack) ? project.stack : []),
      ].filter((value) => typeof value === "string").join(" ").toLowerCase();
      if (!searchable.includes(q)) {
        return false;
      }
    }
    return true;
  });
}
