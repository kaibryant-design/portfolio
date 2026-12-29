const studioTerritories = [
  {
    id: "collection", title: "Selected Email Work",
    cards: [
      ["assets/placeholders/jacometto.webp", "Email art direction"],
      ["assets/placeholders/barocci.webp", "Seasonal campaigns", "wide"],
      ["assets/placeholders/botticelli.webp", "Welcome sequences"],
      ["assets/placeholders/monet.webp", "Collection launches", "square"],
      ["assets/placeholders/coastal-cover.webp", "Lifecycle emails", "wide"],
      ["assets/placeholders/botticelli.webp", "Product education", "square"],
      ["assets/projects/email-collection/cover.webp", "Campaign design", "wide"],
      ["assets/placeholders/barocci.webp", "Reusable email blocks"]
    ]
  },
  {
    id: "muse", title: "MUSE Cosmetics",
    cards: [
      ["assets/placeholders/barocci.webp", "MUSE Cosmetics"],
      ["assets/placeholders/monet.webp", "Email art direction", "wide"],
      ["assets/placeholders/jacometto.webp", "Lifecycle layouts"],
      ["assets/placeholders/botticelli.webp", "Campaign layouts", "square"],
      ["assets/placeholders/coastal-cover.webp", "Product imagery", "wide"],
      ["assets/placeholders/barocci.webp", "Email details"]
    ]
  },
  {
    id: "motocross4u", title: "Motocross4U",
    cards: [
      ["assets/placeholders/coastal-cover.webp", "Motocross4U", "wide"],
      ["assets/placeholders/barocci.webp", "Campaign imagery"],
      ["assets/placeholders/monet.webp", "Email art direction", "square"],
      ["assets/placeholders/botticelli.webp", "Lifecycle layouts"],
      ["assets/placeholders/jacometto.webp", "Email details", "square"],
      ["assets/placeholders/coastal-cover.webp", "Campaign layouts", "wide"]
    ]
  },
  {
    id: "vitaminesperpost", title: "Vitaminesperpost.nl",
    cards: [
      ["assets/placeholders/jacometto.webp", "Vitaminesperpost.nl"],
      ["assets/placeholders/botticelli.webp", "Product education", "square"],
      ["assets/placeholders/coastal-cover.webp", "Campaign layouts", "wide"],
      ["assets/placeholders/barocci.webp", "Master template"],
      ["assets/placeholders/monet.webp", "Back in stock", "square"],
      ["assets/placeholders/jacometto.webp", "Lifecycle flows"]
    ]
  },
  {
    id: "ac-products", title: "AC Products",
    cards: [
      ["assets/placeholders/barocci.webp", "AC Products", "wide"],
      ["assets/placeholders/botticelli.webp", "Email art direction"],
      ["assets/placeholders/monet.webp", "Reusable design blocks", "square"],
      ["assets/placeholders/jacometto.webp", "Lifecycle flows"],
      ["assets/placeholders/coastal-cover.webp", "Campaign layouts", "wide"],
      ["assets/placeholders/barocci.webp", "Email details"]
    ]
  }
];

// Each edge crop borrows a card from a region further along the loop.
const studioEdgePreviews = {
  collection: [
    { column: 3, edge: "top", territory: "muse", cardIndex: 0 },
    { column: 4, edge: "bottom", territory: "motocross4u", cardIndex: 0 }
  ],
  muse: [
    { column: 3, edge: "bottom", territory: "vitaminesperpost", cardIndex: 1 }
  ],
  motocross4u: [
    { column: 2, edge: "top", territory: "vitaminesperpost", cardIndex: 0 },
    { column: 3, edge: "bottom", territory: "ac-products", cardIndex: 0 }
  ],
  vitaminesperpost: [
    { column: 2, edge: "top", territory: "ac-products", cardIndex: 1 }
  ],
  "ac-products": [
    { column: 3, edge: "bottom", territory: "collection", cardIndex: 3 }
  ]
};

const studioWall = document.querySelector("#studio-wall");
const studioViewport = document.querySelector("#studio-wall-viewport");
const studioCanvas = document.querySelector("#studio-wall-canvas");
const studioReturn = document.querySelector("#studio-wall-return");
let studioWallTransition = null;
let studioDrag = null;
let studioTouch = null;
let studioTouchGlide = 0;
let studioTile = null;
let studioLoop = null;

function studioWallTerritory(hash = location.hash) {
  const route = /^#studio-wall(?:\/([a-z0-9-]+))?$/.exec(hash);
  if (!route) return null;
  return studioTerritories.find(territory => territory.id === route[1]) ?? studioTerritories[0];
}

function buildStudioWall() {
  studioTile = document.createElement("div");
  studioTile.className = "studio-wall-tile";

  for (const { id, title, cards } of studioTerritories) {
    const region = document.createElement("section");
    region.dataset.territory = id;
    region.setAttribute("aria-label", title);
    region.className = "studio-territory";
    const columns = Math.ceil(cards.length / 2);
    const previews = studioEdgePreviews[id];
    region.style.setProperty("--studio-columns", columns);

    for (const [index, [fallback, label, shape = "portrait"]] of cards.entries()) {
      const folder = `email-collection/${id}`;
      const slot = `wall-${String(index + 1).padStart(2, "0")}`;
      const column = index % columns + 1;
      const row = Math.floor(index / columns);
      const preview = previews.find(item => item.column === column);
      const card = createStudioFigure(projectArtwork(folder, slot), label, { fallback });
      card.dataset.shape = shape;
      card.style.gridColumn = column;
      if (preview) {
        card.dataset.previewCompanion = "";
        card.style.gridRow = `${1 + 2 * (row + Number(preview.edge === "top"))} / span 2`;
      } else {
        card.style.gridRow = `${1 + 3 * row} / span 3`;
      }
      region.append(card);
    }
    for (const { column, edge, territory, cardIndex } of previews) {
      const { cards: upcomingCards } = studioTerritories.find(item => item.id === territory);
      const [placeholder, label] = upcomingCards[cardIndex];
      const card = createStudioFigure(placeholder, label);
      card.setAttribute("aria-hidden", "true");
      card.dataset.edgePreview = edge;
      card.style.gridColumn = column;
      card.style.gridRow = edge === "top" ? "1 / span 2" : "5 / span 2";
      region.append(card);
    }
    studioTile.append(region);
  }
  studioCanvas.append(studioTile);
  studioSize.observe(studioTile);
}

function createStudioFigure(source, label, artworkOptions) {
  const card = document.createElement("figure");
  const image = document.createElement("img");
  image.alt = "";
  image.draggable = false;
  image.loading = "lazy";
  image.decoding = "async";
  const caption = document.createElement("figcaption");
  caption.textContent = label;
  card.append(image, caption);
  setArtwork(image, source, artworkOptions);
  return card;
}

const studioSize = new ResizeObserver(() => {
  if (!studioWall.hidden && studioTile) arrangeStudioCopies();
});
studioSize.observe(studioViewport);

function wrapStudioPosition(position, start, period) {
  if (position >= start && position < start + period) return position;
  return start + ((position - start) % period + period) % period;
}

function arrangeStudioCopies() {
  const viewportWidth = studioViewport.clientWidth;
  if (!viewportWidth) return;
  const tile = getComputedStyle(studioTile);
  const canvas = getComputedStyle(studioCanvas);
  const period = parseFloat(tile.width) + parseFloat(canvas.columnGap);
  if (!period) return;

  const sideCopies = Math.max(1, Math.ceil(viewportWidth / (2 * period)));
  const previous = studioLoop;
  if (previous?.period === period && previous.viewportWidth === viewportWidth) return;

  const phase = previous ? (studioViewport.scrollLeft - previous.start) / previous.period : .5;
  if (!previous || sideCopies !== previous.sideCopies) {
    const copies = document.createDocumentFragment();
    for (let index = 0; index <= 2 * sideCopies; index++) {
      if (index === sideCopies) {
        copies.append(studioTile);
      } else {
        const copy = studioTile.cloneNode(true);
        copy.setAttribute("aria-hidden", "true");
        for (const image of copy.querySelectorAll("img")) image.loading = "lazy";
        copies.append(copy);
      }
    }
    studioCanvas.replaceChildren(copies);
  }

  // Wrap the viewport centre through one complete copy of the wall.
  const start = Math.round(sideCopies * period - viewportWidth / 2);
  studioLoop = { start, period, sideCopies, viewportWidth };
  scrollStudioTo(start + phase * period);
}

function scrollStudioTo(position) {
  const { start, period } = studioLoop;
  const next = wrapStudioPosition(position, start, period);
  if (next !== studioViewport.scrollLeft) studioViewport.scrollLeft = next;
}

function wrapStudioScroll() {
  if (!studioLoop || studioWall.hidden) return;
  scrollStudioTo(studioViewport.scrollLeft);
}

function positionStudioWall(territory) {
  stopStudioTouchGlide();
  const region = studioTile.querySelector(`[data-territory="${territory.id}"]`);
  const gap = parseFloat(getComputedStyle(studioCanvas).columnGap);
  const inset = narrow.matches ? -gap : (region.offsetWidth - studioViewport.clientWidth) / 2;
  scrollStudioTo(studioLoop.sideCopies * studioLoop.period + region.offsetLeft + inset);
  for (const image of region.querySelectorAll("img")) image.loading = "eager";
  studioWall.dataset.territory = territory.id;
}

function showStudioWall(territory, { focus, reposition }) {
  if (!studioTile) buildStudioWall();
  arrangeStudioCopies();
  const origin = history.state?.studioOrigin;
  studioReturn.href = origin?.hash ?? "#index";
  studioReturn.textContent = `← Back to ${origin?.title ?? "projects"}`;
  if (reposition || studioWall.dataset.territory !== territory.id) positionStudioWall(territory);
  if (focus) {
    const target = narrow.matches ? document.querySelector("#studio-wall-title") : studioViewport;
    target.focus({ preventScroll: true });
  }
}

function openStudioWall(link, territory) {
  if (readerReveal) return;
  history.replaceState({
    ...history.state, studioReturn: { anchor: link.hash, stackScroll: window.scrollY }
  }, "");
  history.pushState({
    studioOrigin: { hash: location.hash || "#index", title: territory.title }
  }, "", link.hash);
  routeFromLocation();
}

function cancelStudioWallTransition() {
  if (!studioWallTransition) return;
  studioWallTransition.cancel();
  studioWallTransition = null;
  studioWall.inert = false;
  for (const view of [header, home, indexView, work]) view.inert = false;
}

async function transitionStudioWall(territory) {
  const returning = !territory;
  const wasVisible = !studioWall.hidden;
  cancelStudioWallTransition();
  if (reduceMotion.matches || typeof studioWall.animate !== "function" ||
      (returning && !wasVisible) || (!returning && document.body.dataset.view === "studio-wall")) {
    renderRoute({ restoreStudioOrigin: returning });
    return;
  }

  if (returning) {
    renderRoute({ focus: false, keepStudioWallVisible: true, restoreStudioOrigin: true });
  } else {
    studioWall.hidden = false;
    showStudioWall(territory, { focus: false, reposition: true });
    // Load the landing viewport before its transform carries it offscreen.
    const { clientWidth, clientHeight } = studioViewport;
    for (const image of studioCanvas.querySelectorAll('img[loading="lazy"]')) {
      const { left, right, top, bottom } = image.getBoundingClientRect();
      if (right > 0 && left < clientWidth && bottom > 0 && top < clientHeight) image.loading = "eager";
    }
  }
  studioWall.inert = true;
  for (const view of [header, home, indexView, work]) view.inert = true;
  const animation = animatePaperStack(studioWall, { returning });
  studioWallTransition = animation;
  try {
    await animation.finished;
  } catch (error) {
    if (error.name === "AbortError") return;
    throw error;
  }
  if (studioWallTransition === animation) renderRoute({ restoreStudioOrigin: returning });
}

document.addEventListener("click", event => {
  const link = event.target.closest("[data-studio-wall]");
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const territory = studioWallTerritory(link.hash);
  if (!territory) return;
  event.preventDefault();
  openStudioWall(link, territory);
});

studioReturn.addEventListener("click", event => {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  if (history.state?.studioOrigin) {
    history.back();
  } else {
    history.replaceState({}, "", "#index");
    routeFromLocation();
  }
});

studioViewport.addEventListener("scroll", wrapStudioScroll, { passive: true });

function stopStudioTouchGlide() {
  cancelAnimationFrame(studioTouchGlide);
  studioTouchGlide = 0;
}

function glideStudioTouch(velocity) {
  stopStudioTouchGlide();
  let previous = performance.now();
  function move(now) {
    studioTouchGlide = 0;
    if (studioWall.hidden || studioWall.inert || Math.abs(velocity) < .045) return;
    const elapsed = Math.min(32, now - previous);
    scrollStudioTo(studioViewport.scrollLeft + velocity * elapsed);
    velocity *= Math.exp(-elapsed / 125);
    previous = now;
    studioTouchGlide = requestAnimationFrame(move);
  }
  studioTouchGlide = requestAnimationFrame(move);
}

studioViewport.addEventListener("wheel", event => {
  if (!studioLoop || event.ctrlKey || event.metaKey || !event.cancelable) return;
  const delta = Math.abs(event.deltaX) >= Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
  if (!delta) return;
  event.preventDefault();
  stopStudioTouchGlide();
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? studioViewport.clientWidth : 1;
  scrollStudioTo(studioViewport.scrollLeft + delta * unit);
}, { passive: false });

studioViewport.addEventListener("pointerdown", event => {
  stopStudioTouchGlide();
  if (event.pointerType === "touch") {
    studioTouch = event.isPrimary ? {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastY: event.clientY, time: event.timeStamp, velocity: 0, axis: null
    } : null;
    return;
  }
  if (event.button !== 0 || !event.isPrimary) return;
  studioDrag = { id: event.pointerId, x: event.clientX };
  studioViewport.setPointerCapture(event.pointerId);
  studioViewport.dataset.dragging = "";
});

studioViewport.addEventListener("pointermove", event => {
  if (studioTouch?.id === event.pointerId) {
    const touch = studioTouch;
    if (!touch.axis) {
      const x = Math.abs(event.clientX - touch.x);
      const y = Math.abs(event.clientY - touch.y);
      if (Math.max(x, y) < 8) return;
      touch.axis = y > x ? "vertical" : "horizontal";
    }
    // The browser still owns horizontal pans and pinch zoom.
    if (touch.axis === "vertical") {
      const delta = touch.lastY - event.clientY;
      const elapsed = Math.max(8, event.timeStamp - touch.time);
      scrollStudioTo(studioViewport.scrollLeft + delta);
      touch.velocity = Math.max(-2.5, Math.min(2.5, delta / elapsed));
      touch.lastY = event.clientY;
      touch.time = event.timeStamp;
    }
    return;
  }
  if (studioDrag?.id !== event.pointerId) return;
  scrollStudioTo(studioViewport.scrollLeft + studioDrag.x - event.clientX);
  studioDrag.x = event.clientX;
});

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  studioViewport.addEventListener(type, event => {
    if (studioTouch?.id === event.pointerId) {
      const touch = studioTouch;
      studioTouch = null;
      if (type === "pointerup" && touch.axis === "vertical" && event.timeStamp - touch.time < 80) {
        glideStudioTouch(touch.velocity);
      }
      return;
    }
    if (studioDrag?.id !== event.pointerId) return;
    studioDrag = null;
    delete studioViewport.dataset.dragging;
  });
}
