import { esc, link, shell, page, figure, urlOf } from "../lib/render.js";

export const data = { permalink: "/profile/" };

const isTalk = (k) => /^(talk|panel)$/i.test(k || "");

/* Positions as a small vertical timeline, newest first; the current one gets a filled marker. */
function positions(S) {
  if (!S.career.length) return "";
  return `<section class="pf-block" aria-labelledby="pf-pos">
    <div class="pf-head"><h2 class="pf-h" id="pf-pos">Positions</h2><a class="more" href="${urlOf("career")}">Career chart →</a></div>
    <ol class="pf-tl">${S.career.map((j) => `<li${j.to === "now" ? ' class="now"' : ""}>
      <span class="pf-when mono">${esc(j.from)}–${j.to === "now" ? "now" : esc(String(j.to).slice(-2))}</span>
      <div><h3>${esc(j.title)}</h3><p>${esc([j.org, j.place].filter(Boolean).join(", "))}</p></div></li>`).join("")}</ol>
  </section>`;
}

/* Highlights grouped by year, each with a small marker: coral for talks and panels, teal for awards and the rest. */
function highlights(S) {
  const H = S.highlights || [];
  if (!H.length) return "";
  const years = [...new Set(H.map((h) => String(h.year)))];
  return `<section class="pf-block" aria-labelledby="pf-hl">
    <div class="pf-head"><h2 class="pf-h" id="pf-hl">Talks and awards</h2>
      <span class="pf-legend"><span><i class="pf-mk talk"></i>Talk or panel</span><span><i class="pf-mk award"></i>Award</span></span></div>
    <dl class="pf-hl">${years.map((y) => `<div><dt class="mono">${esc(y)}</dt><dd><ul>${H.filter((h) => String(h.year) === y).map((h) => `<li>
      <i class="pf-mk ${isTalk(h.kind) ? "talk" : "award"}" title="${esc(h.kind)}"></i>
      <span><span class="pf-hl-t">${h.href ? link(h.title, h.href) : esc(h.title)}</span>${h.text ? `<span class="pf-hl-x">${esc(h.text)}</span>` : ""}</span></li>`).join("")}</ul></dd></div>`).join("")}</dl>
  </section>`;
}

export function render(data) {
  const S = data.site, I = S.identity;
  const body = page("Profile", `<div class="profile">
        <aside class="pf-side">
          ${figure(I.image || {})}
          ${I.facts?.length ? `<dl class="pf-facts">${I.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
          ${S.links.length ? `<div class="pf-links"><h2 class="pf-h">Elsewhere</h2>
          <dl>${S.links.map((l) => `<div><dt>${esc(l.label)}</dt><dd>${l.href === "" ? esc(l.handle) : link(l.handle, l.href)}</dd></div>`).join("")}</dl></div>` : ""}
        </aside>
        <div class="pf-main">
          <p class="statement">${esc(I.statement)}</p><p class="bio">${esc(I.bio)}</p>
          <div class="pf-cv">${positions(S)}${highlights(S)}</div>
        </div>
      </div>`);
  return shell(data, { title: "Profile", nav: "profile", body, description: I.bio });
}
