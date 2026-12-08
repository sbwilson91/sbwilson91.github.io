/* Fetch the publication month of each paper in content/publications.csv from Crossref, by DOI, into
   data/pubdates.json, so the home page's Latest list can put papers in month order.
   Runs in the GitHub Action. A paper's date is used only if its year matches the year in the CSV.
   A `date` column in the CSV (YYYY-MM or YYYY-MM-DD) overrides this. Fails soft: on any error the old file is kept. */
import { readFileSync, writeFileSync } from "node:fs";
import { parseCSV } from "../lib/csv.js";

const FILE = "data/pubdates.json";
const rows = parseCSV(readFileSync("content/publications.csv", "utf8")).filter((r) => r.title);
const want = new Map();
for (const r of rows) {
  const doi = (r.doi || "").replace(/^https?:\/\/(dx\.)?doi\.org\//, "").trim().toLowerCase();
  /* Only real DOIs ("10.xxxx/..."): Crossref rejects the whole request if one entry is a handle or other link. */
  if (/^10\.\d{4,}\//.test(doi) && /^\d{4}$/.test(String(r.year).trim())) want.set(doi, String(r.year).trim());
}
if (!want.size) { console.log("fetch-pubdates: no DOIs, skipping"); process.exit(0); }

const fmt = (p) => p && p[0] ? [String(p[0]), p[1] && String(p[1]).padStart(2, "0"), p[2] && String(p[2]).padStart(2, "0")].filter(Boolean).join("-") : "";
try {
  const out = {};
  const dois = [...want.keys()];
  for (let i = 0; i < dois.length; i += 50) {
    const batch = dois.slice(i, i + 50);
    const url = new URL("https://api.crossref.org/works");
    url.searchParams.set("filter", batch.map((d) => `doi:${d}`).join(","));
    url.searchParams.set("rows", String(batch.length));
    url.searchParams.set("select", "DOI,published-online,published-print,issued");
    const res = await fetch(url, { headers: { "User-Agent": "personal-site-build" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = (await res.json())?.message?.items || [];
    for (const it of items) {
      const doi = String(it.DOI).toLowerCase(), year = want.get(doi);
      if (!year) continue;
      /* Online first, then print, then "issued"; the first one in the CSV's year that has a month wins. */
      const d = ["published-online", "published-print", "issued"].map((k) => fmt(it[k]?.["date-parts"]?.[0]))
        .find((s) => s.startsWith(year + "-"));
      if (d) out[doi] = d;
    }
  }
  writeFileSync(FILE, JSON.stringify({ updated: new Date().toISOString(), dates: out }, null, 2) + "\n");
  console.log(`fetch-pubdates: ${Object.keys(out).length} of ${want.size} dates`);
} catch (e) {
  console.warn("fetch-pubdates: failed, keeping the old file:", e.message);
}
