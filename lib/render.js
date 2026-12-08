/* Shared HTML pieces for every page. Ported from the Workbench draft (draft/draft.js), but rendered at build time:
   the live site is plain HTML, and the only browser script is for small extras (dark mode, the feed filter). */

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

/* "/assets/site.css?v=<hash of the file>": a changed file gets a new address, so browsers fetch it at once
   instead of using a cached copy that no longer matches the page. */
export const asset = (path) => {
  try { return `${path}?v=${createHash("sha256").update(readFileSync(new URL(".." + path, import.meta.url))).digest("hex").slice(0, 10)}`; }
  catch { return path; }
};

export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* A placeholder ("#", "", or a DOI full of x's) becomes plain text instead of a dead link. */
export const isPh = (href) => !href || href === "#" || /x{3,}/i.test(href);
/* Only web, mail and on-site links are written as links; anything else (e.g. "javascript:") is shown as plain text. */
const safeHref = (href) => /^(https?:|mailto:|\/|#)/i.test(String(href).trim());
export const link = (label, href, cls = "") => isPh(href) || !safeHref(href)
  ? `<span class="dead${cls ? " " + cls : ""}" title="Link not added yet">${esc(label)}</span>`
  : `<a${cls ? ` class="${cls}"` : ""} href="${esc(href)}"${/^https?:/.test(href) ? ' rel="noopener"' : ""}>${esc(label)}</a>`;
/* A DOI becomes a doi.org link; a full URL (e.g. a thesis handle) is used as-is. */
export const doiHref = (doi) => (isPh(doi) ? "" : /^https?:\/\//.test(doi) ? doi : `https://doi.org/${doi}`);

const ICON = {
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  pubs: "M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7",
  writing: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  career: "M4 8h16v12H4zM9 8V5h6v3M4 13h16"
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;

/* The menu: exactly these five, minus any whose content is empty. */
export const NAV = [
  { id: "profile", label: "Profile", url: "/profile/" },
  { id: "career", label: "Career", url: "/career/" },
  { id: "code", label: "Code", url: "/code/" },
  { id: "pubs", label: "Publications", url: "/publications/" },
  { id: "writing", label: "Preprints/Blogs", url: "/writing/" }
];
export const urlOf = (id) => NAV.find((n) => n.id === id).url;

/* ---------- derived content ---------- */
export function ctx(data) {
  const S = data.site;
  const posts = (data.collections?.post || []).filter((p) => !p.data.draft).map((p) => ({
    kind: "post", id: p.fileSlug, url: p.url, title: p.data.title, excerpt: p.data.excerpt || "",
    date: p.date ? p.date.toISOString().slice(0, 10) : ""
  }));
  const feed = [...data.preprints, ...posts].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const pubs = data.publications;
  /* Home page "Latest": preprints, posts and peer-reviewed papers together, newest first. A paper's date is the
     CSV's `date` column, else its month from Crossref (data/pubdates.json), else just its year. */
  const pubDates = data.pubdates || {};
  const latest = [...feed, ...pubs.map((p) => ({
    kind: "publication", id: p.id, title: p.title, venue: p.venue, authors: p.authors,
    date: p.date || pubDates[String(p.doi).toLowerCase()] || String(p.year)
  }))].sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
  const featured = S.projects.find((p) => p.featured) || S.projects[0];
  const has = {
    profile: true,
    code: S.projects.length > 0,
    pubs: pubs.length > 0,
    writing: feed.length > 0,
    career: S.career.length > 0
  };
  return {
    S, feed, latest, pubs, featured, has,
    others: S.projects.filter((p) => p !== featured),
    paper: (id) => id && pubs.find((p) => p.id === id),
    preprint: (id) => id && data.preprints.find((p) => p.id === id)
  };
}

/* Short form: first author, then you if you are not first ("Lawlor KT … Wilson SB et al."), then "et al." if anyone follows. */
export const shortAuthorsHTML = (list, me) => {
  const i = list.findIndex((a) => me.includes(a));
  const b = (a) => (me.includes(a) ? `<strong>${esc(a)}</strong>` : esc(a));
  if (i <= 0) return b(list[0] || "") + (list.length > 1 ? " et al." : "");
  const sep = i === 1 ? ", " : " … ";
  return `${b(list[0])}${sep}${b(list[i])}${i < list.length - 1 ? " et al." : ""}`;
};

export const authorsHTML = (list, me) =>
  list.map((a) => (me.includes(a) ? `<strong>${esc(a)}</strong>` : esc(a))).join(", ");

/* ---------- GitHub activity heatmap (data/activity.json, refreshed daily) ---------- */
export function heatmap(activity, today) {
  let all = activity.days || [];
  const empty = all.length === 0;
  if (empty) {
    all = [];
    const end = new Date(today); end.setUTCHours(12, 0, 0, 0);
    for (let i = 370; i >= 0; i--) { const d = new Date(end); d.setUTCDate(end.getUTCDate() - i); all.push([d.toISOString().slice(0, 10), 0]); }
  }
  /* Start on a Sunday so each column is one week, ending with the latest day. */
  let start = Math.max(0, all.length - 365);
  while (start > 0 && new Date(all[start][0] + "T12:00Z").getUTCDay() !== 0) start--;
  const days = all.slice(start);
  const counts = days.map((d) => d[1]).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => (counts.length ? counts[Math.min(counts.length - 1, Math.floor(p * counts.length))] : 1);
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const level = (c) => (c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4);
  const step = 14, cell = 11, left = 30, top = 18;
  const weeks = Math.ceil(days.length / 7);
  const W = left + weeks * step, H = top + 7 * step;
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let rects = "", lastMonth = -1;
  const labels = [];
  days.forEach(([date, c], i) => {
    const w = Math.floor(i / 7), dow = i % 7, m = +date.slice(5, 7) - 1;
    if (dow === 0 && m !== lastMonth) { labels.push([w, MON[m]]); lastMonth = m; }
    rects += `<rect class="l${level(c)}" x="${left + w * step}" y="${top + dow * step}" width="${cell}" height="${cell}" rx="2.5"><title>${c} contribution${c === 1 ? "" : "s"} on ${date}</title></rect>`;
  });
  /* Drop a month label that would collide with the next one (the partial month at the start). */
  const months = labels.filter((l, i) => !labels[i + 1] || labels[i + 1][0] - l[0] >= 3).filter((l) => l[0] < weeks - 2)
    .map(([w, t]) => `<text x="${left + w * step}" y="11">${t}</text>`).join("");
  const dayLabels = [[1, "Mon"], [3, "Wed"], [5, "Fri"]].map(([r, t]) => `<text x="0" y="${top + r * step + 9}">${t}</text>`).join("");
  const total = days.slice(-365).reduce((s, d) => s + d[1], 0);
  const legend = [0, 1, 2, 3, 4].map((l) => `<svg viewBox="0 0 11 11" class="hm-key"><rect class="l${l}" width="11" height="11" rx="2.5"/></svg>`).join("");
  const label = empty ? "Activity appears after the first daily update." : `${total.toLocaleString("en")} public contributions in the past year`;
  return `<div class="hm">
      <div class="hm-scroll"><svg class="hm-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${months}${dayLabels}${rects}</svg></div>
      <div class="hm-foot"><span>${esc(label)}</span><span class="hm-legend" aria-hidden="true">Less ${legend} More</span></div>
      <p class="hm-note">This does not include private work-related contributions.</p>
    </div>`;
}

/* ---------- small pieces ---------- */
export const tag = (kind) => `<span class="tag tag-${esc(kind)}">${kind === "preprint" ? "Preprint" : kind === "post" ? "Post" : kind === "publication" ? "Publication" : esc(kind)}</span>`;
export const feedHref = (f) => (f.kind === "post" ? f.url : f.kind === "publication" ? `/publications/#pub-${f.id}` : `/writing/#${f.id}`);
/* For ordering: a year-only date sorts as the start of that year, a month-only date as the start of that month. */
const sortKey = (e) => (String(e.date) + "-01-01").slice(0, 10);
export const projLinks = (p) => `<span class="links">${link("Repo", p.repo)}${p.live ? link("Live page", p.live) : ""}</span>`;
export const meta = (p) => `<span class="meta">${p.lang ? `<span>${esc(p.lang)}</span>` : ""}${p.state ? `<span>${esc(p.state)}</span>` : ""}</span>`;
export const tileHead = (title, url, more) => `<div class="tile-head"><h2 class="eyebrow">${esc(title)}</h2>${url ? `<a class="more" href="${url}">${esc(more)} →</a>` : ""}</div>`;
export const contactLinks = (S) => S.links.map((l) => (l.href === "" ? `<span class="plain-contact">${esc(l.handle)}</span>` : link(l.label, l.href))).join("");

/* Top-right numbers. Papers and preprints are counted from your own lists, so they always match the pages.
   Citations and h-index come from data/metrics.json (fetched from OpenAlex on every build, at least daily). Patents are typed by hand. */
export function metrics(data, c) {
  const M = data.metrics || {};
  const sch = c.S.scholar || {};
  const oaHref = sch.openalex ? `https://openalex.org/authors/${sch.openalex}` : sch.orcid ? `https://openalex.org/authors/orcid:${sch.orcid}` : "";
  const papers = c.pubs.filter((p) => p.kind !== "Thesis").length;
  const pre = data.preprints.length;
  const dash = '<span class="muted" title="Not fetched yet">—</span>';
  const row = (label, value, note) => `<div><dt>${esc(label)}</dt><dd>${value}${note ? ` <span class="m-note">${note}</span>` : ""}</dd></div>`;
  return `<div class="metrics-wrap"><dl class="metrics" aria-label="At a glance">
      ${papers || pre ? row("Publications", `${c.has.pubs ? `<a href="/publications/">${papers}</a>` : papers}${pre ? ` <span class="m-note">(<a href="/writing/?show=preprint">${pre} preprint${pre === 1 ? "" : "s"}</a>)</span>` : ""}`) : ""}
      ${row("Citations", M.citations != null ? esc(M.citations.toLocaleString("en")) : dash, oaHref ? link("OpenAlex", oaHref) : "")}
      ${row("h-index", M.hIndex != null ? esc(M.hIndex) : dash, oaHref ? link("OpenAlex", oaHref) : "")}
      ${c.S.patents !== "" && c.S.patents != null ? row("Patent applications", esc(c.S.patents)) : ""}
    </dl><p class="m-updated">Citations and h-index from OpenAlex, updated daily${M.updated ? ` · ${esc(new Date(M.updated).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }))}` : " · not fetched yet"}</p></div>`;
}

export const figure = (img) => `<figure class="prof-fig">${img.src
    ? `<img src="${esc(img.src)}" alt="${esc(img.alt || "")}" width="480" height="480">`
    : `<div class="prof-ph" role="img" aria-label="Image placeholder">Science image</div>`}${img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ""}</figure>`;

/* Badge: a circular crop of the science image if there is one, otherwise the initials. */
export const badge = (I) => {
  const b = I.badge || {}; const src = b.src || (I.image || {}).src;
  if (!src) return `<span class="badge">${esc(I.initials)}</span>`;
  const zoom = b.src ? 1 : Math.max(1, Number(b.zoom) || 1);
  const focus = esc(b.focus || "50% 50%");
  return `<span class="badge badge-img"><img src="${esc(src)}" alt="" style="object-position:${focus};transform:scale(${zoom});transform-origin:${focus}"></span>`;
};

export const page = (title, body, lede, cls = "") => `<section class="page${cls ? " " + cls : ""}"><h1 class="page-title">${esc(title)}</h1>${lede ? `<p class="page-lede">${lede}</p>` : ""}${body}</section>`;

/* ---------- the whole document ---------- */
export function shell(data, { title, nav, body, description }) {
  const c = ctx(data);
  const S = c.S, I = S.identity;
  const url = S.url.replace(/\/$/, "") + (data.page?.url || "/");
  const fullTitle = title ? `${title} · ${I.name}` : I.name;
  const desc = description || I.statement;
  const user = S.github.username;
  const repo = user ? `https://github.com/${user}/${user}.github.io` : "";
  const modeBtn = `<button type="button" class="mode-btn" data-mode-toggle aria-label="Switch between light and dark"><span class="on-light">Dark</span><span class="on-dark">Light</span></button>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="${nav === "post" ? "article" : "website"}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">${I.image?.src ? `\n<meta property="og:image" content="${esc(S.url.replace(/\/$/, "") + I.image.src)}">` : ""}
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script>/* Pick light or dark before anything is drawn: ?mode=, then your last choice, then the system setting. */
(function(){var q=new URLSearchParams(location.search).get("mode"),s=null;try{s=localStorage.getItem("mode")}catch(e){}
var m=q==="dark"||q==="light"?q:s||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-mode",m)})();</script>
<link rel="preload" href="/assets/fonts/dm-sans-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("/assets/fonts.css")}">
<link rel="stylesheet" href="${asset("/assets/site.css")}">
<link rel="alternate" type="application/atom+xml" title="Preprints and posts" href="/feed.xml">
<script src="${asset("/assets/site.js")}" defer></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="shell">
  <header class="rail">
    <a class="badge-link${nav === "overview" ? " active" : ""}" href="/" aria-label="${esc(I.name)}: overview"${nav === "overview" ? ' aria-current="page"' : ""}>${badge(I)}<span class="rail-name">${esc(I.name)}</span></a>
    <nav aria-label="Contents"><ul>${NAV.filter((n) => c.has[n.id]).map((n) => {
      const on = n.id === nav || (nav === "post" && n.id === "writing");
      return `<li><a href="${n.url}"${on ? ' class="active" aria-current="page"' : ""}>${icon(n.id)}<span>${esc(n.label)}</span></a></li>`;
    }).join("")}</ul></nav>
    <div class="rail-foot">${modeBtn}</div>
  </header>
  <main id="main">
${body}
    <footer class="foot">Hosted on GitHub Pages · ${link("Source", repo)} · Code MIT, posts ${link("CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/")}</footer>
  </main>
</div>
</body>
</html>
`;
}
