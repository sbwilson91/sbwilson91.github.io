/* Atom feed of posts and preprints, for feed readers. */
import { esc, ctx, doiHref } from "../lib/render.js";
export const data = { permalink: "/feed.xml", eleventyExcludeFromCollections: true };
const iso = (d, fallback) => {
  const t = Date.parse(/^\d{4}-\d{2}$/.test(d) ? d + "-01" : d);
  return Number.isNaN(t) ? fallback : new Date(t).toISOString();
};
export function render(data) {
  const c = ctx(data), base = c.S.url.replace(/\/$/, ""), now = data.build.date.toISOString();
  const entries = c.feed.map((f) => {
    const href = f.kind === "post" ? base + f.url : doiHref(f.doi) || `${base}/writing/#${f.id}`;
    return `<entry><title>${esc((f.kind === "preprint" ? "Preprint: " : "") + f.title)}</title><link href="${esc(href)}"/><id>${esc(href)}</id><updated>${iso(f.date, now)}</updated><summary>${esc(f.excerpt)}</summary></entry>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>${esc(c.S.identity.name)}: preprints and posts</title>
<link href="${base}/feed.xml" rel="self"/><link href="${base}/writing/"/>
<id>${base}/</id><updated>${now}</updated><author><name>${esc(c.S.identity.name)}</name></author>
${entries}
</feed>
`;
}
