import { shell, page } from "../lib/render.js";
import { careerChart } from "../lib/career-chart.js";

/* The Career page is the career staircase chart; the plain lists of positions and highlights are on the Profile page. */
export const data = { permalink: (d) => (d.site.career.length ? "/career/" : false) };

export function render(data) {
  if (!data.site.career.length) return "";
  const body = page("Career", careerChart(data), "Hover a mark for details; click a paper to open it.", "page-career");
  return shell(data, { title: "Career", nav: "career", body, description: "Career positions, papers, preprints, talks and awards on one chart." });
}
