import { readFile, writeFile } from "node:fs/promises";

const MANIFEST = "C:/Qoder Workspaces/L.O.R.E-Cairns-Gallery/pictures.json";

// id → [title, variant]. Hand-set so the wall reads as Alice's titles rather
// than filenames as filed; a re-run of build-images.mjs resets these.
const SET = {
  "01-the-unopened-jar": ["01 The Unopened Jar", null],
  "02-the-room-answered": ["02 The Room Answered", null],
  "02-the-room-answered-upscale": ["02 The Room Answered", "upscale"],
  "03-the-map-was-not-a-copy": ["03 The Map Was Not A Copy", null],
  "03-the-map-was-not-a-copy-upscale": ["03 The Map Was Not A Copy", "upscale"],
  "03-mountain-atelier-unused-colour-upscale": ["03 Mountain Atelier - Unused Colour", "upscale"],
  "04-the-tree-holds-its-sentence-pass01": ["04 The Tree Holds Its Sentence", "pass 01"],
  "05-the-balloon-lets-go-a-burr-pass01": ["05 The Balloon Lets Go A Burr", "pass 01"],
  "06-the-case-is-still-lit-pass01": ["06 The Case Is Still Lit", "pass 01"],
  "07-the-water-keeps-a-room-pass01": ["07 The Water Keeps A Room", "pass 01"],
  "08-under-the-wing-pass01": ["08 Under The Wing", "pass 01"],
  "09-different-doors-same-hello-pass01": ["09 Different Doors Same Hello", "pass 01"],
  "09-different-doors-same-hello-pass02": ["09 Different Doors Same Hello", "pass 02"],
  "10-from-within-the-embrace-pass01": ["10 From Within The Embrace", "pass 01"],
  "11-the-clear-seam-pass01": ["11 The Clear Seam", "pass 01"],
  "12-the-mountain-at-hand-pass01": ["12 The Mountain At Hand", "pass 01"],
  "12-the-mountain-at-hand-pass02": ["12 The Mountain At Hand", "pass 02"],
  "13-the-stream-carries-the-door": ["13 The Stream Carries The Door", null],
  "14-under-anyway-pass01": ["14 Under Anyway", "pass 01"],
  "15-where-the-weight-goes-pass01": ["15 Where The Weight Goes", "pass 01"],
  "16-from-the-warm-hollow-pass01": ["16 From The Warm Hollow", "pass 01"],
  "harbour-rill-01": ["Harbour Rill 01", null],
  "harbour-rill-02": ["Harbour Rill 02", null],
  "the-vessel-spirals-01": ["The Vessel Spirals 01", null],
  "sympathy-for-time-gold-seam": ["Sympathy For Time - Gold Seam", null],
  "sympathy-for-time-gold-seam-2": ["Sympathy For Time - Gold Seam 2", null],
  "sympathy-for-time-the-stack": ["Sympathy For Time - The Stack", null],
  "sympathy-for-time-the-stack-cc-upscale": ["Sympathy For Time - The Stack", "upscale by C.C."],
  "the-atelier-signature-pass01": ["The Atelier Signature", "pass 01"],
  "the-atelier-signature-pass02": ["The Atelier Signature", "pass 02"],
};

// Hang order inside the room: the numbered series, then the unnumbered pieces,
// then the two signature passes last.
const ORDER = Object.keys(SET);

const doc = JSON.parse(await readFile(MANIFEST, "utf8"));
const atelier = doc.pictures.filter((p) => p.room === "the-atelier");

const missing = atelier.filter((p) => !SET[p.id]).map((p) => p.id);
const stray = ORDER.filter((id) => !atelier.some((p) => p.id === id));
if (missing.length) throw new Error("no title set for: " + missing.join(", "));
if (stray.length) throw new Error("not in the manifest: " + stray.join(", "));
if (atelier.length !== ORDER.length) throw new Error(`count ${atelier.length} vs ${ORDER.length}`);

for (const p of atelier) {
  const [title, variant] = SET[p.id];
  p.title = title;
  p.variant = variant;
}

const byId = new Map(atelier.map((p) => [p.id, p]));
const firstAtelier = doc.pictures.findIndex((p) => p.room === "the-atelier");
const head = doc.pictures.slice(0, firstAtelier);
const tail = doc.pictures.slice(firstAtelier).filter((p) => p.room !== "the-atelier");
const reordered = [...head, ...ORDER.map((id) => byId.get(id)), ...tail];
if (reordered.length !== doc.pictures.length) {
  throw new Error("atelier block was not contiguous; refusing to rewrite");
}

doc.pictures = reordered;
await writeFile(MANIFEST, JSON.stringify(doc, null, 2) + "\n");

console.log(`set ${atelier.length} titles, order applied\n`);
doc.pictures.forEach((p, i) => {
  if (p.room !== "the-atelier") return;
  console.log(
    String(i + 1).padStart(3),
    "the-atelier".padEnd(12),
    (p.title + (p.variant ? ` (${p.variant})` : "")).padEnd(46),
    p.id,
  );
});
