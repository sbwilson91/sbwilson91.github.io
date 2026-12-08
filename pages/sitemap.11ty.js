export const data = { permalink: "/sitemap.xml", eleventyExcludeFromCollections: true };
export function render(data) {
  const base = data.site.url.replace(/\/$/, "");
  const urls = data.collections.all.filter((p) => p.url && p.url.endsWith("/")).map((p) => `<url><loc>${base}${p.url}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
