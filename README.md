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
