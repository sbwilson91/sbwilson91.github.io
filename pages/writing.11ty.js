import { readdirSync } from "node:fs";
import { esc, link, ctx, shell, page, tag, authorsHTML, doiHref } from "../lib/render.js";

export const data = {
  /* Collections aren't ready when permalinks are worked out, so count the post files directly. */
  permalink: (d) => (d.preprints.length || readdirSync("content/posts").some((f) => f.endsWith(".md")) ? "/writing/" : false)
};

export function render(data) {
  if (!data.page.outputPath) return ""; /* page is off: nothing in the feed */
  const c = ctx(data), me = c.S.identity.authorAs || [c.S.identity.name];
  const kinds = new Set(c.feed.map((f) => f.kind));
  const filters = kinds.size > 1 ? `<div class="filters" role="group" aria-label="Show"><button type="button" data-filter="all" aria-pressed="true">All</button><button type="button" data-filter="preprint" aria-pressed="false">Preprints</button><button type="button" data-filter="post" aria-pressed="false">Posts</button></div>` : "";
  const items = c.feed.map((f) => {
    const p = c.paper(f.publishedAs);
    const href = f.kind === "post" ? f.url : doiHref(f.doi);
    return `<li data-kind="${f.kind}" id="${esc(f.id)}"><div class="feed-side">${tag(f.kind)}<span class="date mono">${esc(f.date)}</span></div><div>
      <h2>${href ? `<a href="${esc(href)}"${f.kind === "post" ? "" : ' rel="noopener"'}>${esc(f.title)}</a>` : esc(f.title)}</h2>
      ${f.authors?.length ? `<p class="cite">${authorsHTML(f.authors, me)}. <em>${esc(f.venue)}</em>.</p>` : ""}
      ${f.excerpt ? `<p class="muted">${esc(f.excerpt)}</p>` : ""}
      ${p ? `<p class="pub-note">Published in <em>${esc(p.venue)}</em>, ${esc(p.year)}. <a href="/publications/#pub-${esc(p.id)}">See the paper</a></p>` : ""}
      ${f.kind === "preprint" ? `<p class="links">${f.doi ? link("DOI", doiHref(f.doi)) : ""}${f.code ? link("Code", f.code) : ""}${f.data ? link("Data", f.data) : ""}</p>` : ""}</div></li>`;
  }).join("");
  const body = page("Preprints/Blogs", `${filters}<ul class="feed">${items}</ul>`,
    "Preprints and blog posts in one feed, newest first. A preprint stays here after the paper comes out.");
  return shell(data, { title: "Preprints/Blogs", nav: "writing", body });
}
