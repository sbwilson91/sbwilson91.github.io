/* Settings shared by every post. A post with `draft: true` in its front matter is not published
   (but remember: the repo is public, so the file itself can still be read on GitHub). */
export default {
  layout: "post.11ty.js",
  tags: "post",
  eleventyComputed: {
    permalink: (d) => (d.draft ? false : `/writing/${d.page.fileSlug}/`),
    eleventyExcludeFromCollections: (d) => !!d.draft
  }
};
