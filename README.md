# sbwilson91.github.io

Source for the personal research site of Sean B. Wilson: **[sbwilson91.github.io](https://sbwilson91.github.io)**

My work utilises stem cell (iPSC) technologies, developmental biology, bioinformatics and engineering to
advance organoid models, primarily focussed on making a better kidney organoid.

## What's on the site

- **Home**: an overview of recent papers, preprints and posts, featured code, and a GitHub activity heatmap
- **Profile**: background, positions, talks and awards
- **Career**: a timeline of positions with each year's papers and preprints placed on it
- **Code**: selected software and analysis repositories
- **Publications**: peer-reviewed papers, with citation count and h-index
- **Preprints/Blogs**: preprints, linked to the papers they became, and occasional posts (both also in an Atom feed)

## How it's built

A static site generated with [Eleventy](https://www.11ty.dev/) and hosted on GitHub Pages. All pages are
rendered at build time; small scripts add the light/dark switch, the preprints/posts filter and the career
chart. There is no tracking, analytics or cookies, and fonts are served from the site itself.

The site is rebuilt by GitHub Actions on every change and once a day. Each build pulls in:

| Data | Source |
|---|---|
| Contribution heatmap | Public GitHub activity, via the GitHub API |
| Citation count and h-index | [OpenAlex](https://openalex.org/), via ORCID |
| Publication dates | [Crossref](https://www.crossref.org/), by DOI |

Papers, preprints, career and other content are kept as plain CSV and JavaScript files in `content/`.
The heatmap shows public contributions only.

Weekly automated checks look for broken links and for new papers not yet listed, and Dependabot keeps the build's
dependencies up to date.

## Reuse

You're welcome to borrow the code for your own site.

- **Code**: MIT licence (`LICENSE`)
- **Posts** in `content/posts/`: CC BY 4.0 (`LICENSE-CONTENT.md`)
