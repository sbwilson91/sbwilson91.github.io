import { esc, link, ctx, shell, page, projLinks, meta } from "../lib/render.js";

export const data = { permalink: (d) => (d.site.projects.length ? "/code/" : false) };

export function render(data) {
  if (!data.site.projects.length) return ""; /* page is off: permalink is false */
  const c = ctx(data), f = c.featured, user = c.S.github.username;
  const body = page("Code", `
      <article class="feature big"><p class="eyebrow">Featured</p><h2><span class="mono">${esc(f.name)}</span></h2><p class="feature-text">${esc(f.text)}</p>${f.note ? `<p class="muted">${esc(f.note)}</p>` : ""}<p class="feature-foot">${meta(f)}${projLinks(f)}</p></article>
      ${c.others.length ? `<div class="cards">${c.others.map((p) => `<article class="card"><h3 class="mono">${esc(p.name)}</h3><p>${esc(p.text)}</p><p class="feature-foot">${meta(p)}${projLinks(p)}</p></article>`).join("")}</div>` : ""}
      <p class="link-row all-repos">${link("All repos on GitHub →", user ? `https://github.com/${user}?tab=repositories` : "")}</p>`,
    "A few repositories picked by hand, and the pages they host.");
  return shell(data, { title: "Code", nav: "code", body });
}
