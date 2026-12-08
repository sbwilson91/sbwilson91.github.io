/* data/pubdates.json: each paper's publication month, by DOI, fetched from Crossref by the GitHub Action
   (scripts/fetch-pubdates.mjs). Used only to order papers in the home page's Latest list. */
import { readFileSync, existsSync } from "node:fs";
export default function () {
  const f = "data/pubdates.json";
  return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).dates || {} : {};
}
