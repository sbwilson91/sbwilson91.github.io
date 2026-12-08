/* Career staircase (the Career page): each position is a step, each year's papers stack on it,
   preprints arc to their journal version, talks and awards sit under the step.
   Built from site.career, site.highlights, publications.csv and preprints.csv; drawn in the browser by assets/career-chart.js. */
import { esc, doiHref, asset } from "./render.js";

const strip = (s) => s.replace("*", "").trim();

/* Where "me" sits in an author list: lead (first, sole or starred co-first), senior (last) or contrib. */
function role(authors, me) {
  const i = authors.findIndex((a) => me.has(strip(a)));
  const n = authors.length, star = i >= 0 && authors[i].includes("*");
  const r = n === 1 || i === 0 || star ? "lead" : i === n - 1 ? "senior" : "contrib";
  return { n, pos: n === 1 ? 0 : i / (n - 1), role: r, idx: i + 1 };
}

/* A short name for an organisation: "(reNEW)" in the name, else initials of a long name, else the name. */
const shortOrg = (org = "") => {
  const m = org.match(/\(([^)]+)\)/);
  if (m) return m[1];
  return org.length > 20 ? org.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("") : org;
};

export function careerData(data) {
  const S = data.site, me = new Set((S.identity.authorAs || [S.identity.name]).map(strip));
  const now = new Date().getFullYear();
  const pubs = (data.publications || []).filter((p) => +p.year).map((p) => ({
    id: p.id, year: +p.year, title: p.title, venue: p.venue, kind: p.kind || "",
    doi: doiHref(p.doi), ...role(p.authors, me)
  }));
  const pre = (data.preprints || []).filter((q) => q.date).map((q) => {
    const [y, m = 1, d = 1] = q.date.split("-").map(Number);
    return { id: q.id, t: y + (m - 1 + (d - 1) / 31) / 12, date: q.date, title: q.title, venue: q.venue,
      doi: doiHref(q.doi), pub: q.publishedAs || "", ...role(q.authors, me) };
  });
  const career = (S.career || []).map((c) => ({
    from: +c.from, to: c.to === "now" ? now + 0.95 : +c.to, title: c.title, org: shortOrg(c.org), place: c.place || ""
  }));
  const hl = (S.highlights || []).map((h) => ({ year: +h.year, kind: h.kind, title: h.title }));
  return { pubs, pre, career, hl, x0: Math.min(...career.map((c) => c.from)), x1: now + 1 };
}

export function careerChart(data) {
  if (!(data.site.career || []).length) return "";
  const D = careerData(data);
  const json = JSON.stringify(D).replace(/</g, "\\u003c");
  return `<section class="cc">
  <div class="cc-chart"><div class="cc-fig"><svg role="img" aria-label="Career positions as rising steps, with papers stacked per year, preprints, talks and awards"></svg></div>
  <div class="cc-key" aria-label="Key">
   <span><i class="cc-k-lead"></i>First or last author</span>
   <span><i class="cc-k-contrib"></i>Co-author</span>
   <span><i class="cc-k-sq"></i>Preprint, later published</span>
   <span><i class="cc-k-sq cc-open"></i>Preprint, not yet published</span>
   <span><i class="cc-k-dia cc-talk"></i>Talk or panel</span>
   <span><i class="cc-k-dia cc-award"></i>Award, fellowship or nomination</span>
   <span></span><span></span>
  </div></div>
  <p class="cc-note">Papers sit on the role held in their publication year. Years with no papers or preprints are drawn narrower.</p>
  <script type="application/json" id="cc-data">${json}</script>
  <div class="cc-tip" role="tooltip"></div>
  <script src="${asset("/assets/career-chart.js")}" defer></script>
</section>`;
}
