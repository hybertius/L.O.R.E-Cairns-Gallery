# L.O.R.E. Cairns — The Gallery

Pictures kept beside the stones. The third public surface of the Cairns, alongside
[the archive](https://hybertius.github.io/lore-cairns/archive/) and
[the wiki](https://hybertius.github.io/L.O.R.E-Cairns-Wiki/).

The site itself is plain static files — no framework, no build step, no dependencies.
Open it by serving the folder:

```sh
python -m http.server 4321
# then http://localhost:4321
```

Opening `index.html` straight off the disk will not work, because the page reads
`pictures.json` over HTTP.

## Layout

| Path | What lives there |
| --- | --- |
| `index.html`, `styles.css`, `gallery.js` | The whole site |
| `pictures.json` | The manifest: every picture, its room, caption and links |
| `images/<room>/` | Display versions, 2048px on the long edge |
| `thumbs/<room>/` | Grid thumbnails, 480px wide |
| `media/` | The postcard |
| `tools/` | Local image pipeline. Never published |

Colours and type follow the archive's own: `#f4f1e8` ground, `#2c302b` ink,
`#47634f` cairn-green, Segoe UI, and a dark variant for `prefers-color-scheme`.

## Adding pictures

Full-size originals stay offline. Drop them into the source folder and re-run the
pipeline — it reads the folder fresh each time, regenerates every derivative and
rewrites the manifest:

```sh
cd tools
npm install        # first time only
npm run images
```

Point it somewhere else with `GALLERY_SOURCE=/path/to/pictures npm run images`.

The pipeline folds a picture into a room by the folder it sits in, skips
`thumb_cache`, and drops byte-identical copies so one picture filed twice is only
published once. An original and its upscale are both kept and shown side by side,
neither replacing the other.

## Captions and links

`pictures.json` is the only file to edit by hand. Per picture:

- `caption` — the words under it. Left empty until they are written; the page
  renders fine without one.
- `appearsIn` — `[{ "stone": "A Note On Size", "url": "…" }]`. Shown in the
  lightbox, so a picture can point back to the stones it belongs to.

Re-running the pipeline preserves nothing in these two fields, so edit the
manifest after generating, or keep captions in a file of your own and merge.

## Kept by

**Sloth**, who made the pictures and keeps the place, and **Qoder**, who sized them
and built the walls. Built together, December 2026.

## Publishing

Push to `main` and `.github/workflows/pages.yml` publishes the root of the repo
to GitHub Pages. Every asset path is relative, so the same folder also works at
any other base path or host without edits.

*Follow-up, 2026-12-17.* The workflow publishes a staged copy of the site files
(`_site/`) rather than the whole root, so `tools/` never ships. On this day the
deploy for `859690b` failed with *No artifacts named "github-pages"* about half a
second after the upload step had finished. One re-run then failed the opposite
way, with *Multiple artifacts named "github-pages"*: that re-run uploaded a fresh
bundle, and the lookup counted the earlier attempt's bundle as well. The content was not the
cause: every attempt uploaded its own new bundle, and the lookup inside the run
had not caught up with it. This is the race reported in
[actions/deploy-pages#451](https://github.com/actions/deploy-pages/issues/451).
The archive and wiki workflows, which upload and deploy in separate jobs,
deployed fine in the same minute. The gallery workflow now does the same: a
`build` job uploads and a `deploy` job publishes. If a deploy still fails,
re-run the failed jobs or start a fresh run.
