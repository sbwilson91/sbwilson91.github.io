/* data/activity.json is written once a day by the GitHub Action (scripts/fetch-activity.mjs). */
import { readFileSync, existsSync } from "node:fs";
export default function () {
  const f = "data/activity.json";
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : { generated: null, days: [] };
}
