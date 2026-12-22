# Hèctor Gutiérrez — Portfolio

**Live site:** <https://hectorgutierrezz.github.io/portfolio/> · English version: <https://hectorgutierrezz.github.io/portfolio/?lang=en>

Static, bilingual (Catalan / English) portfolio built with plain HTML, CSS and JavaScript. There is no build step and it is ready to publish with GitHub Pages.

## Structure

| Path | What it is |
|---|---|
| `index.html` | All page content, with Catalan and English text in `data-ca` / `data-en` attributes. |
| `styles.css` | Styles, with light and dark themes that follow the visitor's system setting. |
| `script.js` | Language switch, mobile menu, copy-email button and the GitHub section. |
| `data/github-data.js` | Snapshot of GitHub data (contribution calendar, repositories, recent activity). Generated. |
| `tools/update-github-data.mjs` | Regenerates the snapshot. |
| `assets/projects/` | Screenshots used on the project cards. |

## Preview locally

Run a static server from this folder:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>. Opening `index.html` directly also works.

## GitHub section

The contribution calendar and totals come from the snapshot in `data/github-data.js`, because GitHub only exposes the calendar through its authenticated GraphQL API. Repositories and recent activity are also fetched live from the public REST API when the page loads, and the snapshot is the fallback if that request fails or hits the rate limit.

Refresh the snapshot before publishing (needs Node 18+ and either `GITHUB_TOKEN` or a logged-in GitHub CLI):

```sh
node tools/update-github-data.mjs
```

## Languages

The page picks Catalan for Catalan or Spanish browsers and English otherwise, and remembers the visitor's choice. Add `?lang=en` or `?lang=ca` to a link to force a language, for example when sending it to a recruiter.

When you edit text, update both `data-ca` and `data-en`. For `aria-label`s, use `data-ca-aria` and `data-en-aria`.

## Publish with GitHub Pages

1. Push these files to the root of the repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and the `/ (root)` folder, then save.

Relative asset paths allow it to work from either a user-site or project-site URL.
