import { esc, link, ctx, shell, page, authorsHTML, doiHref } from "../lib/render.js";

export const data = { permalink: (d) => (d.publications.length ? "/publications/" : false) };

export function render(data) {
  if (!data.publications.length) return "";
  const c = ctx(data), me = c.S.identity.authorAs || [c.S.identity.name];
  const ext = (label) => c.S.links.find((l) => l.label === label);
  const years = [...new Set(c.pubs.map((p) => p.year))];
  const list = years.map((y) => `<div class="year"><h2>${esc(y)}</h2><ul>${c.pubs.filter((p) => p.year === y).map((p) => {
    const pre = c.preprint(p.preprint);
    const doi = doiHref(p.doi);
    return `<li id="pub-${esc(p.id)}"><span class="pub-title">${doi ? `<a class="plain-link" href="${esc(doi)}" rel="noopener">${esc(p.title)}</a>` : esc(p.title)}${p.kind ? ` <span class="tag">${esc(p.kind)}</span>` : ""}</span>
      <span class="cite">${authorsHTML(p.authors, me)}. <em>${esc(p.venue)}</em>.</span>
      ${p.plain ? `<span class="plain">${esc(p.plain)}</span>` : ""}
      <span class="links">${p.doi ? link(/^https?:/.test(p.doi) ? "Link" : "DOI", doi) : ""}${p.pdf ? link("PDF", p.pdf) : ""}${p.code ? link("Code", p.code) : ""}${p.data ? link("Data", p.data) : ""}${pre ? `<a href="/writing/#${esc(pre.id)}">Preprint</a>` : ""}</span></li>`;
  }).join("")}</ul></div>`).join("");
  const scholar = ext("Google Scholar"), orcid = ext("ORCID");
  const also = [scholar && link("Google Scholar", scholar.href), orcid && link("ORCID", orcid.href)].filter(Boolean);
  const lede = `Peer-reviewed work.${data.preprints.length ? ` Preprints are under <a href="/writing/?show=preprint">Preprints/Blogs</a>.` : ""}${also.length ? ` Also on ${also.join(" and ")}.` : ""}`;
  return shell(data, { title: "Publications", nav: "pubs", body: page("Publications", list, lede) });
}
