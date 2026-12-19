const roomsEl = document.getElementById("rooms");
const roomNavEl = document.getElementById("room-nav");
const mediaSection = document.getElementById("media");
const mediaItems = document.getElementById("media-items");
const footCount = document.getElementById("foot-count");

const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbTitle = document.getElementById("lb-title");
const lbCaption = document.getElementById("lb-caption");
const lbAppears = document.getElementById("lb-appears");
const lbCounter = document.getElementById("lb-counter");
const lbPrev = document.getElementById("lb-prev");
const lbNext = document.getElementById("lb-next");
const lbClose = document.getElementById("lb-close");

let pictures = [];
let roomTitles = new Map();
let current = -1;
let lastFocus = null;

const isOpen = () => lightbox.classList.contains("is-open");
const altFor = (p) => (p.caption ? `${p.title} — ${p.caption}` : p.title);

function makeTile(p, index) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "tile-btn";
  btn.setAttribute("aria-haspopup", "dialog");

  const frame = document.createElement("div");
  frame.className = "tile-frame";
  frame.style.aspectRatio = `${p.width} / ${p.height}`;

  const img = document.createElement("img");
  img.src = p.thumb;
  img.alt = altFor(p);
  img.width = p.width;
  img.height = p.height;
  img.loading = "lazy";
  img.decoding = "async";
  frame.append(img);

  const label = document.createElement("span");
  label.className = "tile-label";
  label.append(document.createTextNode(p.title));
  if (p.variant) {
    const tag = document.createElement("span");
    tag.className = "variant";
    tag.textContent = p.variant;
    label.append(tag);
  }

  btn.append(frame, label);
  btn.addEventListener("click", () => openAt(index, btn));

  const li = document.createElement("li");
  li.className = "tile";
  li.append(btn);
  return li;
}

function render(doc) {
  pictures = doc.pictures;
  roomTitles = new Map(doc.rooms.map((r) => [r.slug, r.title]));

  roomsEl.textContent = "";
  roomNavEl.textContent = "";

  for (const room of doc.rooms) {
    const items = pictures.filter((p) => p.room === room.slug);
    if (items.length === 0) continue;

    const navItem = document.createElement("li");
    const navLink = document.createElement("a");
    navLink.href = `#room-${room.slug}`;
    navLink.append(document.createTextNode(room.title));
    const count = document.createElement("span");
    count.className = "count";
    count.textContent = ` ${items.length}`;
    navLink.append(count);
    navItem.append(navLink);
    roomNavEl.append(navItem);

    const section = document.createElement("section");
    section.className = "room";
    section.id = `room-${room.slug}`;

    const heading = document.createElement("h2");
    heading.textContent = room.title;
    section.append(heading);

    const grid = document.createElement("ul");
    grid.className = "grid";
    for (const p of items) grid.append(makeTile(p, pictures.indexOf(p)));
    section.append(grid);

    roomsEl.append(section);
  }

  for (const m of doc.media ?? []) {
    const figure = document.createElement("figure");
    figure.style.margin = "0";

    const video = document.createElement("video");
    video.src = m.src;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;
    figure.append(video);

    if (m.caption) {
      const cap = document.createElement("figcaption");
      cap.textContent = m.caption;
      figure.append(cap);
    }

    mediaItems.append(figure);
  }
  if (mediaItems.childElementCount > 0) mediaSection.hidden = false;

  footCount.textContent = `${pictures.length} pictures, sized to 2048px on the long edge.`;
}

function paint(index) {
  const p = pictures[index];
  if (!p) return;
  current = index;

  lbImg.src = p.display;
  lbImg.alt = altFor(p);
  lbTitle.textContent = p.variant ? `${p.title} (${p.variant})` : p.title;
  lbCounter.textContent = `${roomTitles.get(p.room) ?? ""} · ${index + 1} / ${pictures.length}`;

  if (p.caption) {
    lbCaption.textContent = p.caption;
    lbCaption.hidden = false;
  } else {
    lbCaption.textContent = "";
    lbCaption.hidden = true;
  }

  lbAppears.textContent = "";
  const links = p.appearsIn ?? [];
  if (links.length > 0) {
    const label = document.createElement("li");
    label.className = "label";
    label.textContent = "Appears in:";
    lbAppears.append(label);
    for (const link of links) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = link.url;
      a.textContent = link.stone;
      li.append(a);
      lbAppears.append(li);
    }
    lbAppears.hidden = false;
  } else {
    lbAppears.hidden = true;
  }

  lbPrev.disabled = index === 0;
  lbNext.disabled = index === pictures.length - 1;

  for (const neighbour of [pictures[index - 1], pictures[index + 1]]) {
    if (neighbour) new Image().src = neighbour.display;
  }

  history.replaceState(null, "", `#${p.id}`);
}

function openAt(index, trigger) {
  lastFocus = trigger ?? document.activeElement;
  lightbox.classList.add("is-open");
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  paint(index);
  lbClose.focus();
}

function close() {
  if (!isOpen()) return;
  lightbox.classList.remove("is-open");
  lightbox.hidden = true;
  document.body.style.overflow = "";
  lbImg.removeAttribute("src");
  current = -1;
  history.replaceState(null, "", location.pathname + location.search);
  lastFocus?.focus?.();
}

function step(delta) {
  const next = current + delta;
  if (next >= 0 && next < pictures.length) paint(next);
}

function trapFocus(event) {
  const focusable = [...lightbox.querySelectorAll("button:not(:disabled)")];
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

lbPrev.addEventListener("click", () => step(-1));
lbNext.addEventListener("click", () => step(1));
lbClose.addEventListener("click", close);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) close();
});

document.addEventListener("keydown", (event) => {
  if (!isOpen()) return;
  if (event.key === "Escape") {
    event.preventDefault();
    close();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    step(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    step(1);
  } else if (event.key === "Tab") {
    trapFocus(event);
  }
});

async function main() {
  let doc;
  try {
    const response = await fetch("pictures.json");
    if (!response.ok) throw new Error(`pictures.json returned ${response.status}`);
    doc = await response.json();
  } catch (error) {
    roomsEl.textContent = "";
    const note = document.createElement("p");
    note.className = "status";
    note.textContent =
      "The manifest would not open. This page reads pictures.json over HTTP, so opening index.html " +
      "straight off the disk will not show anything — serve the folder instead.";
    roomsEl.append(note);
    console.error(error);
    return;
  }

  render(doc);

  const wanted = decodeURIComponent(location.hash.slice(1));
  if (wanted) {
    const index = pictures.findIndex((p) => p.id === wanted);
    if (index >= 0) openAt(index, null);
    else document.getElementById(wanted)?.scrollIntoView();
  }
}

main();
