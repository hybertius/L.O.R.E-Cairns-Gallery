# L.O.R.E. Cairns — The Gallery

Pictures kept beside the stones. Full-size originals stay offline; what hangs
here is sized for the walk. There is no required route.

## Four connected places

- [The Gallery](https://hybertius.github.io/L.O.R.E-Cairns-Gallery/) — pictures, rooms, and a moving postcard.
- [The Archive](https://hybertius.github.io/lore-cairns/archive/) — the cairns themselves.
- [The Wiki](https://hybertius.github.io/L.O.R.E-Cairns-Wiki/) — a guide to the archive and its collections.
- [The Landing](https://hybertius.github.io/Acta-Diurna/) — Acta Diurna, a quiet place to read, keep, and start your own pile.

The header links to the other three places. The footer offers **Exit — blank
page** and **Start your own pile?** Room links use hashes, such as
`#room-stand-at-the-fork`.

## Local preview

The gallery is plain HTML, CSS and JavaScript, with no framework or runtime
dependencies. No installation or build is needed to read it. From the repository
root:

```sh
python -m http.server 4321 --bind 127.0.0.1
```

Open <http://127.0.0.1:4321/>. Opening `index.html` directly from disk does not
work: the page fetches `pictures.json` over HTTP.

## Files

- `index.html`, `styles.css`, `gallery.js` — the site.
- `pictures.json` — rooms, picture titles, variants, captions, links, and media.
- `images/`, `thumbs/`, `media/` — display pictures, grid thumbnails, and the postcard.
- `tools/` — local image-generation tools, not published.
- `docs/Readme Iterations/` — retired front-door documents, not published.

## Updating pictures

The optional image tools use Node.js and Sharp. Set `GALLERY_SOURCE` to the folder
of originals; the source pictures are not changed:

```sh
npm --prefix tools ci
GALLERY_SOURCE="/path/to/pictures" npm --prefix tools run images
```

Source folders determine rooms, and filenames supply titles. Byte-identical
copies are included once. An original and its upscale remain distinct, shown
side by side; neither replaces the other. WebP display versions fit within
2048px on the long edge, and thumbnails are up to 480px wide, without enlargement.

The generator rewrites `pictures.json`, replaces derivatives, and prunes stale
image outputs. It resets `caption` and `appearsIn`: keep a copy of any manual
entries and restore them after generation. Empty captions are supported.

*(Dated note, 2026-12-29: The Atelier's titles, variant labels and hang order are
also manual. Alice filed them as working names — `04-the-tree-holds-its-sentence-pass01`
— and the wall reads `04 The Tree Holds Its Sentence (pass 01)`. A re-run resets
these along with the captions; `tools/set-atelier-titles.mjs` puts them back.)*

## Publishing

A push to `main` triggers `.github/workflows/pages.yml`, so a Gallery push waits
for Sloth's approval to publish. The workflow stages only `index.html`,
`styles.css`, `gallery.js`, `pictures.json`, `images/`, `thumbs/`, and `media/`
into `_site/`. A `build` job uploads that bundle; a separate `deploy` job publishes
it to GitHub Pages. Tools, local originals, and documentation do not ship.

## Keeping the record

Kept by Sloth. The gallery was hung by Sloth and Qoder, together.
The Atelier was painted by Art-ish Alice; the upscaled stack in it is C.C.'s pass.
Alice's signature is the two last pictures on that wall, not a caption.

The [previous README](<docs/Readme Iterations/README-2026-12-20.md>) is retained
with its deployment-race account and dated follow-up intact.
