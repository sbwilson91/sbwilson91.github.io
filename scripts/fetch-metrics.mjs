/* Fetch citation count and h-index from OpenAlex into data/metrics.json. The Action runs it on every build
   (at least daily) with --force; run by hand without it, it skips if the file is under 7 days old.
   Looks you up by scholar.orcid (or scholar.openalex) in content/site.js.
   Runs at most once every 7 days unless called with --force or FORCE=1.
   OPENALEX_API_KEY is optional. Fails soft: on any error the old file is kept. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import site from "../content/site.js";

const FILE = "data/metrics.json";
const force = process.argv.includes("--force") || !!process.env.FORCE;
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const { orcid = "", openalex = "" } = site.scholar || {};

if (!orcid && !openalex) { console.log("fetch-metrics: no scholar.orcid or scholar.openalex, skipping"); process.exit(0); }
if (!force && old.updated && Date.now() - Date.parse(old.updated) < 7 * 864e5) {
  console.log(`fetch-metrics: last updated ${old.updated}, less than 7 days ago, skipping`); process.exit(0);
}

const id = openalex ? openalex.replace(/^https?:\/\/openalex\.org\//, "") : `orcid:${orcid.replace(/^https?:\/\/orcid\.org\//, "")}`;
const url = new URL(`https://api.openalex.org/authors/${id}`);
if (process.env.OPENALEX_API_KEY) url.searchParams.set("api_key", process.env.OPENALEX_API_KEY);

try {
  const res = await fetch(url, { headers: { "User-Agent": "personal-site-build" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const a = await res.json();
  const out = { updated: new Date().toISOString(), citations: a.cited_by_count ?? null, hIndex: a.summary_stats?.h_index ?? null };
  writeFileSync(FILE, JSON.stringify(out, null, 2) + "\n");
  console.log(`fetch-metrics: citations ${out.citations}, h-index ${out.hIndex}`);
} catch (e) {
  console.warn("fetch-metrics: failed, keeping the old file:", e.message);
  /* Shows as a warning on the workflow run's summary page. */
  if (process.env.GITHUB_ACTIONS) console.log(`::warning title=Citations fetch failed::${e.message} (the site keeps the last good values)`);
}
