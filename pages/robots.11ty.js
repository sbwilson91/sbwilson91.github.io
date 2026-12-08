export const data = { permalink: "/robots.txt", eleventyExcludeFromCollections: true };
export const render = (data) => `User-agent: *\nAllow: /\nSitemap: ${data.site.url.replace(/\/$/, "")}/sitemap.xml\n`;
