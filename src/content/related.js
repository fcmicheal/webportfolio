export function relatedProjects(project, all, limit = 3) {
  if (!project || !Array.isArray(all)) {
    return [];
  }
  const tags = new Set(project.tags ?? []);
  if (tags.size === 0) {
    return [];
  }
  return all
    .filter((candidate) => candidate !== project && candidate.slug !== project.slug)
    .map((candidate) => {
      const candidateTags = new Set(candidate.tags ?? []);
      let shared = 0;
      for (const tag of tags) {
        if (candidateTags.has(tag)) shared += 1;
      }
      return { project: candidate, shared };
    })
    .filter((item) => item.shared > 0)
    .sort((a, b) =>
      b.shared - a.shared ||
      String(b.project.date).localeCompare(String(a.project.date)) ||
      String(a.project.slug).localeCompare(String(b.project.slug)))
    .slice(0, Math.max(0, limit))
    .map((item) => item.project);
}
