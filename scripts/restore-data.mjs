/* Before fetching, copy the last good data from the live site (BASE/data/*.json) into data/, when it is newer
   than the copy in the repo. If a fetch then fails, the build keeps those last good values instead of falling
   back to the old files in the repo. Usage: node scripts/restore-data.mjs https://you.github.io/
   Node built-ins only. Fails soft: anything it cannot fetch or read is left as it is. */
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const base = (process.argv[2] || "").replace(/\/?$/, "/");
if (!/^https?:\/\//.test(base)) { console.log("restore-data: no site address given, skipping"); process.exit(0); }

/* For each file: is it usable, and when was it fetched. */
const FILES = {
  "activity.json": { ok: (j) => Array.isArray(j.days) && j.days.length > 0, at: (j) => j.generated },
  "metrics.json": { ok: (j) => j.citations != null, at: (j) => j.updated },
  "pubdates.json": { ok: (j) => j.dates && typeof j.dates === "object" && !!j.updated, at: (j) => j.updated }
};
const read = (f) => { try { return JSON.parse(readFileSync(f, "utf8")); } catch { return null; } };
const time = (s) => (s && !Number.isNaN(Date.parse(s)) ? Date.parse(s) : 0);

for (const [name, t] of Object.entries(FILES)) {
  const file = `data/${name}`;
  try {
    const res = await fetch(new URL(`data/${name}`, base), { headers: { "User-Agent": "personal-site-build" }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) { console.log(`restore-data: ${name}: live copy not found (HTTP ${res.status})`); continue; }
    const live = await res.json();
    const local = existsSync(file) ? read(file) : null;
    if (!t.ok(live)) { console.log(`restore-data: ${name}: live copy is empty, keeping the repo copy`); continue; }
    if (local && t.ok(local) && time(t.at(local)) >= time(t.at(live))) { console.log(`restore-data: ${name}: repo copy is as new, keeping it`); continue; }
    writeFileSync(file, JSON.stringify(live, null, 2) + "\n");
    console.log(`restore-data: ${name}: using the live copy from ${t.at(live)}`);
  } catch (e) {
    console.log(`restore-data: ${name}: could not read the live copy (${e.message})`);
  }
}
