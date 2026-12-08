/* data/metrics.json is written once a week by the GitHub Action (scripts/fetch-metrics.mjs). */
import { readFileSync, existsSync } from "node:fs";
export default function () {
  const f = "data/metrics.json";
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { updated: null, citations: null, hIndex: null };
}
