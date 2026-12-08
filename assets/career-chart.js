/* Draws the career staircase on the Profile page from the JSON in #cc-data (built by lib/career-chart.js). Redraws on resize. */
(function () {
const dataEl = document.getElementById("cc-data"), svg = document.querySelector(".cc-fig svg"), tip = document.querySelector(".cc-tip");
if (!dataEl || !svg) return;
const D = JSON.parse(dataEl.textContent), X0 = D.x0, X1 = D.x1;
const ROLE = { lead: "First or co-first author", senior: "Last author", contrib: "Co-author" };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tips = [], tipOf = (h) => (tips.push(h), tips.length - 1);
const pubTip = (p) => tipOf(`<b>${esc(p.title)}</b>${esc(p.venue)}, ${p.year}${p.kind ? " · " + esc(p.kind) : ""}<br><span>${ROLE[p.role]} · ${p.idx} of ${p.n} authors</span>`);
const preTip = (q) => tipOf(`<b>${esc(q.title)}</b>Preprint, ${esc(q.venue)}, ${esc(q.date)}<br><span>${q.pub ? "Published as a journal paper later" : "Not yet published in a journal"}</span>`);
const hlTip = (h) => tipOf(`<b>${esc(h.title)}</b>${esc(h.kind)}, ${h.year}`);
const order = { lead: 0, senior: 1, contrib: 2 };
const byYear = new Map();
for (const p of D.pubs) { if (!byYear.has(p.year)) byYear.set(p.year, []); byYear.get(p.year).push(p); }
for (const a of byYear.values()) a.sort((a, b) => order[a.role] - order[b.role] || a.pos - b.pos);
const openPre = D.pre.filter((q) => !q.pub);
const f1 = (v) => v.toFixed(1);
const link = (href, inner) => (href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${inner}</a>` : inner);
const dot = (p, cx, cy, r, k) => link(p.doi, `<circle class="dot c-${p.role}" data-k="${k}" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(p.role === "contrib" ? r : r - 1.1)}"/>`);
const pdot = (q, cx, cy, r, k) => { const h = r * 0.85; return link(q.doi, `<rect class="hollow${q.pub ? "" : " open"}" data-k="${k}" x="${f1(cx - h)}" y="${f1(cy - h)}" width="${f1(2 * h)}" height="${f1(2 * h)}" rx="2"/>`); };
const isTalk = (h) => /^(Talk|Panel)$/i.test(h.kind);
const dia = (cx, cy, s, k, h) => `<rect class="dia ${isTalk(h) ? "talk" : "award"}" data-k="${k}" x="${f1(cx - s)}" y="${f1(cy - s)}" width="${2 * s}" height="${2 * s}" transform="rotate(45 ${f1(cx)} ${f1(cy)})"/>`;
const hlByYear = new Map();
for (const h of D.hl.filter((h) => h.year >= X0)) { if (!hlByYear.has(h.year)) hlByYear.set(h.year, []); hlByYear.get(h.year).push(h); }

const C = [...D.career].sort((a, b) => a.from - b.from), NR = C.length;
const endOf = (c) => Math.min(Number.isInteger(c.to) ? c.to + 1 : c.to, X1);
const rowOf = (t) => { const yr = Math.floor(t), i = C.findIndex((c) => c.from <= yr && yr <= Math.floor(c.to)); return i < 0 ? NR - 1 : i; };
const rowPubs = C.map(() => []); for (const p of D.pubs) rowPubs[rowOf(p.year)].push(p);
const stitle = (c) => c.title.replace("Postdoctoral ", "").replace("Research Assistant", "Research Asst.");
const rowLabel = (i, narrow) => {
  const c = C[i], ps = rowPubs[i], lead = ps.filter((p) => p.role !== "contrib").length;
  const cnt = ps.length ? ` · ${ps.length} paper${ps.length > 1 ? "s" : ""}${lead ? `, ${lead} first or last author` : ""}` : "";
  return narrow ? [`${stitle(c)}${ps.length ? " · " + ps.length : ""}`, stitle(c)]
    : [`${c.title}, ${c.org}${c.place ? " " + c.place : ""}${cnt}`, `${c.title}${cnt}`, c.title, stitle(c)];
};
const arc = (px, py, tx, ty, lift) => { const mx = (px + tx) / 2, my = Math.min(py, ty) - lift; return `<path class="lag" d="M${f1(px)},${f1(py)}Q${f1(mx)},${f1(my)} ${f1(tx)},${f1(ty)}"/>`; };
const placeLabel = (opts, a, b, W, mr) => { const L = opts.find((t) => a + t.length * 6.6 < W - mr) || opts[opts.length - 1]; const end = a + L.length * 6.6 > W - mr; return [L, end ? b : a, end ? "end" : "start"]; };
const busy = new Set([...D.pubs.map((p) => p.year), ...D.pre.map((q) => Math.floor(q.t))]);

function draw() {
  tips.length = 0;
  const W = svg.clientWidth, narrow = W < 520, m = { l: 8, r: 8, t: 10, b: 24 }, pw = W - m.l - m.r;
  const wt = [], edge = [0];
  for (let t = X0; t < X1; t++) { wt.push(busy.has(t) ? 1 : 0.45); edge.push(edge[edge.length - 1] + wt[wt.length - 1]); }
  const col = pw / edge[edge.length - 1];
  const x = (t) => { const i = Math.max(0, Math.min(X1 - X0 - 1, Math.floor(t) - X0)); return m.l + (edge[i] + (t - X0 - i) * wt[i]) * col; };
  const r = Math.max(4, Math.min(col * 0.34, 11)), step = 2 * r * 1.08;
  const st = C.map(() => new Map());
  for (const [yr, a] of byYear) st[rowOf(yr)].set(yr, a.map((p) => ({ p })));
  for (const q of openPre) { const ri = rowOf(q.t), yr = Math.floor(q.t); if (!st[ri].has(yr)) st[ri].set(yr, []); st[ri].get(yr).push({ q }); }
  const sMax = st.map((mp) => Math.max(1, ...[...mp.values()].map((a) => a.length)));
  const fig = svg.parentElement;
  /* Fill the window below the chart's top (leaving room for the note): the spare height goes into the gaps between steps. */
  const base = m.t + m.b + sMax.reduce((a, v) => a + v * step, 0) + r * 2;
  const room = innerHeight - (fig.getBoundingClientRect().top + scrollY) - 80;
  const G = narrow ? 56 : Math.max(56, Math.min(150, (room - base) / NR));
  const H = base + NR * G; if (Math.abs(fig.clientHeight - H) > 1) fig.style.height = H + "px";
  const barY = []; let yb = H - m.b;
  for (let i = 0; i < NR; i++) { barY[i] = yb - G + 12; yb -= sMax[i] * step + G; }
  let o = "";
  for (let t = X0; t <= X1; t += narrow ? 2 : 1) o += `<line class="gl" x1="${x(t)}" x2="${x(t)}" y1="${m.t}" y2="${H - m.b}"/>`;
  const pos = {}, marks = [];
  st.forEach((mp, i) => { for (const [yr, a] of mp) a.forEach((it, k) => { const cx = x(yr + 0.5), cy = barY[i] - 7 - r - k * step; if (it.p) pos[it.p.id] = [cx, cy]; marks.push([it, cx, cy]); }); });
  C.forEach((c, i) => {
    const a = x(c.from), b = x(endOf(c)), Y = barY[i];
    o += `<rect class="gbar" x="${a}" y="${Y - 3}" width="${b - a}" height="6" rx="3"/>`;
    const [L, lx, an] = placeLabel(rowLabel(i, narrow), a, b, W, m.r);
    o += `<text class="lbl" x="${lx}" y="${Y + 34}" text-anchor="${an}">${esc(L)}</text>`;
  });
  for (const q of D.pre) if (q.pub && pos[q.pub]) { const px = x(q.t), py = barY[rowOf(q.t)], [tx, ty] = pos[q.pub]; o += arc(px, py, tx, ty, 30) + pdot(q, px, py, r - 1.5, preTip(q)); }
  for (const [it, cx, cy] of marks) o += it.p ? dot(it.p, cx, cy, r - 0.5, pubTip(it.p)) : pdot(it.q, cx, cy, r - 1.5, preTip(it.q));
  for (const [yr, a] of hlByYear) { const ri = rowOf(yr), na = a.length, g = Math.min(10, col / (na + 1)); a.forEach((h, j) => (o += dia(x(yr + 0.5) + (j - (na - 1) / 2) * g, barY[ri] + 14, narrow ? 3 : 4, hlTip(h), h))); }
  for (let t = X0; t < X1; t++) if (!(narrow && t % 2)) o += `<text x="${x(t + 0.5)}" y="${H - 6}" text-anchor="middle">${narrow ? "’" + String(t).slice(2) : t}</text>`;
  svg.innerHTML = o;
}

function show(e) {
  const el = e.target.closest("[data-k]");
  if (!el) { tip.classList.remove("show"); return; }
  tip.innerHTML = tips[+el.dataset.k]; tip.classList.add("show");
  const tw = tip.offsetWidth, th = tip.offsetHeight; let lx = e.clientX + 14, ly = e.clientY + 14;
  if (lx + tw > innerWidth - 8) lx = e.clientX - tw - 14;
  if (ly + th > innerHeight - 8) ly = e.clientY - th - 14;
  tip.style.left = Math.max(8, lx) + "px"; tip.style.top = Math.max(8, ly) + "px";
}
new ResizeObserver(draw).observe(svg);
addEventListener("resize", draw);
svg.addEventListener("pointermove", show);
svg.addEventListener("pointerleave", () => tip.classList.remove("show"));
})();
