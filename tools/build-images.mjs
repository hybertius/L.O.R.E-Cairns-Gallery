import sharp from "sharp";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const SOURCE = process.env.GALLERY_SOURCE ?? "C:/Qoder Workspaces/Lore Cairns Gallery";
const REPO = path.resolve(import.meta.dirname, "..");
const OUT_IMAGES = path.join(REPO, "images");
const OUT_THUMBS = path.join(REPO, "thumbs");
const OUT_MEDIA = path.join(REPO, "media");

const DISPLAY_EDGE = 2048;
const DISPLAY_QUALITY = 82;
const THUMB_WIDTH = 480;
const THUMB_QUALITY = 78;

const ROOMS = [
  { slug: "library", title: "The Library", match: /the library/i },
  { slug: "observatory", title: "The Observatory", match: /the observatory/i },
  { slug: "threadkeeper", title: "Threadkeeper", match: /threadkeeper/i },
  { slug: "less-time-still-matters", title: "Less Time - Still Matters", match: /less time/i },
  { slug: "stand-at-the-fork", title: "A Stand At The Fork - Lemonade and Tea", match: /stand at the fork/i },
  { slug: "the-atelier", title: "The Atelier", match: /the atelier/i },
  { slug: "signs", title: "Some Signs For Posts", match: null },
];

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function roomFor(rel) {
  const dir = path.dirname(rel);
  for (const room of ROOMS) {
    if (room.match && room.match.test(dir)) return room;
  }
  return ROOMS[ROOMS.length - 1];
}

// "up" is Alice's shorthand for an upscale pass. The boundary keeps a word that
// merely ends in -up (a cup) inside its title; "upscale" keeps its old
// boundary-free match so names like "Badgeupscaled" still split as they did.
function splitVariant(title) {
  const m = title.match(/^(.*?)\s*[-–—]?\s*(?:upscaled?|\bup)$/i);
  if (m && m[1].trim().length > 0) return { title: m[1].trim(), variant: "upscale" };
  return { title: title.trim(), variant: null };
}

async function main() {
  const files = walk(SOURCE)
    .filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
    .filter((f) => !/thumb_cache/i.test(f));

  const seen = new Map();
  const selected = [];

  // A file inside a named room outranks a loose copy of the same bytes,
  // so an original and its upscale are never split across rooms.
  const inNamedRoom = (rel) => {
    const dir = path.dirname(rel);
    return ROOMS.some((room) => room.match?.test(dir));
  };
  const ordered = [...files].sort((a, b) => {
    const ra = path.relative(SOURCE, a);
    const rb = path.relative(SOURCE, b);
    return Number(inNamedRoom(rb)) - Number(inNamedRoom(ra)) || ra.localeCompare(rb);
  });

  for (const file of ordered) {
    const buf = await readFile(file);
    const hash = createHash("sha1").update(buf).digest("hex");
    if (seen.has(hash)) {
      console.log("  duplicate skipped:", path.relative(SOURCE, file), "→ same bytes as", seen.get(hash));
      continue;
    }
    seen.set(hash, path.relative(SOURCE, file));
    selected.push({ file, buf, hash });
  }

  // Overwrite in place rather than wiping the tree: on Windows a single locked
  // file (Explorer preview pane, a viewer, a scanner) would otherwise abort the
  // whole run and leave the site half-empty. Stale outputs are pruned after.
  await mkdir(OUT_IMAGES, { recursive: true });
  await mkdir(OUT_THUMBS, { recursive: true });
  await mkdir(OUT_MEDIA, { recursive: true });

  const manifest = [];
  const expected = new Set();
  let displayBytes = 0;
  let thumbBytes = 0;

  for (const { file, buf } of selected) {
    const rel = path.relative(SOURCE, file);
    const room = roomFor(rel);
    const base = path.basename(file, path.extname(file));
    const { title, variant } = splitVariant(base);
    const slug = slugify(variant ? `${title} ${variant}` : title) || slugify(base);

    const imgDir = path.join(OUT_IMAGES, room.slug);
    const thumbDir = path.join(OUT_THUMBS, room.slug);
    await mkdir(imgDir, { recursive: true });
    await mkdir(thumbDir, { recursive: true });

    const displayPath = path.join(imgDir, `${slug}.webp`);
    const thumbPath = path.join(thumbDir, `${slug}.webp`);
    expected.add(displayPath);
    expected.add(thumbPath);

    const display = await sharp(buf, { failOn: "none" })
      .rotate()
      .resize({ width: DISPLAY_EDGE, height: DISPLAY_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: DISPLAY_QUALITY })
      .toFile(displayPath);

    const thumb = await sharp(buf, { failOn: "none" })
      .rotate()
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: THUMB_QUALITY })
      .toFile(thumbPath);

    displayBytes += display.size;
    thumbBytes += thumb.size;

    manifest.push({
      id: slug,
      title,
      variant,
      room: room.slug,
      caption: "",
      appearsIn: [],
      display: `images/${room.slug}/${slug}.webp`,
      thumb: `thumbs/${room.slug}/${slug}.webp`,
      width: display.width,
      height: display.height,
      bytes: display.size,
      source: rel,
    });

    console.log(
      `  ${room.slug.padEnd(12)} ${(display.size / 1024).toFixed(0).padStart(5)} KB  ${slug}`
    );
  }

  const roomOrder = { library: 0, observatory: 1, threadkeeper: 2, "less-time-still-matters": 3, "stand-at-the-fork": 4, "the-atelier": 5, signs: 6 };
  manifest.sort((a, b) =>
    roomOrder[a.room] - roomOrder[b.room] ||
    a.title.localeCompare(b.title) ||
    (a.variant ?? "").localeCompare(b.variant ?? "")
  );

  const videoSrc = path.join(SOURCE, "postcard.mp4");
  const media = [];
  if (existsSync(videoSrc)) {
    const dest = path.join(OUT_MEDIA, "postcard.mp4");
    await copyFile(videoSrc, dest);
    const size = (await readFile(dest)).length;
    media.push({
      id: "postcard",
      title: "Postcard",
      caption: "",
      src: "media/postcard.mp4",
      bytes: size,
    });
    console.log(`  media        ${(size / 1024 / 1024).toFixed(1)} MB  postcard.mp4`);
  }

  const doc = {
    generated: new Date().toISOString().slice(0, 10),
    displayEdge: DISPLAY_EDGE,
    rooms: ROOMS.map(({ slug, title }) => ({ slug, title })),
    pictures: manifest,
    media,
  };

  await writeFile(path.join(REPO, "pictures.json"), JSON.stringify(doc, null, 2) + "\n");

  const orphans = [];
  for (const dir of [OUT_IMAGES, OUT_THUMBS]) {
    for (const file of walk(dir)) {
      if (expected.has(file)) continue;
      try {
        await unlink(file);
      } catch {
        orphans.push(path.relative(REPO, file));
      }
    }
  }
  if (orphans.length > 0) {
    console.log("\nORPHANED — stale and unreferenced by the site, but locked so left in place:");
    for (const orphan of orphans) console.log("  " + orphan);
    console.log("Close whatever holds these, re-run, and they will clear.");
  }

  const total = displayBytes + thumbBytes;
  console.log(`\n${manifest.length} pictures · ${media.length} video`);
  console.log(`display ${(displayBytes / 1048576).toFixed(1)} MB + thumbs ${(thumbBytes / 1048576).toFixed(1)} MB = ${(total / 1048576).toFixed(1)} MB published`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
