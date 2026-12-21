import { escapeHtml } from "./escape.js";

export function escapeXml(text) {
  return escapeHtml(text).replace(/&#39;/g, "&apos;");
}

export function feedXml(notes, site) {
  const base = String(site?.url ?? "").replace(/\/+$/, "");
  const items = [...(notes ?? [])].sort((a,b) => String(b.date).localeCompare(String(a.date))).map((note) => {
    const url = `${base}/notes/${encodeURIComponent(note.slug)}/`;
    return `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid>${escapeXml(url)}</guid>
      <pubDate>${escapeXml(new Date(`${note.date}T00:00:00Z`).toUTCString())}</pubDate>
      <description>${escapeXml(note.summary)}</description>
    </item>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(site?.name ?? "Developer Portfolio")}</title>
    <link>${escapeXml(base)}</link>
    <description>${escapeXml(site?.tagline ?? "")}</description>
${items}
  </channel>
</rss>
`;
}

export const generateFeed = feedXml;
