/* content/preprints.csv -> list of preprints. They are merged with posts into one feed by _data/feed.js. */
import { readFileSync } from "node:fs";
import { parseCSV } from "../lib/csv.js";

export default function () {
  return parseCSV(readFileSync("content/preprints.csv", "utf8"))
    .filter((r) => r.title)
    .map((r, i) => ({
      kind: "preprint",
      id: r.id || `preprint-${i + 1}`,
      date: r.date,
      title: r.title,
      authors: r.authors.split(";").map((a) => a.trim()).filter(Boolean),
      venue: r.venue,
      doi: r.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, ""),
      code: r.code, data: r.data,
      excerpt: r.excerpt,
      publishedAs: r.published_as,
      selected: /^(y|yes|true|1|x)$/i.test(r.selected || "")
    }));
}
