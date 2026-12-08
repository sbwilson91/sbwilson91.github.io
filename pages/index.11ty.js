import { esc, link, ctx, shell, heatmap, metrics, tileHead, tag, feedHref, projLinks, meta, contactLinks, urlOf, shortAuthorsHTML } from "../lib/render.js";

export const data = { permalink: "/" };

/* Square image on the left of the top section: identity.homeImage, else the Profile image, else a placeholder. */
/* Image on the left of the profile tile, with the contact links (email, GitHub, ORCID, ...) underneath. */
const homeImg = (I, links) => {
  const img = I.homeImage?.src ? I.homeImage : I.image?.src ? I.image : null;
  return `<div class="home-img">${img ? `<img src="${esc(img.src)}" alt="${esc(img.alt || "")}">` : `<div class="prof-ph" role="img" aria-label="Image placeholder">Image</div>`}${links ? `<p class="link-row">${links}</p>` : ""}</div>`;
};

export function render(data) {
  const c = ctx(data), me = c.S.identity.authorAs || [c.S.identity.name];
  const I = c.S.identity, f = c.featured;
  const n = [c.has.code, c.latest.length > 0, c.has.pubs].filter(Boolean).length; /* lower tiles shown */
  /* Selected papers: marked rows from publications.csv plus marked preprints (selected=yes in preprints.csv), newest first.
     A preprint links to its entry on the Preprints/Blogs page and is labelled as a preprint. */
  const selected = [
    ...c.pubs.filter((p) => p.selected).map((p) => ({ ...p, href: `/publications/#pub-${p.id}` })),
    ...data.preprints.filter((p) => p.selected).map((p) => ({ ...p, year: String(p.date).slice(0, 4), venue: `${p.venue} (preprint)`, href: `/writing/#${p.id}` }))
  ].sort((a, b) => String(b.year).localeCompare(String(a.year))).slice(0, 5);
  /* The HTML order (profile, latest, code with its heatmap, papers) is the order on a phone; CSS places them on wider screens.
     Without a Code section the heatmap gets its own tile at the end. */
  const body = `<div class="grid${n === 3 ? "" : ` partial n${n}`}">
      <section class="tile t-profile" aria-label="About">
        ${homeImg(I, contactLinks({ links: c.S.links.filter((l) => /^(GitHub|ORCID)$/i.test(l.label)) }))}
        <div class="prof-main">
        <h1>${esc(I.name)}</h1>
        <p class="sub">${esc([[I.role, I.org].filter(Boolean).join(", "), I.location].filter(Boolean).join(" · "))}</p>
        <p class="statement">${esc(I.statement)}</p>
        ${I.bio ? `<p class="home-bio">${esc(I.bio)}</p>` : ""}</div>
        ${metrics(data, c)}
      </section>

      ${c.latest.length ? `<section class="tile t-latest" aria-label="Latest">
        ${tileHead("Latest", urlOf("writing"), "All")}
        <ul class="feed-mini">${c.latest.slice(0, 6).map((e) => {
          const p = c.paper(e.publishedAs);
          return `<li>${tag(e.kind)}<span class="date mono">${esc(e.date)}</span><a class="ttl" href="${feedHref(e)}">${esc(e.title)}</a>${e.authors?.length ? `<span class="au small muted">${shortAuthorsHTML(e.authors, me)}${e.venue ? ` · <em>${esc(e.venue)}</em>` : ""}</span>` : ""}${e.excerpt ? `<span class="ex muted">${esc(e.excerpt)}</span>` : ""}${p ? `<span class="small pub-flag">Now published in <em>${esc(p.venue)}</em></span>` : ""}</li>`;
        }).join("")}</ul>
      </section>` : ""}

      ${c.has.code ? `<section class="tile t-code" aria-label="Code">
        ${tileHead("Code", urlOf("code"), "All code")}
        <article class="feature">
          <h3><span class="mono">${esc(f.name)}</span></h3>
          <p class="feature-text">${esc(f.text)}</p>
          ${f.note ? `<p class="muted">${esc(f.note)}</p>` : ""}
          <p class="feature-foot">${meta(f)}${projLinks(f)}</p>
        </article>
        <ul class="rows">${c.others.slice(0, 2).map((p) => `<li><span class="mono name">${esc(p.name)}</span><span class="muted txt">${esc(p.text)}</span>${p.live ? link("Live", p.live) : link("Repo", p.repo)}</li>`).join("")}</ul>
        <div class="code-activity" aria-label="GitHub activity">
          <h3 class="eyebrow">GitHub activity</h3>
          ${heatmap(data.activity, data.build.date)}
        </div>
      </section>` : ""}

      ${selected.length ? `<section class="tile t-pubs" aria-label="Selected papers">
        ${tileHead("Selected papers", urlOf("pubs"), "All")}
        <ul class="pub-cols">${selected.map((p) => `<li><p class="small muted">${shortAuthorsHTML(p.authors, me)} · ${esc(p.venue)}, ${esc(p.year)}</p><h3><a class="plain-link" href="${esc(p.href)}">${esc(p.title)}</a></h3>${p.plain ? `<p class="plain">${esc(p.plain)}</p>` : ""}</li>`).join("")}</ul>
      </section>` : ""}

      ${c.has.code ? "" : `<section class="tile t-activity" aria-label="GitHub activity">
        ${tileHead("GitHub activity")}
        ${heatmap(data.activity, data.build.date)}
      </section>`}
    </div>`;
  return shell(data, { nav: "overview", body });
}
