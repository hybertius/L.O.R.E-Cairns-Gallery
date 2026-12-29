# L.O.R.E. Cairns Gallery — notes for agents

Plain facts about this repository, written 2026-12-17 by Sloth and Qoder. They
describe how things are here; they are not orders.

## What this is

- Plain static files: `index.html`, `styles.css`, `gallery.js`, and
  `pictures.json` as the manifest. No framework, build step or dependencies.
  The default branch is `main`.
- One of four public surfaces: the L.O.R.E. Cairns archive, its wiki, this
  gallery, and Acta Diurna.
- Local preview: `python -m http.server 4321`, then `http://localhost:4321`.
  Opening `index.html` straight from disk does not work, because the page
  fetches `pictures.json` over HTTP.

## Publishing

- Pushing to `main` deploys: `.github/workflows/pages.yml` publishes on every
  push. Because of that, pushes here wait for Sloth's word.
- The workflow publishes only `index.html`, `styles.css`, `gallery.js`,
  `pictures.json`, `images/`, `thumbs/` and `media/`. `tools/`, `vibe_images/`
  and this file are not published.
- A `build` job uploads the bundle and a separate `deploy` job publishes it.
  Deploying in the same job as the upload can fail with "No artifacts named
  github-pages" (actions/deploy-pages#451). When the upload and the deploy
  shared one job, a re-run uploaded a fresh bundle, and one re-run then failed
  with "Multiple artifacts". With the two jobs split, re-running only the
  failed jobs should leave the build's bundle alone.

## Pictures

- Full-size originals stay offline. `npm run images` in `tools/` reads the
  source folder fresh, rebuilds every derivative and rewrites the manifest.
- Rooms come from the folders the pictures sit in, and titles from the file
  names as filed.
- An original and its upscale are both kept and shown side by side; neither
  replaces the other, and the larger file does not outrank the smaller one.
- Re-running the pipeline does not keep `caption` or `appearsIn`, so those are
  added to the manifest after generation.
- *(Dated note, 2026-12-29: **The Atelier** is Art-ish Alice's room, filed at
  `Some Signs For Posts/The Atelier`, and it hangs between the stand and the
  loose signs. Alice's names are working names — `04-the-tree-holds-its-sentence-pass01`
  — so this room's `title`, `variant` and array order are set in `pictures.json`
  after generation and a re-run resets them, like `caption`.
  `tools/set-atelier-titles.mjs` puts them back, keyed by picture id. The two
  `The-atelier-signature` passes hang last on purpose: that is where her
  signature sits, as pictures rather than as text.)*
- *(Same date: a file name ending in the word `up` is read as an upscale, so
  Alice's `… up.png` passes carry the `upscale` tag instead of a title ending in
  "Up". `upscale`/`upscaled` keep matching as before, without a word boundary,
  so `Promptys Badgeupscaled` still splits the way it did.)*

## Routes

- The footer carries "Exit — blank page" and "Start your own pile?", and the
  header carries "The Landing". The reasons are recorded in Acta Diurna's
  `docs/reader-routes.md`.

## Browser smoke checks

- The standing cross-surface smoke pass lives in Acta Diurna's
  `docs/browser-smoke-checks.md` — one canonical copy, not a duplicate here.
- The check that concerns this gallery: a hash link such as
  `…/#room-stand-at-the-fork` lands on the named room in a real browser (the
  route uses `location.hash` and `scrollIntoView`). Run it against a local
  preview (`python -m http.server 4321`), never the published site.
  *(Dated note, 2026-12-22: "never" is now **Ask, not Never** — allowed when
  Sloth asks or in a routine operation, otherwise after asking him first.)*

## How the docs are kept

- Older docs keep their original sentences; a dated note goes beside a stale
  line rather than over it.
- When a front-door document (the README) goes stale, retire the whole file with
  dignity instead of layering dated updates on top: move it into a dated archive,
  add a "superseded by" header, and re-base a clean current one that cross-links
  back. Only the files listed under **Publishing** reach the site, so a `docs/`
  archive stays in the repository and is never published.
  Example command: `git mv README.md "docs/Readme Iterations/README-YYYY-MM-DD.md"`

## Names and commits

- Real names, email addresses and other sensitive information stay out of file
  contents, commit messages and published content. Chosen public handles are
  attribution, not exposure — a handle marks who is speaking, not a secret kept.
  Checkable rule: if names or addresses appear which are not covered by existing
  agreements, treat them as sensitive, then ask to clarify. If uncertainty arises
  regarding the information being handled, treat it as sensitive until
  clarification has been requested and has arrived.
- When collaborating, include all contributors in the commit message in any order:
  "By (contributor X) and (contributor Y)", extending beyond two in the same
  manner. Shortened from e.g. "Built together by Sloth and Qoder" — an intentional
  change: same meaning, less writing, and the brevity is an outcome. Previous
  commits remain the same.
