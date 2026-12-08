/* Eleventy settings. Templates are plain JavaScript (pages/*.11ty.js, lib/render.js); posts are Markdown. */
export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy({ "content/images": "images" });
  /* The fetched data is published too (at /data/*.json), so the next build can fall back to it if a fetch fails. */
  eleventyConfig.addPassthroughCopy("data");
  /* Rebuild when the hand-edited content or the fetched data changes. */
  eleventyConfig.addWatchTarget("content/");
  eleventyConfig.addWatchTarget("data/");
  eleventyConfig.addWatchTarget("lib/");
  for (const p of ["README.md", "HOW_TO_USE.md", "LICENSE", "LICENSE-CONTENT.md", "data/**", "scripts/**", "lib/**", "_site/**"]) eleventyConfig.ignores.add(p);
}

export const config = {
  dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
  templateFormats: ["md", "11ty.js"],
  markdownTemplateEngine: false
};
