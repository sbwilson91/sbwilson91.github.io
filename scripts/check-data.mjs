/* After fetching: warn about any data that is getting old, which means its fetch has failed.
   Activity and citations are fetched on every build and at least daily, so anything older than 36 hours means
   two daily fetches in a row have failed. Then it writes stale=true to $GITHUB_OUTPUT, and the workflow's
   "alert" job fails after the site is deployed, so GitHub emails you. The site itself still updates. */
import { readFileSync, appendFileSync } from "node:fs";

const MAX_HOURS = 36;
const read = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return {}; } };
const checks = [
  ["GitHub activity heatmap", read("data/activity.json").generated, "scripts/fetch-activity.mjs (GitHub API)"],
  ["Citations and h-index", read("data/metrics.json").updated, "scripts/fetch-metrics.mjs (OpenAlex)"]
];
let stale = false;
for (const [what, at, source] of checks) {
  const hours = at ? (Date.now() - Date.parse(at)) / 36e5 : Infinity;
  if (hours > MAX_HOURS) {
    stale = true;
    const age = Number.isFinite(hours) ? `last fetched ${Math.round(hours)} hours ago (${at})` : "never fetched";
    console.log(`::warning title=${what} not updating::${what}: ${age}. Check the step log for ${source}.`);
  } else console.log(`check-data: ${what}: fetched ${hours.toFixed(1)} hours ago`);
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `stale=${stale}\n`);
