/* Weekly: look for papers and preprints of yours in OpenAlex (by scholar.orcid in content/site.js) that are not
   yet in content/publications.csv or content/preprints.csv. Writes a Markdown list to the file given as the first
   argument, or leaves it empty when there is nothing new; the workflow turns that into a GitHub issue.
   To stop a work being suggested again, add its DOI (or exact title) to content/ignore-works.txt.
   Node built-ins only. Exits with an error if OpenAlex cannot be read, so the run fails visibly. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import site from "../content/site.js";
import { parseCSV } from "../lib/csv.js";

const out = process.argv[2];
if (!out) { console.error("usage: node scripts/check-papers.mjs <output.md>"); process.exit(2); }
writeFileSync(out, "");
const { orcid = "", openalex = "" } = site.scholar || {};
if (!orcid && !openalex) { console.log("check-papers: no scholar.orcid or scholar.openalex, skipping"); process.exit(0); }

const doiOf = (s) => String(s || "").trim().toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, "");
const titleOf = (s) => String(s || "").toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "");
const known = new Set();
for (const f of ["content/publications.csv", "content/preprints.csv"]) {
  if (!existsSync(f)) continue;
  for (const r of parseCSV(readFileSync(f, "utf8"))) { if (r.doi) known.add(doiOf(r.doi)); if (r.title) known.add(titleOf(r.title)); }
}
if (existsSync("content/ignore-works.txt")) {
  for (const line of readFileSync("content/ignore-works.txt", "utf8").split("\n")) {
    const s = line.replace(/#.*/, "").trim();
    if (s) { known.add(doiOf(s)); known.add(titleOf(s)); }
  }
}

/* Kinds of work worth suggesting; datasets, errata, peer reviews and the like are skipped. */
const KINDS = new Set(["article", "review", "preprint", "letter", "book-chapter", "book", "dissertation", "report"]);
const filter = openalex ? `author.id:${openalex.replace(/^https?:\/\/openalex\.org\//, "")}` : `author.orcid:${orcid.replace(/^https?:\/\/orcid\.org\//, "")}`;
const works = [];
let cursor = "*";
while (cursor) {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", filter);
  url.searchParams.set("per-page", "200");
  url.searchParams.set("cursor", cursor);
  url.searchParams.set("select", "doi,title,publication_date,type,primary_location");
  if (process.env.OPENALEX_API_KEY) url.searchParams.set("api_key", process.env.OPENALEX_API_KEY);
  const res = await fetch(url, { headers: { "User-Agent": "personal-site-build" }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) { console.error(`check-papers: OpenAlex HTTP ${res.status}`); process.exit(1); }
  const j = await res.json();
  works.push(...(j.results || []));
  cursor = j.results?.length ? j.meta?.next_cursor : null;
}

const missing = works
  .filter((w) => w.title && KINDS.has(w.type))
  .filter((w) => !(w.doi && known.has(doiOf(w.doi))) && !known.has(titleOf(w.title)))
  .sort((a, b) => String(b.publication_date).localeCompare(String(a.publication_date)));
console.log(`check-papers: ${works.length} works in OpenAlex, ${missing.length} not on the site`);
if (!missing.length) process.exit(0);

const cell = (s) => String(s || "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const rows = missing.map((w) => {
  const venue = w.primary_location?.source?.display_name || "";
  const title = w.doi ? `[${cell(w.title)}](${w.doi})` : cell(w.title);
  return `| ${w.publication_date || ""} | ${w.type} | ${title} | ${cell(venue)} | ${w.doi ? "`" + doiOf(w.doi) + "`" : ""} |`;
});
writeFileSync(out, `OpenAlex lists ${missing.length} work${missing.length === 1 ? "" : "s"} of yours that ${missing.length === 1 ? "is" : "are"} not on the site yet.

| Date | Type | Title | Venue | DOI |
|---|---|---|---|---|
${rows.join("\n")}

**To add one:** put a row in \`content/publications.csv\` (peer-reviewed) or \`content/preprints.csv\` (preprints).
**To stop one being suggested:** add its DOI (or exact title) to \`content/ignore-works.txt\`, one per line.

This issue is updated each week by the *checks* workflow and closes itself when nothing is missing.
`);
