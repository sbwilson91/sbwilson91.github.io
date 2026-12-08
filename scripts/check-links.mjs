/* Check every link on the built site (_site/). Run after `npm run build`.
   On-site links must point at a page or file that exists, and at an anchor that exists on it.
   Off-site links are fetched: only a definite "not found" (404/410), a DOI that does not resolve, or a host that
   does not exist counts as broken. Many publishers block automated requests (403, 429, timeouts), so those are
   listed as "could not check" rather than broken.
   Writes a Markdown report to the file given as the first argument, or leaves it empty when nothing is broken.
   Node built-ins only. */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname, resolve } from "node:path";

const out = process.argv[2];
if (!out) { console.error("usage: node scripts/check-links.mjs <output.md>"); process.exit(2); }
writeFileSync(out, "");
const ROOT = resolve("_site");
if (!existsSync(ROOT)) { console.error("check-links: no _site/, run npm run build first"); process.exit(2); }

const pages = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") && pages.push(p); } };
walk(ROOT);

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const html = new Map(pages.map((p) => [p, readFileSync(p, "utf8")]));
const idsOf = (p) => new Set([...html.get(p).matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1])));
const pageUrl = (p) => "/" + relative(ROOT, p).replace(/index\.html$/, "");

/* Collect links: href and src attributes, plus srcset/poster, skipping data:, mailto: and javascript:. */
const internal = [], external = new Map();
for (const [p, h] of html) {
  for (const m of h.matchAll(/\s(?:href|src|poster)="([^"]*)"/g)) {
    const url = decode(m[1]).trim();
    if (!url || /^(mailto:|tel:|data:|javascript:)/i.test(url)) continue;
    if (/^https?:\/\//i.test(url)) { if (!external.has(url)) external.set(url, new Set()); external.get(url).add(pageUrl(p)); }
    else if (!url.startsWith("//")) internal.push([p, url]);
  }
}

/* On-site links. */
const broken = [];
const fileFor = (p, url) => {
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  const abs = path === "" ? p : path.startsWith("/") ? join(ROOT, path) : resolve(dirname(p), path);
  for (const c of [abs, join(abs, "index.html"), abs + ".html"]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};
for (const [p, url] of internal) {
  const target = fileFor(p, url);
  const hash = url.includes("#") ? decodeURIComponent(url.split("#")[1]) : "";
  if (!target) broken.push([url, "page or file not found", [pageUrl(p)]]);
  else if (hash && target.endsWith(".html") && !idsOf(target).has(hash)) broken.push([url, `no #${hash} on that page`, [pageUrl(p)]]);
}

/* Off-site links, a few at a time. */
const UA = "Mozilla/5.0 (compatible; personal-site-link-check)";
async function check(url) {
  const doi = /^https?:\/\/(dx\.)?doi\.org\//i.test(url);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      /* A DOI is checked at doi.org itself: a redirect means it resolves, whatever the publisher then does. */
      const res = await fetch(url, { redirect: doi ? "manual" : "follow", headers: { "User-Agent": UA, Accept: "text/html,*/*" }, signal: AbortSignal.timeout(20000) });
      res.body?.cancel().catch(() => {});
      if (doi) return res.status >= 300 && res.status < 400 ? "ok" : res.status === 404 ? "DOI not found" : `unknown:HTTP ${res.status}`;
      if (res.ok) return "ok";
      if (res.status === 404 || res.status === 410) return `HTTP ${res.status}`;
      return `unknown:HTTP ${res.status}`;
    } catch (e) {
      const code = e.cause?.code || "";
      if (code === "ENOTFOUND") return "host not found";
      if (attempt === 1) return `unknown:${code || e.name}`;
    }
  }
}
const unknown = [];
const queue = [...external.keys()];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let url; (url = queue.shift()); ) {
    const r = await check(url);
    if (r === "ok") continue;
    (r.startsWith("unknown:") ? unknown : broken).push([url, r.replace(/^unknown:/, ""), [...external.get(url)]]);
  }
}));

console.log(`check-links: ${pages.length} pages, ${internal.length} on-site and ${external.size} off-site links; ${broken.length} broken, ${unknown.length} could not be checked`);
for (const [u, why] of broken) console.log(`  broken: ${u} (${why})`);
for (const [u, why] of unknown) console.log(`  could not check: ${u} (${why})`);
if (!broken.length) process.exit(0);

const cell = (s) => String(s).replace(/\|/g, "\\|");
const table = (rows) => `| Link | Problem | On page |\n|---|---|---|\n${rows.map(([u, why, on]) => `| ${cell(u)} | ${cell(why)} | ${on.map(cell).join(", ")} |`).join("\n")}`;
writeFileSync(out, `The weekly link check found ${broken.length} broken link${broken.length === 1 ? "" : "s"} on the site.

${table(broken)}
${unknown.length ? `\n<details><summary>${unknown.length} link${unknown.length === 1 ? "" : "s"} could not be checked (the site refused automated requests); these are probably fine</summary>\n\n${table(unknown)}\n</details>\n` : ""}
Fix the link in \`content/\` (or wherever it comes from) and push. This issue is updated each week by the *checks*
workflow and closes itself when nothing is broken.
`);
