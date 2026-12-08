# Personal site

Static site built with [Eleventy](https://www.11ty.dev/) and published on GitHub Pages by a GitHub Action.

## What to edit

Everything you write lives in `content/`. You should never need to touch the other folders.

| File | What it holds |
|---|---|
| `content/site.js` | Name, role, statement, bio, links, projects, career, highlights, ORCID, GitHub username, patent count |
| `content/publications.csv` | Peer-reviewed papers. One row per paper; authors separated by `;`. `date` is the day the paper was first published (online, YYYY-MM-DD); it orders the home page's Latest list. Leave it blank and the Action looks up the month |
| `content/preprints.csv` | Preprints. `published_as` = the `id` of the paper it became |
| `content/posts/*.md` | Blog posts. The file name becomes the address: `my-post.md` → `/writing/my-post/` |
| `content/images/` | Your images (Profile picture, figures in posts) |

Placeholder text says what belongs in each slot. An empty list hides its section and tab.

A post needs `title`, `date` (YYYY-MM-DD) and a one-line `excerpt` at the top. `draft: true` keeps it off the
site, but **the file can still be read in the public repo**, so keep real drafts elsewhere.

`data/` holds fallback heatmap and citation numbers, used only if the Action's fetch fails. You don't need to edit it.

## Run it locally

```sh
npm install
npm start          # http://localhost:8080, reloads as you edit
npm run build      # writes the site to _site/
```

## Put it online

1. Create a public repo named `<your-username>.github.io` and push this folder to its `main` branch.
2. In the repo: **Settings → Pages → Source: GitHub Actions**.
3. In `content/site.js` set `url` to `https://<your-username>.github.io` and fill in `github.username`
   and `scholar.orcid`.
4. Push. The site appears at that address within a minute or two.

The Action (`.github/workflows/site.yml`) rebuilds the site on every push and once a day. Each build fetches:

- **GitHub activity heatmap**. Public contributions only, so keep
  **GitHub → Settings → Public profile → "Include private contributions on my profile" OFF**.
- **Publication months** of your papers, from [Crossref](https://www.crossref.org/) by DOI, to order the
  home page's Latest list (a `date` you type in the CSV wins).
- **Citations and h-index**, from [OpenAlex](https://openalex.org/) via your ORCID.

Both fail quietly: if a fetch breaks, the site uses the numbers in `data/`.

### Optional secrets (Settings → Secrets and variables → Actions)

- `ACTIVITY_TOKEN`: a fine-grained personal access token with no extra permissions. Only needed if the
  built-in token cannot read your contribution calendar.
- `OPENALEX_API_KEY`: only if OpenAlex starts asking for a key.

To refresh by hand: **Actions → site → Run workflow**.

## Licences

Code: MIT (`LICENSE`). Posts: CC BY 4.0 (`LICENSE-CONTENT.md`).
