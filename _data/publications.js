/* content/publications.csv -> list of papers, newest first. */
import { readFileSync } from "node:fs";
import { parseCSV } from "../lib/csv.js";

export default function () {
  const rows = parseCSV(readFileSync("content/publications.csv", "utf8"));
  return rows
    .filter((r) => r.title)
    .map((r, i) => ({
      id: r.id || `paper-${i + 1}`,
      /* The year shown is the year of first (online) publication: taken from `date` when it is filled in. */
      year: /^\d{4}-/.test((r.date || "").trim()) ? r.date.trim().slice(0, 4) : r.year,
      date: (r.date || "").trim(),
      title: r.title,
      authors: r.authors.split(";").map((a) => a.trim()).filter(Boolean),
      venue: r.venue,
      doi: r.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, ""),
      pdf: r.pdf, code: r.code, data: r.data,
      selected: /^(y|yes|true|1|x)$/i.test(r.selected),
      plain: r.plain,
      preprint: r.preprint,
      kind: r.kind
    }))
    .sort((a, b) => String(b.year).localeCompare(String(a.year)));
}
