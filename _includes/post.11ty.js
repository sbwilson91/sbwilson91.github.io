/* Layout for posts in content/posts/. */
import { esc, shell } from "../lib/render.js";

export function render(data) {
  const words = String(data.content).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220));
  const date = data.page.date ? data.page.date.toISOString().slice(0, 10) : "";
  const body = `<article class="page post"><a class="back" href="/writing/">← Preprints/Blogs</a>
      <p class="eyebrow">Post · <time datetime="${date}">${date}</time> · ${mins} min read</p>
      <h1 class="page-title">${esc(data.title)}</h1>
      ${data.excerpt ? `<p class="page-lede">${esc(data.excerpt)}</p>` : ""}
      <div class="prose">${data.content}</div></article>`;
  return shell(data, { title: data.title, nav: "post", body, description: data.excerpt });
}
