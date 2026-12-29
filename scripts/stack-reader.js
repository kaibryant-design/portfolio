const stackReader = document.querySelector("#stack-reader");
const readerLens = document.querySelector("body > .viewport-lens");
let readerLensFrame = 0;
let stackEntries = [];
let stackFrame = 0;
let stackScrollPosition = 0;
let stackPlayback = null;
let stackGesture = 0;
let stackGestureStart = 0;
let stackTouchGesture = false;
let stackTouching = false;
let lastStackWheel = -Infinity;
let stackScrollStop = null;

const stackSpreadSize = new ResizeObserver(entries => {
  for (const { target, borderBoxSize } of entries) {
    target.style.setProperty("--stack-spread-height", `${borderBoxSize[0].blockSize}px`);
  }
  scheduleStackReader();
});

function scheduleReaderLens() {
  if (!readerLensFrame && !work.hidden && !readerReveal && !stackPlayback) {
    readerLensFrame = requestAnimationFrame(updateReaderLens);
  }
}

function updateReaderLens() {
  readerLensFrame = 0;
  if (work.hidden || readerReveal || stackPlayback) return;
  const regions = [];
  let visibleBands = [{ top: 0, bottom: innerHeight }];
  // The sheets are full width. A later sheet covers the same vertical band
  // on every sheet below it, including portions held behind a stack landing.
  for (const spread of [...stackReader.querySelectorAll(".stack-reader-spread:not([data-stack-waiting])")].reverse()) {
    if (!visibleBands.length) break;
    const bounds = spread.getBoundingClientRect();
    const bands = visibleBands.map(band => ({
      top: Math.max(band.top, bounds.top), bottom: Math.min(band.bottom, bounds.bottom)
    })).filter(band => band.bottom > band.top);
    if (!bands.length) continue;

    for (const image of spread.querySelectorAll("img:not([hidden]):not([data-artwork-pending])")) {
      if (!image.naturalWidth) continue;
      const rect = image.getBoundingClientRect();
      const crop = image.closest("figure, .project-page").getBoundingClientRect();
      const left = Math.max(0, rect.left, crop.left);
      const right = Math.min(innerWidth, rect.right, crop.right);
      if (right <= left) continue;
      for (const band of bands) {
        const top = Math.max(band.top, rect.top, crop.top);
        const bottom = Math.min(band.bottom, rect.bottom, crop.bottom);
        if (bottom > top) regions.push(`M${left} ${top}H${right}V${bottom}H${left}Z`);
      }
    }

    visibleBands = visibleBands.flatMap(band => [
      { top: band.top, bottom: Math.min(band.bottom, bounds.top) },
      { top: Math.max(band.top, bounds.bottom), bottom: band.bottom }
    ]).filter(band => band.bottom > band.top);
  }
  const size = readerLens.getBoundingClientRect();
  const artMask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size.width} ${size.height}">` +
    `<path fill="white" d="${regions.join(" ")}"/></svg>`;
  readerLens.style.setProperty("--reader-art-mask", `url("data:image/svg+xml,${encodeURIComponent(artMask)}")`);
}

function clearStackReader() {
  cancelAnimationFrame(stackFrame);
  cancelAnimationFrame(readerLensFrame);
  readerLensFrame = 0;
  readerLens.style.removeProperty("--reader-art-mask");
  stackFrame = 0;
  stackSpreadSize.disconnect();
  stackPlayback?.shade.cancel();
  stackPlayback?.animation.cancel();
  stackScrollStop = null;
  stackPlayback = null;
  setStackScrollLocked(false);
  clearReaderPreviews();
  stackEntries = [];
  stackReader.replaceChildren();
}

function scheduleStackReader() {
  if (!stackFrame && stackEntries.length && !work.hidden && !readerReveal && !stackPlayback) {
    stackFrame = requestAnimationFrame(updateStackReader);
  }
}

function stackBoundary({ stage, spread }) {
  const start = stage.getBoundingClientRect().top + window.scrollY;
  return { start, end: start + stage.offsetHeight - spread.offsetHeight };
}

function updateStackReader() {
  stackFrame = 0;
  stackScrollPosition = window.scrollY;
  if (work.hidden || stackPlayback) return;
  for (const entry of stackEntries) {
    const { start, end } = stackBoundary(entry);
    entry.spread.toggleAttribute("data-stack-waiting", stackScrollPosition < (start + end) / 2);
  }
}

function seekStackReader(top) {
  window.scrollTo({ top, behavior: "instant" });
  stackScrollPosition = window.scrollY;
}

function blockStackWheel(event) {
  if (!event.ctrlKey && !event.metaKey) event.preventDefault();
}

function setStackScrollLocked(locked) {
  work.classList.toggle("stack-reader-locked", locked);
  if (locked) window.addEventListener("wheel", blockStackWheel, { passive: false });
  else window.removeEventListener("wheel", blockStackWheel);
}

async function playStackBoundary(entry, direction) {
  if (stackPlayback || work.hidden || readerReveal) return;
  const { spread, outgoing } = entry;
  const { start, end } = stackBoundary(entry);
  const forward = direction > 0;

  setStackScrollLocked(true);
  seekStackReader(forward ? start : end);
  updateStackReader();

  spread.removeAttribute("data-stack-waiting");
  const animation = animatePaperStack(spread, {
    returning: !forward, duration: paperStackDuration
  });
  const shade = outgoing.animate([
    { "--stack-art-light": 1, offset: 0, easing: "ease-in" },
    { "--stack-art-light": .724, offset: .49, easing: "ease-out" },
    { "--stack-art-light": .796, offset: .73 },
    { "--stack-art-light": 1, offset: 1 }
  ], { duration: paperStackDuration, direction: forward ? "normal" : "reverse", fill: "both" });

  const playback = { animation, shade, top: stackScrollPosition };
  stackPlayback = playback;
  try {
    await Promise.all([animation.finished, shade.finished]);
  } catch (error) {
    if (error.name !== "AbortError") console.warn("Could not land the project sheet.", error);
  } finally {
    if (stackPlayback === playback) {
      stackPlayback = null;
      shade.cancel();
      spread.toggleAttribute("data-stack-waiting", !forward);
      animation.cancel();
      const destination = stackBoundary(entry);
      seekStackReader(forward ? destination.end : destination.start);
      if (stackTouchGesture) holdStackScroll();
      setStackScrollLocked(false);
      scheduleReaderLens();
    }
  }
}

function holdStackScroll() {
  stackScrollStop = { top: stackScrollPosition, gesture: stackGesture, time: performance.now() };
}

function beginStackGesture(touch = false) {
  stackGesture++;
  stackGestureStart = window.scrollY;
  stackTouchGesture = touch;
  stackScrollStop = null;
}

window.addEventListener("touchstart", () => {
  stackTouching = true;
  beginStackGesture(true);
}, { passive: true });
for (const type of ["touchend", "touchcancel"]) {
  window.addEventListener(type, event => { stackTouching = event.touches.length > 0; }, { passive: true });
}
window.addEventListener("wheel", event => {
  if (event.ctrlKey || event.metaKey || !event.deltaY) return;
  if (event.timeStamp - lastStackWheel > 120) beginStackGesture();
  lastStackWheel = event.timeStamp;
}, { passive: true });
window.addEventListener("keydown", () => {
  if (!stackPlayback) beginStackGesture();
});

function handleStackScroll() {
  scheduleReaderLens();
  if (work.hidden || readerReveal || !stackEntries.length) return;
  const top = window.scrollY;
  if (stackPlayback) {
    if (Math.abs(top - stackPlayback.top) > .5) seekStackReader(stackPlayback.top);
    return;
  }

  if (stackScrollStop) {
    const stop = stackScrollStop;
    const sameGesture = stop.gesture === stackGesture;
    const recentInput = stackTouching || performance.now() - lastStackWheel < 120 ||
      performance.now() - stop.time < 260;
    if (sameGesture && recentInput) {
      if (Math.abs(top - stop.top) > .5) seekStackReader(stop.top);
      return;
    }
    stackScrollStop = null;
  }

  const previous = stackScrollPosition;
  stackScrollPosition = top;
  if (top === previous) return;
  const forward = top > previous;
  const entries = forward ? stackEntries : [...stackEntries].reverse();
  for (const entry of entries) {
    const { start, end } = stackBoundary(entry);
    // Give the sticky sheet a small amount of travel before the landing commits.
    const resistance = stackTouchGesture ? Math.min(110, (end - start) * .3) : Math.min(60, (end - start) * .2);
    const threshold = forward ? start + resistance : end - resistance;
    if (forward ? previous < threshold && top >= threshold : previous > threshold && top <= threshold) {
      const edge = forward ? start : end;
      if (stackTouchGesture && (forward ? stackGestureStart < edge - 2 : stackGestureStart > edge + 2)) {
        // Finish arriving at the boundary before a continuing gesture can turn it.
        seekStackReader(edge);
        holdStackScroll();
      } else {
        playStackBoundary(entry, forward ? 1 : -1);
      }
      return;
    }
  }
}

function renderStackReader(project, sheetIndex, { focus, restoreStudioOrigin, entering }) {
  clearStackReader();
  const motionEnabled = !reduceMotion.matches && typeof stackReader.animate === "function";
  stackReader.toggleAttribute("data-motion", motionEnabled);

  const chapters = [{ sheets: [] }];
  for (const [index, sheet] of readerSheets.entries()) {
    const chapter = chapters.at(-1);
    if (sheet.chapter && chapter.id !== sheet.chapter) {
      chapters.push({ id: sheet.chapter, sheets: [] });
    }
    chapters.at(-1).sheets.push({ sheet, index });
  }

  let destination;
  let storyStart;
  const elements = chapters.map(({ id, sheets }, chapterIndex) => {
    const chapter = document.createElement("section");
    chapter.className = "stack-reader-chapter";
    const fullWidth = Boolean(sheets[0].sheet.fullWidth);
    chapter.setAttribute("aria-label", fullWidth ? sheets[0].sheet.title :
      project.caseStudies?.find(study => study.approach.studioTerritory === id)?.intro.title ?? project.title);

    const columns = fullWidth ? 1 : pageCount();
    for (let index = 0; index < sheets.length; index += columns) {
      const spread = document.createElement("div");
      spread.className = "stack-reader-spread";
      spread.classList.toggle("stack-reader-single", fullWidth);
      for (const item of sheets.slice(index, index + columns)) {
        const page = makePage(item.sheet);
        if (!reduceMotion.matches && (item.sheet.videoSource || item.sheet.previewFrames?.length)) {
          observeReaderPreview(page, item.sheet);
        }
        for (const image of page.querySelectorAll("img")) {
          image.decoding = "async";
          if (chapterIndex || index) image.loading = "lazy";
        }
        spread.append(page);
        if (item.index === sheetIndex) destination = spread;
      }

      if (motionEnabled && chapterIndex && index === 0) {
        const stage = document.createElement("div");
        stage.className = "stack-reader-entry";
        stage.append(spread);
        chapter.append(stage);
        spread.setAttribute("data-stack-waiting", "");
        stackEntries.push({ stage, spread });
      } else {
        chapter.append(spread);
      }
    }

    if (motionEnabled && chapterIndex < chapters.length - 1) {
      chapter.classList.add("stack-reader-outgoing");
      const lastSpread = chapter.lastElementChild;
      lastSpread.classList.add("stack-reader-hold");
      stackSpreadSize.observe(lastSpread, { box: "border-box" });
    }
    if (chapterIndex === 1) storyStart = chapter.firstElementChild;
    if (chapters.length === 1) storyStart = chapter.children[Math.ceil(2 / pageCount())] || chapter.lastElementChild;
    return chapter;
  });

  stackReader.append(...elements);
  for (const entry of stackEntries) {
    entry.outgoing = entry.stage.parentElement.previousElementSibling.lastElementChild;
  }

  const storyButton = stackReader.querySelector("button[data-page-turn]");
  if (storyButton && storyStart) {
    storyButton.addEventListener("click", () => {
      beginStackGesture();
      const entry = stackEntries.find(item => item.stage === storyStart);
      if (entry && window.scrollY < stackBoundary(entry).end - .5) {
        playStackBoundary(entry, 1);
      } else if (!stackPlayback) {
        seekStackReader(stackReaderTop(storyStart));
        updateStackReader();
      }
    });
  }

  const origin = restoreStudioOrigin ? history.state?.studioReturn : null;
  if (!entering) {
    window.scrollTo({ top: 0, behavior: "instant" });
    window.scrollTo({ top: origin?.stackScroll ?? stackReaderTop(destination), behavior: "instant" });
  }
  updateStackReader();
  scheduleReaderLens();

  if (focus) {
    const originLink = origin && [...stackReader.querySelectorAll("[data-studio-wall]")]
      .find(link => link.hash === origin.anchor);
    (originLink || returnLink).focus({ preventScroll: true });
  }
}

function stackReaderTop(spread) {
  if (!spread) return 0;
  const stage = spread.closest(".stack-reader-entry");
  if (stage) {
    return stage.getBoundingClientRect().top + window.scrollY + stage.offsetHeight -
      stage.firstElementChild.offsetHeight;
  }
  return spread.offsetTop + spread.closest(".stack-reader-chapter").offsetTop;
}

window.addEventListener("scroll", handleStackScroll, { passive: true });
window.addEventListener("resize", scheduleStackReader);
window.addEventListener("resize", scheduleReaderLens);
stackReader.addEventListener("load", scheduleReaderLens, true);
