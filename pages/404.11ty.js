import { shell, page } from "../lib/render.js";
export const data = { permalink: "/404.html", eleventyExcludeFromCollections: true };
export function render(data) {
  return shell(data, { title: "Not found", nav: "", body: page("Page not found", `<p><a href="/">Go to the overview</a></p>`, "Nothing lives at this address. It may have moved.") });
}
