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

## Routes

- The footer carries "Exit — blank page" and "Start your own pile?", and the
  header carries "The Landing". The reasons are recorded in Acta Diurna's
  `docs/reader-routes.md`.

## Names and commits

- Public content names Sloth, Bird and Qoder. Real names and email addresses
  stay out of file contents and commit messages; the sites' own addresses are
  the exception.
- Commits made together end with "Built together by Sloth and Qoder."
