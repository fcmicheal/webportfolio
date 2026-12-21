export function escapeXml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildSitemap(pages, siteUrl = "") {
  const base = String(siteUrl ?? "").replace(/\/+$/, "");
  const urls = (pages ?? [])
    .filter((page) => !page.draft && !page.noindex)
    .map((page) => {
      const pagePath = page.url || page.path || "/";
      const absolute = /^https?:\/\//i.test(pagePath) ? pagePath : `${base}${String(pagePath).startsWith("/") ? pagePath : `/${pagePath}`}`;
      return `  <url><loc>${escapeXml(absolute)}</loc></url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildRobots(siteUrl) {
  const base = String(siteUrl ?? "").replace(/\/+$/, "");
  return `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;
}

export function personJsonLd(site) {
  const links = Array.isArray(site?.links) ? site.links.map((link) => link.url).filter(Boolean) : [];
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site?.name ?? "",
    url: site?.url ?? "",
    jobTitle: site?.role ?? "",
    description: site?.tagline ?? "",
    sameAs: links,
  };
  return JSON.stringify(person).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
}
