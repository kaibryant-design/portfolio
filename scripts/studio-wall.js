const studioTerritories = [
  {
    id: "collection", title: "Selected Email Work", column: 0, row: 0,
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
    id: "vitaminesperpost", title: "Vitaminesperpost.nl", column: -1, row: 0,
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
    id: "muse", title: "MUSE Cosmetics", column: 0, row: -1,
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
    id: "motocross4u", title: "Motocross4U", column: 1, row: 0,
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
    id: "ac-products", title: "AC Products", column: 0, row: 1,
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

const studioCornerCards = [
  { column: -1, row: -1, sources: ["ac-products", "motocross4u"] },
  { column: 1, row: -1, sources: ["vitaminesperpost", "ac-products"] },
  { column: -1, row: 1, sources: ["motocross4u", "muse"] },
  { column: 1, row: 1, sources: ["muse", "vitaminesperpost"] }
];

const studioWall = document.querySelector("#studio-wall");
const studioViewport = document.querySelector("#studio-wall-viewport");
const studioCanvas = document.querySelector("#studio-wall-canvas");
const studioReturn = document.querySelector("#studio-wall-return");
let studioWallTransition = null;
let studioDrag = null;
let studioTile = null;
let studioLoop = null;

function studioWallTerritory(hash = location.hash) {
  const route = /^#studio-wall(?:\/([a-z0-9-]+))?$/.exec(hash);
  if (!route) return null;
  return studioTerritories.find(territory => territory.id === route[1]) ?? studioTerritories[0];
}

function buildStudioWall() {
  const territories = studioTerritories.map(territory => ({
    ...territory,
    cards: territory.cards.map(([fallback, label, shape], index) => {
      const folder = `email-collection/${territory.id}`;
      const slot = `wall-${String(index + 1).padStart(2, "0")}`;
      return { source: projectArtwork(folder, slot), fallback, label, shape };
    })
  }));
  const corners = studioCornerCards.map(({ column, row, sources }) => ({
    column, row,
    cards: sources.flatMap((id, index) => {
      const territory = territories.find(territory => territory.id === id);
      return territory.cards.slice(index + 1, index + 5);
    })
  }));
  const regions = [...territories, ...corners];
  const columns = regions.map(({ column }) => column);
  const firstColumn = Math.min(...columns);
  const firstRow = Math.min(...regions.map(({ row }) => row));
  studioTile = document.createElement("div");
  studioTile.className = "studio-wall-tile";
  studioTile.dataset.studioOriginal = "";
  studioCanvas.style.setProperty("--studio-columns", Math.max(...columns) - firstColumn + 1);

  for (const { id, title, column, row, cards } of regions) {
    const region = document.createElement(id ? "section" : "div");
    if (id) {
      region.dataset.territory = id;
      region.setAttribute("aria-label", title);
    }
    region.className = "studio-territory";
    region.style.gridColumn = column - firstColumn + 1;
    region.style.gridRow = row - firstRow + 1;

    for (const { source, fallback, label, shape = "portrait" } of cards) {
      const card = document.createElement("figure");
      card.dataset.shape = shape;
      const image = document.createElement("img");
      image.alt = "";
      image.draggable = false;
      image.loading = "lazy";
      image.decoding = "async";
      const caption = document.createElement("figcaption");
      caption.textContent = label;
      card.append(image, caption);
      setArtwork(image, source, { fallback });
      region.append(card);
    }
    studioTile.append(region);
  }
  studioCanvas.append(studioTile);
  studioSize.observe(studioTile);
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
  const viewportHeight = studioViewport.clientHeight;
  if (!viewportWidth || !viewportHeight) return;
  const tile = getComputedStyle(studioTile);
  const canvas = getComputedStyle(studioCanvas);
  const periodX = Math.round(parseFloat(tile.width) + parseFloat(canvas.columnGap));
  const periodY = Math.round(parseFloat(tile.height) + parseFloat(canvas.rowGap));
  const columns = 2 * Math.max(1, Math.ceil(viewportWidth / (2 * periodX))) + 1;
  const rows = 2 * Math.max(1, Math.ceil(viewportHeight / (2 * periodY))) + 1;
  const previous = studioLoop;
  if (previous?.periodX === periodX && previous.periodY === periodY &&
      previous.viewportWidth === viewportWidth && previous.viewportHeight === viewportHeight) return;

  const x = previous ? (studioViewport.scrollLeft - previous.left) / previous.periodX : .5;
  const y = previous ? (studioViewport.scrollTop - previous.top) / previous.periodY : .5;
  if (!previous || columns !== previous.columns || rows !== previous.rows) {
    studioCanvas.style.setProperty("--studio-repeat-columns", columns);
    const copies = document.createDocumentFragment();
    const centerIndex = Math.floor(columns * rows / 2);
    for (let index = 0; index < columns * rows; index++) {
      if (index === centerIndex) {
        copies.append(studioTile);
      } else {
        const copy = studioTile.cloneNode(true);
        copy.removeAttribute("data-studio-original");
        copy.setAttribute("aria-hidden", "true");
        for (const image of copy.querySelectorAll("img")) image.loading = "lazy";
        copies.append(copy);
      }
    }
    studioCanvas.replaceChildren(copies);
  }

  // Keep one complete period available for the viewport centre on each axis.
  const left = Math.floor(studioTile.offsetLeft - viewportWidth / 2);
  const top = Math.floor(studioTile.offsetTop - viewportHeight / 2);
  studioLoop = { left, top, periodX, periodY, viewportWidth, viewportHeight, columns, rows };
  studioViewport.scrollTo(
    wrapStudioPosition(left + x * periodX, left, periodX),
    wrapStudioPosition(top + y * periodY, top, periodY)
  );
}

function wrapStudioScroll() {
  if (!studioLoop || studioWall.hidden) return;
  const { left, top, periodX, periodY } = studioLoop;
  const x = studioViewport.scrollLeft;
  const y = studioViewport.scrollTop;
  const nextX = wrapStudioPosition(x, left, periodX);
  const nextY = wrapStudioPosition(y, top, periodY);
  if (nextX === x && nextY === y) return;
  studioViewport.scrollTo(nextX, nextY);
  if (studioDrag) {
    studioDrag.left += studioViewport.scrollLeft - x;
    studioDrag.top += studioViewport.scrollTop - y;
  }
}

function positionStudioWall(territory) {
  const region = studioTile.querySelector(`[data-territory="${territory.id}"]`);
  const viewport = studioViewport.getBoundingClientRect();
  const bounds = region.getBoundingClientRect();
  const horizontalInset = narrow.matches ? -parseFloat(getComputedStyle(studioCanvas).columnGap)
    : (bounds.width - viewport.width) / 2;
  studioViewport.scrollTo({
    left: studioViewport.scrollLeft + bounds.left - viewport.left + horizontalInset,
    top: studioViewport.scrollTop + bounds.top - viewport.top + (bounds.height - viewport.height) / 2
  });
  for (const image of region.querySelectorAll("img")) image.loading = "eager";
  wrapStudioScroll();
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

function restoreFromStudioWall(focus) {
  const position = history.state?.studioReturn;
  if (!position) return false;
  for (const [index, page] of [...pages.querySelectorAll(".editorial-overview")].entries()) {
    page.scrollTop = position.scroll[index] ?? 0;
  }
  if (!focus) return true;
  const link = [...work.querySelectorAll("[data-studio-wall]")].find(link => !link.hidden && link.hash === position.anchor);
  (link || returnLink).focus({ preventScroll: true });
  return true;
}

function openStudioWall(link, territory) {
  if (motion || drag || readerReveal) return;
  const scroll = [...pages.querySelectorAll(".editorial-overview")].map(page => page.scrollTop);
  history.replaceState({ ...history.state, studioReturn: { anchor: link.hash, scroll } }, "");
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

studioViewport.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch" || event.button !== 0 || !event.isPrimary) return;
  studioDrag = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    left: studioViewport.scrollLeft, top: studioViewport.scrollTop
  };
  studioViewport.setPointerCapture(event.pointerId);
  studioViewport.dataset.dragging = "";
});

studioViewport.addEventListener("pointermove", event => {
  if (studioDrag?.id !== event.pointerId) return;
  studioViewport.scrollTo(
    studioDrag.left + studioDrag.x - event.clientX,
    studioDrag.top + studioDrag.y - event.clientY
  );
  wrapStudioScroll();
});

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  studioViewport.addEventListener(type, event => {
    if (studioDrag?.id !== event.pointerId) return;
    studioDrag = null;
    delete studioViewport.dataset.dragging;
  });
}
