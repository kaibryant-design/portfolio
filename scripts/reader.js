const binder = document.querySelector("#binder");
const pages = document.querySelector("#pages");
const sheetLayer = document.querySelector("#sheet-layer");
const cover = document.querySelector("#open-binder");
const work = document.querySelector("#work");
const home = document.querySelector("#home");
const indexView = document.querySelector("#project-index");
const header = document.querySelector(".site-header");
const homeLink = header.querySelector(".wordmark");
const projectsLink = header.querySelector('.navigation a[href="#index"]');
const readerBar = document.querySelector("#reader-bar");
const previewToggle = document.querySelector("#reader-preview-toggle");
const returnLink = document.querySelector("#reader-back");
const readerTitle = document.querySelector("#reader-title");
const announcement = document.querySelector("#book-announcement");
const infoDialog = document.querySelector("#info-dialog");
const infoTitle = document.querySelector("#info-title");
const infoContent = document.querySelector("#info-content");
const pageTemplate = document.querySelector("#project-page-template");
const narrow = matchMedia("(max-width: 660px)");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const overviewSize = new ResizeObserver(() => {
  for (const overview of pages.querySelectorAll(".editorial-overview")) {
    overview.toggleAttribute("data-overflow", overview.scrollHeight > overview.clientHeight);
  }
});

let currentPage = 0;
let showingBook = false;
let currentProject = null;
let readerSheets = [];
let readerReveal = null;
let readerCoverPreview = null;
let pausedReaderCover = null;
let indexEntry = null;
let motion = null;
let drag = null;
let swipe = null;
let readerWheel = null;
const nearbyArtwork = new Map();
let curl = null;
let suppressPageClick = false;

function pageCount() { return narrow.matches ? 1 : 2; }
function bookPages() { return currentProject ? readerSheets : projects; }

function startOfSpread(index) {
  return Math.floor(Math.max(0, Math.min(bookPages().length - 1, index)) / pageCount()) * pageCount();
}

function workHash(index) { return `#work/${index + 1}`; }
function caseHash(project) { return `#project/${project.id}`; }
function readerHash(project, index) {
  const sheet = readerSheets[index];
  if (sheet.previewId) {
    const image = narrow.matches && sheet.kind === "art" ? "/image" : "";
    return `${caseHash(project)}/preview/${sheet.previewId}${image}`;
  }
  const page = readerSheets.slice(0, index + 1).filter(item => !item.previewId).length;
  return caseHash(project) + (page > 1 ? `/${page}` : "");
}

function readerRouteIndex(page, previewId, previewImage) {
  if (previewId) {
    const kind = previewImage ? "art" : "editorial";
    return readerSheets.findIndex(sheet => sheet.previewId === previewId && sheet.kind === kind);
  }
  // Numbered links refer to the original sheets, so bookmarks still open the same case studies.
  const numberedSheets = readerSheets.filter(sheet => !sheet.previewId);
  const sheet = numberedSheets[Math.max(0, Math.min(numberedSheets.length - 1, Number(page ?? 1) - 1))];
  return readerSheets.indexOf(sheet);
}

function numberFigures(figures, folder, slot) {
  return figures?.map((figure, index) => ({
    ...figure, source: figure.source ?? projectArtwork(folder, `${slot}-${String(index + 1).padStart(2, "0")}`)
  }));
}

function makeReaderSheets(project) {
  const { folder } = project;
  const [x] = project.position.split(" ");
  const details = project.caseStudies?.flatMap((caseStudy, index) => {
    const { preview, intro, approach, layout, introOnRight = index % 4 >= 2,
      coverArtOnLeft = index % 2 === 1 } = caseStudy;
    const previewId = approach.studioTerritory;
    const caseFolder = `${folder}/${previewId}`;
    const introSheet = { kind: "editorial", caseLayout: "intro", layout, ...intro,
      figures: numberFigures(intro.figures, caseFolder, "intro") };
    const approachSheet = { kind: "editorial", caseLayout: "approach", layout, ...approach,
      figures: numberFigures(approach.figures, caseFolder, "approach") };
    const story = introOnRight && !narrow.matches ? [approachSheet, introSheet] : [introSheet, approachSheet];
    if (!preview) return story;

    const { title, context, contextSource, role, featured } = preview;
    const metadata = [
      { label: "Brand", value: context, source: contextSource },
      { label: "My role", value: role },
      { label: "Work featured", value: featured }
    ];
    const coverCopy = { kind: "editorial", caseLayout: "preview", previewId, title, metadata,
      previewInset: projectArtwork(caseFolder, "preview-inset") };
    const coverArt = { kind: "art", previewId, title: `${title} email preview`,
      source: projectArtwork(caseFolder, "preview"), image: "", position: "50% 50%", alt: `${title} email design`,
      videoSource: preview.motion ? projectArtwork(caseFolder, "preview", "mp4") : null };
    const cover = coverArtOnLeft && !narrow.matches ? [coverArt, coverCopy] : [coverCopy, coverArt];
    return [...cover, ...story];
  }) ?? [
    { ...project, kind: "art", title: "The detail", position: `${x} 66%`, zoom: true,
      source: projectArtwork(folder, "detail") },
    { kind: "editorial", title: "What stands out", copy: project.note,
      detailSource: projectArtwork(folder, "detail-inset"), detailImage: project.image, detailPosition: project.position }
  ];
  if (project.studioWallPreview) {
    const { figures: artwork, ...copy } = project.studioWallPreview;
    const figures = numberFigures(artwork, `${folder}/closing`, "image");
    details.push({
      kind: "editorial", caseLayout: "intro", layout: "collection", studioWallCta: true,
      ...copy, figures: narrow.matches ? figures : undefined
    });
    if (!narrow.matches) {
      details.push({
        kind: "editorial", caseLayout: "approach", layout: "collection",
        title: "Studio Wall preview", figures
      });
    }
  }
  return [
    { ...project, ...project.cover, kind: "art", source: projectArtwork(folder, "cover") },
    { kind: "editorial", title: project.title, copy: project.summary,
      detailSource: projectArtwork(folder, "overview"), detailImage: project.image,
      detailPosition: `${x} 66%`, readStory: true, ...project.overview },
    ...details
  ];
}

function visibleProjects(index = currentPage) {
  return bookPages().slice(index, index + pageCount());
}

function turnTarget(direction, index = currentPage) { return index + direction * pageCount(); }
function isPastBookEnd(direction, index = currentPage) {
  const target = turnTarget(direction, index);
  return target < 0 || target >= bookPages().length;
}

function makeEditorialExperience(title, entries) {
  const section = document.createElement("section");
  section.className = "editorial-experience";
  const heading = document.createElement("h3");
  heading.textContent = title;
  const list = document.createElement("ul");
  list.setAttribute("role", "list");
  list.setAttribute("aria-label", title);
  section.append(heading, list);
  for (const { year, company, type, role } of entries) {
    const row = document.createElement("li");
    row.className = "experience-row";
    const team = document.createElement("div");
    team.className = "experience-team";
    for (const [name, value, parent] of [
      ["year", year, row], ["company", company, team], ["type", `[${type}]`, team], ["role", role, row]
    ]) {
      if (!value) continue;
      const text = document.createElement("p");
      text.className = `experience-${name}`;
      text.textContent = value;
      parent.append(text);
    }
    row.insertBefore(team, row.querySelector(".experience-role"));
    list.append(row);
  }
  return section;
}

function makeCaseFigures(figures) {
  const group = document.createElement("div");
  group.className = "case-figures";
  for (const artwork of figures) {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    figure.append(image);
    setArtwork(image, artwork.source, { fallback: artwork.image, fallbackPosition: artwork.position });
    image.alt = artwork.alt;
    image.draggable = false;
    if (artwork.backdrop) image.classList.add("case-figure-backdrop");
    if (artwork.caption && !artwork.hideCaption) {
      const label = document.createElement("figcaption");
      label.textContent = artwork.caption;
      figure.prepend(label);
    }
    group.append(figure);
  }
  return group;
}

function makePreviewMetadata(entries, decoration) {
  const list = document.createElement("dl");
  list.className = "case-preview-meta";
  for (const { label, value, source } of entries) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    if (source) {
      const link = document.createElement("a");
      link.href = source;
      link.textContent = value;
      link.setAttribute("aria-label", `${value} (3D-Print Atlas)`);
      if (decoration) link.tabIndex = -1;
      description.replaceChildren(link);
    }
    list.append(term, description);
  }
  return list;
}

function makePage(project, side, { decoration = false, index = currentPage } = {}) {
  const page = pageTemplate.content.firstElementChild.cloneNode(true);
  const image = page.querySelector("img");
  const caption = page.querySelector(".page-caption");
  let surface = page;
  if (project.source || project.image) {
    image.alt = currentProject ? project.alt : "";
    if (project.zoom) image.classList.add("detail-crop");
    if (project.source) {
      setArtwork(image, project.source, { position: project.cover?.position, fallback: project.image,
        fallbackPosition: project.position });
    } else {
      setArtwork(image, project.image, { position: project.position });
    }
  } else {
    image.remove();
  }
  page.dataset.side = side;
  caption.querySelector("h2").textContent = project.title;
  const link = page.querySelector("a");
  if (project.kind === "editorial") {
    page.classList.add("reader-editorial");
    for (const text of [project.copy ?? []].flat()) {
      const copy = document.createElement("p");
      copy.className = "editorial-copy";
      copy.textContent = text;
      caption.insertBefore(copy, link);
    }
    link.remove();
    if (project.metadata) caption.append(makePreviewMetadata(project.metadata, decoration));
    if (project.readStory) {
      const read = document.createElement("button");
      read.type = "button";
      read.className = "case-link";
      read.dataset.pageTurn = "1";
      read.textContent = project.storyAction ?? "Read Full Story";
      if (decoration) read.tabIndex = -1;
      caption.append(read);
    }
    if (project.experience || project.caseLayout) {
      surface = document.createElement("div");
      surface.className = "editorial-overview";
      surface.append(caption);
      if (project.experience) {
        surface.append(makeEditorialExperience(project.experienceTitle, project.experience));
        const inset = document.createElement("img");
        inset.className = "editorial-image collection-overview-image";
        inset.alt = "Email Collection detail";
        inset.draggable = false;
        surface.append(inset);
        setArtwork(inset, project.detailSource, { fallback: "" });
      }
      if (project.caseLayout) {
        page.classList.add(`case-${project.caseLayout}`);
        if (project.layout) page.classList.add(`case-${project.layout}`);
        const figures = project.figures && makeCaseFigures(project.figures);
        if (project.caseLayout === "preview") {
          const detail = document.createElement("div");
          detail.className = "case-preview-detail";
          const inset = document.createElement("img");
          inset.alt = `${project.title} email detail`;
          inset.draggable = false;
          detail.append(inset);
          setArtwork(inset, project.previewInset, { fallback: "" });
          surface.append(detail);
        }
        if (project.impact) {
          const impact = document.createElement("p");
          impact.className = "editorial-copy case-impact";
          impact.textContent = project.impact;
          caption.append(impact);
        }
        if (project.studioTerritory || project.studioWallCta) {
          const studioLink = document.createElement("a");
          studioLink.href = project.studioTerritory ? `#studio-wall/${project.studioTerritory}` : "#studio-wall";
          studioLink.className = "case-link";
          studioLink.dataset.studioWall = "";
          studioLink.textContent = "View Studio Wall →";
          if (decoration) studioLink.tabIndex = -1;
          caption.append(studioLink);
        }
        if (figures && project.caseLayout === "intro" && project.impact) {
          const footer = document.createElement("div");
          footer.className = "case-footer";
          footer.append(figures);
          surface.append(footer);
        } else if (figures) {
          surface.append(figures);
        }
      }
      page.append(surface);
    } else {
      const detail = document.createElement("img");
      detail.className = "editorial-image";
      setArtwork(detail, project.detailSource, { fallback: project.detailImage,
        fallbackPosition: project.detailPosition });
      detail.alt = "";
      detail.draggable = false;
      page.append(detail);
    }
  } else if (project.kind === "art") {
    page.classList.add("reader-art");
    if (project.previewId) page.classList.add("case-preview-art");
    caption.classList.add("visually-hidden");
    link.remove();
    if (project.previewFrames && pausedReaderCover?.frame && !readerReveal && !reduceMotion.matches) {
      image.after(pausedReaderCover.frame.cloneNode());
    }
  } else {
    link.href = caseHash(project);
    link.setAttribute("aria-label", `View case study: ${project.title}`);
  }
  if (decoration) {
    if (caption.contains(link)) link.tabIndex = -1;
  } else {
    const directions = narrow.matches ? [-1, 1] : [side === "left" ? -1 : 1];
    for (const direction of directions) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "page-turn-zone";
      button.dataset.pageTurn = direction;
      const action = direction > 0 ? "Next" : "Previous";
      const unit = narrow.matches ? "page" : "spread";
      const pastEnd = isPastBookEnd(direction, index);
      button.setAttribute("aria-label", !currentProject && pastEnd ? "Close book" : `${action} ${unit}`);
      if (currentProject && pastEnd) {
        // Keep the touch surface available for swipes in the other direction.
        button.setAttribute("aria-disabled", "true");
        button.tabIndex = -1;
      }
      surface.insertBefore(button, caption);
    }
  }
  if (project.kind === "editorial" && !project.copy && !project.metadata) {
    page.setAttribute("aria-label", project.title);
    caption.remove();
  }
  return page;
}

function syncReaderBackContrast() {
  if (readerBar.hidden || binder.hasAttribute("data-busy")) return;
  const image = pages.firstElementChild?.querySelector(".reader-art .page-image");
  returnLink.toggleAttribute("data-on-dark", Boolean(image?.naturalWidth));
  if (!image?.naturalWidth) return;

  const art = image.getBoundingClientRect();
  const link = returnLink.getBoundingClientRect();
  if (!art.width || !link.width) return;
  const lineHeight = parseFloat(getComputedStyle(returnLink).lineHeight);
  const [x, y] = image.style.objectPosition.split(" ").map(part => parseFloat(part) / 100);
  const scale = Math.max(art.width / image.naturalWidth, art.height / image.naturalHeight);
  const left = art.left + (art.width - image.naturalWidth * scale) * x;
  const top = art.top + (art.height - image.naturalHeight * scale) * y;

  const sample = document.createElement("canvas");
  sample.width = 12;
  sample.height = 4;
  const context = sample.getContext("2d");
  if (!context) return;
  try {
    context.drawImage(image, (link.left - left) / scale,
      (link.top + (link.height - lineHeight) / 2 - top) / scale,
      link.width / scale, lineHeight / scale, 0, 0, sample.width, sample.height);
    const pixels = context.getImageData(0, 0, sample.width, sample.height).data;
    const linear = byte => byte <= 10 ? byte / 3294.6 : ((byte / 255 + .055) / 1.055) ** 2.4;
    let luminance = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      luminance += .2126 * linear(pixels[i]) + .7152 * linear(pixels[i + 1]) + .0722 * linear(pixels[i + 2]);
    }
    returnLink.toggleAttribute("data-on-dark", luminance / (sample.width * sample.height) < .179);
  } catch {
    // An unreadable image keeps the artwork's default light link.
  }
}

function makeSpread(index) {
  return visibleProjects(index).map((project, offset) =>
    makePage(project, narrow.matches || offset ? "right" : "left", { index }));
}

function renderPages(index = currentPage) {
  stopReaderCoverPreview();
  pages.replaceChildren(...makeSpread(index));
  syncRenderedPages(index);
}

function preloadNearbyArtwork(index) {
  const sources = new Set();
  if (currentProject && !narrow.matches && !reduceMotion.matches && !readerReveal) {
    for (const direction of [1, -1]) {
      if (isPastBookEnd(direction, index)) continue;
      for (const page of visibleProjects(turnTarget(direction, index))) {
        for (const source of [page.source, page.previewInset, ...(page.figures?.map(figure => figure.source) ?? [])]) {
          if (source && !unavailableArtwork.has(source)) sources.add(source);
        }
      }
    }
  }
  for (const source of nearbyArtwork.keys()) {
    if (!sources.has(source)) nearbyArtwork.delete(source);
  }
  for (const source of sources) {
    if (nearbyArtwork.has(source)) continue;
    const image = new Image();
    image.fetchPriority = "low";
    image.src = `./${source}`;
    nearbyArtwork.set(source, image);
  }
}

function syncRenderedPages(index = currentPage) {
  preloadNearbyArtwork(index);
  overviewSize.disconnect();
  syncReaderBackContrast();
  for (const box of pages.querySelectorAll(".editorial-overview, .editorial-overview > :not(.page-turn-zone)")) {
    overviewSize.observe(box);
  }
  if (readerReveal || reduceMotion.matches) return;
  for (const [offset, sheet] of visibleProjects(index).entries()) {
    if (!sheet.videoSource) continue;
    syncCaseCoverVideo(pages.children[offset], sheet.videoSource);
    return;
  }

  const frames = currentProject?.cover?.previewFrames;
  if (index !== 0 || !frames?.length) return;

  const poster = pages.querySelector(".page-image");
  if (!poster) return;
  const preview = {
    poster, frames,
    index: pausedReaderCover?.index ?? -1,
    frame: poster.parentElement.querySelector(".reader-cover-preview")
  };
  readerCoverPreview = preview;
  if (!pausedReaderCover?.manual) pausedReaderCover = null;
  mountReaderPreviewControl(poster.parentElement, Boolean(pausedReaderCover));
  if (!pausedReaderCover && !document.hidden) scheduleCoverFrame(preview, 1050);
}

function updateCaseCoverControl(video) {
  if (!pages.contains(video) || previewToggle.parentElement !== video.parentElement ||
      binder.hasAttribute("data-busy")) return;
  previewToggle.hidden = Boolean(video.error);
  updatePreviewIcon(previewToggle, video.paused);
}

function playCaseCoverVideo(video) {
  video.play().catch(() => updateCaseCoverControl(video));
}

function syncCaseCoverVideo(page, source) {
  let video = page.querySelector(".case-cover-video");
  if (!video) {
    const poster = page.querySelector(".page-image");
    if (!poster) return;
    video = document.createElement("video");
    video.className = "reader-cover-preview case-cover-video";
    video.style.objectPosition = poster.style.objectPosition;
    video.muted = video.defaultMuted = true;
    video.playsInline = true;
    video.loop = true;
    video.hidden = true;
    video.setAttribute("aria-hidden", "true");
    video.addEventListener("playing", () => { video.hidden = false; });
    video.addEventListener("error", () => { video.hidden = true; });
    for (const event of ["play", "pause", "error"]) {
      video.addEventListener(event, () => updateCaseCoverControl(video));
    }
    poster.after(video);
    video.src = `./${source}`;
  }
  mountReaderPreviewControl(page, video.paused);
  updateCaseCoverControl(video);
  if (!document.hidden && !video.hasAttribute("data-user-paused") && !video.error) {
    playCaseCoverVideo(video);
  }
}

function updatePreviewIcon(button, paused) {
  button.dataset.icon = paused ? "play" : "pause";
  button.setAttribute("aria-label", paused ? "Play preview" : "Pause preview");
}

function mountReaderPreviewControl(page, paused) {
  page.classList.add("preview-surface");
  page.append(previewToggle);
  updatePreviewIcon(previewToggle, paused);
  previewToggle.hidden = false;
}

let hoveredPreviewControl = null;
document.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;

  const surface = event.target.closest(".preview-surface");
  const control = surface?.querySelector(".cover-playback:not([hidden])");
  const poster = surface?.querySelector(".page-image");
  let next = null;
  if (control && poster) {
    const box = poster.getBoundingClientRect();
    const ratio = poster.naturalWidth / poster.naturalHeight || .8;
    const width = Math.max(box.width, box.height * ratio);
    const height = Math.max(box.height, box.width / ratio);
    const halfWidth = Math.max(22, width * .17);
    const halfHeight = Math.max(22, height * .27);
    if (Math.abs(event.clientX - box.x - box.width / 2) <= halfWidth &&
        Math.abs(event.clientY - box.y - box.height / 2) <= halfHeight) {
      next = control;
    }
  }
  if (next !== hoveredPreviewControl) {
    hoveredPreviewControl?.removeAttribute("data-near");
    next?.setAttribute("data-near", "");
    hoveredPreviewControl = next;
  }
}, { passive: true });

document.addEventListener("pointerout", event => {
  if (event.relatedTarget) return;
  hoveredPreviewControl?.removeAttribute("data-near");
  hoveredPreviewControl = null;
});

function scheduleCoverFrame(preview, delay) {
  const index = preview.index + 1 < preview.frames.length ? preview.index + 1 : -1;
  const frame = index < 0 ? null : new Image();
  if (frame) {
    frame.className = "reader-cover-preview";
    frame.alt = "";
    frame.setAttribute("aria-hidden", "true");
    frame.draggable = false;
    frame.style.objectPosition = preview.poster.style.objectPosition;
    frame.src = `./${preview.frames[index]}`;
  }

  const pending = { frame };
  preview.pending = pending;
  const decoded = frame ? frame.decode().then(() => true, () => false) : Promise.resolve(true);
  preview.timer = setTimeout(async () => {
    const ready = await decoded;
    if (preview.pending !== pending || document.hidden) return;
    if (ready) {
      preview.frame?.remove();
      if (frame) preview.poster.after(frame);
      preview.frame = frame;
    }
    preview.index = index;
    scheduleCoverFrame(preview, 800);
  }, delay);
}

function clearCoverFrameTimer(preview) {
  clearTimeout(preview.timer);
  preview.pending = null;
}

function pauseReaderCoverPreview({ manual = true } = {}) {
  const preview = readerCoverPreview;
  if (!preview || pausedReaderCover) return;
  clearCoverFrameTimer(preview);
  pausedReaderCover = { index: preview.index, frame: preview.frame, manual };
  updatePreviewIcon(previewToggle, true);
}

function resumeReaderCoverPreview(delay) {
  const preview = readerCoverPreview;
  if (!preview || !pausedReaderCover) return;
  pausedReaderCover = null;
  updatePreviewIcon(previewToggle, false);
  if (!document.hidden) scheduleCoverFrame(preview, delay);
}

function stopReaderCoverPreview({ keepPausedFrame = false } = {}) {
  previewToggle.hidden = true;
  previewToggle.removeAttribute("data-near");
  const page = previewToggle.parentElement;
  page.classList.remove("preview-surface");
  page.querySelector(".case-cover-video")?.pause();
  readerBar.append(previewToggle);
  if (!readerCoverPreview) return;
  clearCoverFrameTimer(readerCoverPreview);
  if (!keepPausedFrame || !pausedReaderCover) readerCoverPreview.frame?.remove();
  readerCoverPreview = null;
}

function announceSpread() {
  const number = Math.floor(currentPage / pageCount()) + 1;
  const total = Math.ceil(bookPages().length / pageCount());
  const label = narrow.matches ? "Page" : "Spread";
  announcement.textContent = `${label} ${number} of ${total}. ${visibleProjects().map(project => project.title).join(", ")}.`;
  document.querySelector("#reader-position").textContent = `${number} / ${total}`;
}

function finishMotion() {
  stopReaderCoverPreview();
  if (motion) {
    const pending = motion;
    motion = null;
    pending.cancel?.();
  }
  drag = null;
  swipe = null;
  curl?.destroy();
  curl = null;
  binder.removeAttribute("data-busy");
  binder.removeAttribute("data-cover-motion");
  sheetLayer.replaceChildren();
  pages.inert = false;
}

function setBookState(open, index, announce = false) {
  showingBook = open;
  currentPage = startOfSpread(index);
  binder.dataset.open = open;
  cover.hidden = open;
  pages.hidden = !open;
  if (open) renderPages();
  if (open && announce) announceSpread();
  if (!open) {
    nearbyArtwork.clear();
    announcement.textContent = "";
  }
}

function turnFrame(angle, offset) {
  return {
    offset,
    transform: `rotateY(${angle}deg)`,
    "--turn-shade": Math.abs(Math.sin(angle * Math.PI / 180))
  };
}

function runMotion(leaf, from, to, duration, done, { coverMovement } = {}) {
  if (reduceMotion.matches || typeof leaf.animate !== "function") {
    done();
    return;
  }
  const frames = [0, .25, .5, .75, 1].map(offset => turnFrame(from + (to - from) * offset, offset));
  const closing = coverMovement === "closing";
  const timing = { duration, fill: "both", easing: "cubic-bezier(.35,.04,.18,1)" };
  const animation = leaf.animate(frames, timing);
  const layout = ["translateX(-25%)", "translateX(0)"].map(transform => ({ transform }));
  const shift = coverMovement && !narrow.matches ?
    binder.animate(closing ? [...layout].reverse() : layout, timing) : null;
  const handle = { cancel() { animation.cancel(); shift?.cancel(); } };
  motion = handle;
  Promise.all([animation.finished, shift?.finished]).then(() => {
    if (motion === handle) done();
  }).catch(error => {
    if (error.name !== "AbortError") throw error;
  });
}

function bookLeaf(direction) {
  stopReaderCoverPreview({ keepPausedFrame: true });
  const leaf = document.createElement("div");
  leaf.className = "turning-sheet page-position";
  leaf.dataset.side = direction === 1 ? "right" : "left";
  sheetLayer.replaceChildren(leaf);
  binder.dataset.busy = "";
  pages.inert = true;
  return leaf;
}

function putFace(leaf, page, side) {
  const face = document.createElement("div");
  face.className = `sheet-face sheet-face--${side}`;
  face.append(page);
  leaf.append(face);
}

function focusPage(project = null) {
  const selector = project ? `[href="${caseHash(project)}"]` : ".case-link";
  (pages.querySelector(selector) || pages.querySelector('.case-link, .page-turn-zone:not([aria-disabled="true"])'))?.focus({ preventScroll: true });
}

function makeCoverLeaf(index, action) {
  const leaf = bookLeaf(1);
  binder.dataset.coverMotion = action;
  leaf.classList.add("cover-leaf");
  const coverFace = document.createElement("div");
  coverFace.className = "binder-cover";
  coverFace.append(...[...cover.children].map(child => child.cloneNode(true)));
  putFace(leaf, coverFace, "front");
  if (!narrow.matches) {
    putFace(leaf, makePage(bookPages()[index], "left", { decoration: true }), "back");
  }
  return leaf;
}

function openBook() {
  if (showingBook || motion) return;
  history.replaceState({}, "", workHash(0));
  openSpread(0, () => focusPage());
}

function openSpread(index, onOpen) {
  setBookState(true, index, true);
  const leaf = makeCoverLeaf(currentPage, "opening");
  runMotion(leaf, 0, narrow.matches ? -90 : -180, 700, () => {
    finishMotion();
    onOpen();
  }, { coverMovement: "opening" });
}

function closeBook() {
  if (!showingBook || motion || drag) return;
  const leaf = makeCoverLeaf(currentPage, "closing");
  runMotion(leaf, narrow.matches ? -90 : -180, 0, 640, () => {
    history.replaceState({}, "", "#work");
    renderRoute();
  }, { coverMovement: "closing" });
}

function prepareTurn(direction) {
  if (!showingBook || motion || drag) return null;
  if (isPastBookEnd(direction)) return null;
  const target = turnTarget(direction);

  const singlePage = narrow.matches;
  const returning = singlePage && direction < 0;
  const active = document.activeElement;
  const focusedPage = pages.contains(active) ? active : null;
  const restoreFocus = active === previewToggle ? "preview" : focusedPage?.dataset.pageTurn ?? Boolean(focusedPage);
  pauseReaderCoverPreview({ manual: false });
  const leaf = bookLeaf(singlePage ? 1 : direction);
  const movingOffset = !singlePage && direction > 0 ? 1 : 0;
  const end = singlePage ? -90 : -180 * direction;
  const outgoing = [...pages.children];
  const incoming = makeSpread(target);
  const front = returning ? incoming[0] : outgoing[movingOffset];
  const overview = front.querySelector(".editorial-overview");
  const scrollTop = overview?.scrollTop ?? 0;

  // Keep the real pages on the turning sheet and underneath it so the
  // handoff can retain their decoded images and the outgoing scroll position.
  if (returning) leaf.style.transform = `rotateY(${end}deg)`;
  else front.replaceWith(incoming[movingOffset]);
  putFace(leaf, front, "front");
  if (overview) overview.scrollTop = scrollTop;
  if (!singlePage) putFace(leaf, incoming[1 - movingOffset], "back");
  return { target, leaf, incoming, outgoing, restoreFocus, end, returning };
}

function completeTurn({ target, incoming, restoreFocus }) {
  pages.replaceChildren(...incoming);
  finishMotion();
  currentPage = target;
  history.replaceState(history.state, "", currentProject ? readerHash(currentProject, target) : workHash(target));
  syncRenderedPages();
  announceSpread();
  restorePageFocus(restoreFocus);
}

function restorePageFocus(previousFocus) {
  if (typeof previousFocus === "string") {
    const button = previousFocus === "preview"
      ? (previewToggle.hidden ? null : previewToggle)
      : pages.querySelector(`[data-page-turn="${previousFocus}"]:not([aria-disabled="true"])`);
    if (button) button.focus({ preventScroll: true });
    else focusPage();
  } else if (previousFocus) {
    focusPage();
  }
}

function waitForTurnArtwork(image) {
  return new Promise(resolve => {
    function settle() {
      // An optional image can change sources during the captured error event.
      // Wait for that fallback's load as well.
      if (image.isConnected && (!image.complete ||
          (!image.naturalWidth && image.hasAttribute("data-artwork-fallback")))) return;
      image.removeEventListener("load", settle);
      image.removeEventListener("error", settle);
      if (image.naturalWidth) image.decode().then(resolve, resolve);
      else resolve();
    }
    image.addEventListener("load", settle);
    image.addEventListener("error", settle);
    settle();
  });
}

async function turn(direction, { wheel = false } = {}) {
  if (readerReveal) return;
  if (isPastBookEnd(direction)) {
    if (!currentProject) closeBook();
    return;
  }
  const turnData = prepareTurn(direction);
  if (!turnData) return;
  const done = () => completeTurn(turnData);
  if (reduceMotion.matches) {
    playSiteCue("page-turn");
    done();
    return;
  }

  const pending = {};
  motion = pending;
  const images = new Set([...turnData.leaf.querySelectorAll("img"),
    ...turnData.incoming.flatMap(page => [...page.querySelectorAll("img")])]);
  const artwork = Promise.all([...images].map(waitForTurnArtwork));
  let deadline;
  const ready = narrow.matches ? await artwork.then(() => true) : await Promise.race([
    artwork.then(() => true),
    new Promise(resolve => { deadline = setTimeout(resolve, 120, false); })
  ]);
  clearTimeout(deadline);
  if (motion !== pending) return;
  playSiteCue("page-turn");

  // The DOM-based turn can start while late images finish loading.
  curl = ready && typeof createPageCurl === "function" ? createPageCurl(binder, turnData.leaf) : null;
  if (!curl) {
    const { leaf, end, returning } = turnData;
    runMotion(leaf, returning ? end : 0, returning ? 0 : end, wheel ? 500 : 620, done);
    return;
  }

  const turn = { ...turnData, progress: 0, grip: .06 };
  drawTurn(turn, 0);
  animateProgress(turn, Math.abs(turn.end) / 90, wheel ? 560 : 720, t => t * t * (3 - 2 * t), done);
}

function setView(view) {
  document.body.dataset.view = view;
  for (const [link, currentView] of [[homeLink, "home"], [projectsLink, "index"]]) {
    if (view === currentView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function renderRoute({
  focus = true, keepIndexVisible = false, keepIndexEntry = false,
  keepStudioWallVisible = false, restoreStudioOrigin = false
} = {}) {
  cancelStudioWallTransition();
  cancelIndexSnap();
  finishMotion();
  readerWheel = null;
  if (!keepIndexEntry) {
    indexEntry?.cancel();
    indexEntry = null;
  }
  if (!keepIndexVisible) {
    readerReveal?.cancel();
    readerReveal = null;
  }

  const hash = location.hash;
  const route = /^#project\/([^/]+)(?:\/(\d+)|\/preview\/([\w-]+)(\/image)?)?$/.exec(hash);
  const project = route && projects.find(item => item.id === route[1]);
  const priorView = document.body.dataset.view;
  const reading = Boolean(project);
  const wallTerritory = studioWallTerritory(hash);
  const readerName = project && (project.overview?.title ?? project.title);
  const browsing = hash === "#index";
  const legacy = /^#work(?:\/(\d+))?$/.exec(hash);
  const nextProject = project || null;
  if (nextProject !== currentProject) pausedReaderCover = null;
  currentProject = nextProject;
  readerSheets = project ? makeReaderSheets(project) : [];
  setView(wallTerritory ? "studio-wall" : browsing || keepIndexVisible ? "index" : reading ? "reader" : legacy ? "book" : "home");
  home.hidden = Boolean(reading || browsing || legacy || wallTerritory);
  indexView.hidden = !browsing && !keepIndexVisible;
  header.hidden = Boolean(wallTerritory || (reading && !keepIndexVisible));
  work.hidden = !reading && !legacy;
  studioWall.hidden = !wallTerritory && !keepStudioWallVisible;
  work.classList.toggle("is-reader", reading);
  readerBar.hidden = !reading;
  document.title = project ? `${readerName} — Working Drafts` :
    wallTerritory ? "Studio Wall — Working Drafts" :
    browsing ? "Project index — Working Drafts" : "Kai — Working Drafts";

  if (wallTerritory) {
    setBookState(false, 0);
    showStudioWall(wallTerritory, { focus, reposition: priorView !== "studio-wall" });
    return;
  }
  if (reading) {
    readerTitle.textContent = readerName;
    returnLink.href = history.state?.backTo || "#index";
    returnLink.textContent = returnLink.hash.startsWith("#work") ? "← Back to book" : "← Project index";
    setBookState(true, readerRouteIndex(route[2], route[3], route[4]), true);
    if (!keepIndexVisible) window.scrollTo(0, 0);
    if (restoreStudioOrigin && restoreFromStudioWall(focus)) return;
    if (focus) returnLink.focus({ preventScroll: true });
    return;
  }
  if (legacy) {
    setBookState(Boolean(legacy[1]), legacy[1] ? Number(legacy[1]) - 1 : 0);
    window.scrollTo(0, 0);
    if (focus) {
      if (showingBook) focusPage();
      else cover.focus({ preventScroll: true });
    }
    return;
  }

  setBookState(false, 0);
  if (browsing) {
    if (priorView !== "index") window.scrollTo(0, history.state?.indexScroll || 0);
    const selected = [...indexView.querySelectorAll("[data-index-project]")].find(
      link => link.dataset.indexProject === history.state?.selectedProject);
    if (focus) (selected || document.querySelector("#index-title")).focus({ preventScroll: true });
    document.dispatchEvent(new Event("indexready"));
  } else {
    window.scrollTo(0, 0);
    if (focus && priorView) document.querySelector("#home-title").focus({ preventScroll: true });
  }
}

function openProject(project) {
  if (motion || drag || readerReveal) return;
  const fromIndex = document.body.dataset.view === "index";
  if (fromIndex) playSiteCue("typewriter");
  const source = fromIndex ? indexCoverImage(project) : null;
  const imageBox = source?.getBoundingClientRect();
  const sourceBox = imageBox && imageBox.bottom > 0 && imageBox.top < innerHeight ? imageBox : null;
  const backTo = fromIndex ? "#index" : location.hash || "#index";
  if (fromIndex) {
    history.replaceState({ ...history.state, indexScroll: window.scrollY, selectedProject: project.id }, "", "#index");
  }
  history.pushState({ backTo, fromIndex: true }, "", caseHash(project));
  if (sourceBox && !reduceMotion.matches && typeof work.animate === "function") {
    expandReaderArt(sourceBox, source);
  } else {
    renderRoute();
  }
}

function closeProject() {
  if (location.hash === "#index") return;
  if (history.state?.fromIndex) history.back();
  else {
    history.replaceState({ selectedProject: currentProject?.id }, "", returnLink.getAttribute("href"));
    routeFromLocation();
  }
}

function routeFromLocation() {
  const view = document.body.dataset.view;
  const wallTerritory = studioWallTerritory();
  if (wallTerritory || view === "studio-wall" || studioWallTransition) {
    transitionStudioWall(wallTerritory);
    return;
  }
  if (!indexEntry && !readerReveal) {
    const openingIndex = view === "home" && location.hash === "#index";
    const returningHome = view === "index" && (!location.hash || location.hash === "#home");
    if (openingIndex || returningHome) {
      transitionProjectIndex(returningHome);
      return;
    }
  }
  if (location.hash === "#index" && currentProject && showingBook && !readerReveal &&
      binder.dataset.coverMotion !== "opening" && !reduceMotion.matches && typeof work.animate === "function") {
    collapseReaderArt(currentProject);
    return;
  }
  renderRoute();
}

history.scrollRestoration = "manual";
pages.addEventListener("load", event => {
  if (event.target.matches(".page-image")) syncReaderBackContrast();
}, true);
window.addEventListener("resize", syncReaderBackContrast);
cover.addEventListener("click", openBook);
pages.addEventListener("click", event => {
  const button = event.target.closest("[data-page-turn]");
  if (!button || (event.detail && suppressPageClick && button.matches(".page-turn-zone"))) return;
  turn(Number(button.dataset.pageTurn));
});

previewToggle.addEventListener("click", () => {
  const video = pages.querySelector(".case-cover-video");
  if (video) {
    if (video.paused) {
      video.removeAttribute("data-user-paused");
      playCaseCoverVideo(video);
    } else {
      video.setAttribute("data-user-paused", "");
      video.pause();
    }
    return;
  }
  if (pausedReaderCover) resumeReaderCoverPreview(100);
  else pauseReaderCoverPreview();
});

document.addEventListener("visibilitychange", () => {
  const video = pages.querySelector(".case-cover-video");
  if (video) {
    if (document.hidden) video.pause();
    else if (!binder.hasAttribute("data-busy") && !video.hasAttribute("data-user-paused") && !video.error) {
      playCaseCoverVideo(video);
    }
    return;
  }
  const preview = readerCoverPreview;
  if (!preview || pausedReaderCover) return;
  if (document.hidden) clearCoverFrameTimer(preview);
  else scheduleCoverFrame(preview, 800);
});

returnLink.addEventListener("click", event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  closeProject();
});

document.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link || event.defaultPrevented || event.button !== 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (link.hash === "#home" || link.hash === "#index") {
    event.preventDefault();
    if (location.hash !== link.hash) {
      playSiteCue("typewriter");
      if (location.hash === "#index") {
        history.replaceState({ ...history.state, indexScroll: window.scrollY }, "", "#index");
      }
      history.pushState({}, "", link.hash);
    }
    routeFromLocation();
    return;
  }
  const project = projects.find(item => caseHash(item) === link.hash);
  if (!project) return;
  event.preventDefault();
  if (infoDialog.open) infoDialog.close();
  openProject(project);
});

work.addEventListener("keydown", event => {
  if (showingBook && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    event.preventDefault();
    turn(event.key === "ArrowRight" ? 1 : -1);
  }
});

function readerIsZoomed() {
  return (window.visualViewport?.scale ?? 1) > 1.01;
}

function syncReaderZoom() {
  binder.classList.toggle("reader-zoomed", readerIsZoomed());
}

window.visualViewport?.addEventListener("resize", syncReaderZoom);
syncReaderZoom();

work.addEventListener("wheel", event => {
  if (!currentProject || !showingBook || readerReveal || work.inert ||
      event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
      readerIsZoomed() || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  const direction = Math.sign(event.deltaY);
  if (readerWheel?.direction !== direction || event.timeStamp - readerWheel.time > 170) {
    readerWheel = { direction, time: event.timeStamp, distance: 0, handled: false, scrolling: false };
  }
  readerWheel.time = event.timeStamp;
  // Consume the rest of a trackpad gesture, including any momentum during the turn.
  if (motion || drag || swipe) readerWheel.handled = true;

  const overview = event.target.closest(".editorial-overview");
  if (!readerWheel.handled && overview) {
    const remaining = direction > 0
      ? overview.scrollHeight - overview.clientHeight - overview.scrollTop
      : overview.scrollTop;
    if (remaining > 1) {
      readerWheel.scrolling = true;
      return;
    }
  }
  event.preventDefault();
  // Reaching the edge while reading must not turn the page on the same swipe.
  if (readerWheel.handled || readerWheel.scrolling) return;

  const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 18 :
    event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? work.clientHeight : 1;
  readerWheel.distance += Math.abs(event.deltaY) * unit;
  if (readerWheel.distance < 48) return;

  readerWheel.handled = true;
  if (!isPastBookEnd(direction)) turn(direction, { wheel: !narrow.matches });
}, { passive: false });

function startDrag(direction, origin, bounds) {
  const turnData = prepareTurn(direction);
  if (!turnData) return;
  const grip = (origin.y - bounds.top) / bounds.height;
  drag = { ...turnData, direction, x: origin.x, id: origin.id, progress: 0,
    travel: bounds.width * (narrow.matches ? .55 : .5),
    grip: Math.max(0, Math.min(1, grip)), triedCurl: false };
}

binder.addEventListener("pointerdown", event => {
  const vertical = Boolean(currentProject) && event.pointerType === "touch";
  if (!event.isPrimary || event.button !== 0 || !event.target.closest(".page-turn-zone") ||
      !showingBook || motion || drag || swipe || (vertical && readerIsZoomed())) return;
  suppressPageClick = false;
  const bounds = binder.getBoundingClientRect();
  const distance = event.clientX - bounds.left;
  const edge = Math.min(52, bounds.width * .16);
  const direction = distance < edge ? -1 : distance > bounds.width - edge ? 1 : 0;
  swipe = { x: event.clientX, y: event.clientY, id: event.pointerId, direction,
    singlePage: narrow.matches, vertical, verticalLocked: false, moved: false };
});

function swipeDirection(event, origin, threshold, vertical = false) {
  const x = event.clientX - origin.x;
  const y = event.clientY - origin.y;
  const distance = vertical ? y : x;
  const cross = vertical ? x : y;
  if (Math.abs(distance) < threshold || Math.abs(distance) <= Math.abs(cross) * 1.2) return 0;
  return distance < 0 ? 1 : -1;
}

window.addEventListener("pointermove", event => {
  if (swipe?.id === event.pointerId) {
    if (Math.hypot(event.clientX - swipe.x, event.clientY - swipe.y) >= 10) swipe.moved = true;
    if (swipe.vertical && swipeDirection(event, swipe, 10, true)) swipe.verticalLocked = true;
    if (swipe.verticalLocked) return;
    const direction = swipeDirection(event, swipe, 10);
    if (!direction || (!swipe.singlePage && direction !== swipe.direction) ||
        reduceMotion.matches || isPastBookEnd(direction)) return;
    startDrag(direction, swipe, binder.getBoundingClientRect());
    if (!drag) return;
    swipe = null;
    binder.setPointerCapture(event.pointerId);
  }
  if (drag?.id !== event.pointerId) return;
  const distance = (drag.x - event.clientX) * drag.direction;
  drag.progress = Math.min(1, Math.max(0, distance / drag.travel));
  const images = [...drag.leaf.querySelectorAll("img")];
  if (!drag.triedCurl && drag.progress > .012 && images.every(image => image.naturalWidth)) {
    curl = typeof createPageCurl === "function" ? createPageCurl(binder, drag.leaf) : null;
    drag.triedCurl = true;
  }
  drawTurn(drag, drag.progress);
});

function drawTurn({ leaf, end, grip, returning }, progress) {
  const sheetProgress = returning ? 1 - progress : progress;
  if (curl?.render(sheetProgress, end, grip)) return;
  const phase = sheetProgress / (Math.abs(end) / 90);
  const frame = turnFrame(end * phase, phase);
  leaf.style.transform = frame.transform;
  leaf.style.setProperty("--turn-shade", frame["--turn-shade"]);
}

function animateProgress(turnData, destination, duration, ease, done) {
  const start = performance.now();
  const distance = destination - turnData.progress;
  let frame;
  const handle = { cancel: () => cancelAnimationFrame(frame) };
  motion = handle;
  function tick(time) {
    if (motion !== handle) return;
    const elapsed = Math.max(0, Math.min(1, (time - start) / duration));
    drawTurn(turnData, turnData.progress + distance * ease(elapsed));
    if (elapsed < 1) frame = requestAnimationFrame(tick);
    else done();
  }
  frame = requestAnimationFrame(tick);
}

function settleDrag(event, cancelled = false) {
  if (swipe?.id === event.pointerId) {
    const threshold = binder.clientWidth * (swipe.singlePage ? .55 : .5) * .60;
    const vertical = swipe.vertical ? swipeDirection(event, swipe, 48, true) : 0;
    const direction = vertical || (swipe.verticalLocked ? 0 : swipeDirection(event, swipe, threshold));
    const followsEdge = vertical || swipe.singlePage || direction === swipe.direction;
    suppressPageClick = swipe.moved || Boolean(direction);
    swipe = null;
    if (!cancelled && direction && followsEdge && (!vertical || !isPastBookEnd(direction))) turn(direction);
    return;
  }
  if (drag?.id !== event.pointerId) return;
  suppressPageClick = true;
  const turnData = drag;
  drag = null;
  const commit = !cancelled && turnData.progress >= .60;
  if (commit) playSiteCue("page-turn");
  const destination = commit ? Math.abs(turnData.end) / 90 : 0;
  const duration = commit ? 430 : Math.max(250, turnData.progress * 740);
  animateProgress(turnData, destination, duration, t => 1 - Math.pow(1 - t, 3), () => {
    if (commit) completeTurn(turnData);
    else {
      pages.replaceChildren(...turnData.outgoing);
      finishMotion();
      syncRenderedPages();
      restorePageFocus(turnData.restoreFocus);
    }
  });
}

window.addEventListener("pointerup", settleDrag);
window.addEventListener("pointercancel", event => settleDrag(event, true));
binder.addEventListener("lostpointercapture", event => {
  if (event.target === binder) settleDrag(event, true);
});
window.addEventListener("hashchange", routeFromLocation);
narrow.addEventListener("change", () => renderRoute({ focus: false }));
reduceMotion.addEventListener("change", () => renderRoute({ focus: false }));

function showInfo(panel) {
  const names = { about: "About", services: "Services" };
  infoTitle.textContent = names[panel];
  infoContent.replaceChildren(document.querySelector(`#${panel}-panel`).content.cloneNode(true));
  infoDialog.showModal();
  playSiteCue("pen");
}

document.querySelectorAll("[data-panel]").forEach(button => {
  button.addEventListener("click", () => showInfo(button.dataset.panel));
});
