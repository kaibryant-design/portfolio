const stackReader = document.querySelector("#stack-reader");
const readerLens = document.querySelector("body > .viewport-lens");
const touchStackViewport = matchMedia("(hover: none) and (pointer: coarse)");
let readerLensFrame = 0;
let stackEntries = [];
let stackFrame = 0;
let stackScrollPosition = 0;
let stackPlayback = null;
let stackViewportHeight = 0;
let stackViewportWidth = 0;
let stackViewportSample = 0;
let stackViewportChangedAt = -Infinity;
let stackViewportTimer = 0;
let stackGestureStart = 0;
let stackTouchGesture = false;
let stackTouchActive = false;
let stackScrollStop = null;
let stackWheel = null;

const stackSpreadSize = new ResizeObserver(entries => {
  for (const { target, borderBoxSize } of entries) {
    target.style.setProperty("--stack-spread-height", `${borderBoxSize[0].blockSize}px`);
  }
  scheduleStackReader();
  scheduleReaderLens();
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
  clearTimeout(stackViewportTimer);
  readerLensFrame = 0;
  readerLens.style.removeProperty("--reader-art-mask");
  stackFrame = 0;
  stackViewportWidth = 0;
  stackWheel = null;
  stackSpreadSize.disconnect();
  stackPlayback?.shade.cancel();
  stackPlayback?.animation.cancel();
  setStackStop(null);
  stackPlayback = null;
  work.classList.remove("stack-reader-locked");
  clearReaderPreviews();
  stackEntries = [];
  stackReader.replaceChildren();
}

function sampleStackViewport() {
  const viewport = window.visualViewport;
  if (viewport && Math.abs(viewport.scale - 1) > .01) return;
  let height = Math.round(viewport?.height || window.innerHeight);
  if (touchStackViewport.matches) {
    const width = window.innerWidth;
    if (stackViewportWidth === width && stackViewportSample) return;
    stackViewportWidth = width;
    // Measure the large viewport once at this width. Browser bars may
    // crop the sheet later without changing its layout or stack boundary.
    const fullHeight = parseFloat(getComputedStyle(stackReader, "::before").height);
    if (Number.isFinite(fullHeight)) height = Math.max(height, Math.round(fullHeight));
  }
  // Ignore one-pixel changes from the browser chrome's fractional resize.
  if (height && Math.abs(stackViewportSample - height) >= 2) {
    stackViewportSample = height;
    stackViewportChangedAt = performance.now();
  }
}

function syncStackViewport() {
  if (work.hidden || !stackViewportSample || stackViewportHeight === stackViewportSample) return;
  stackViewportHeight = stackViewportSample;
  work.style.setProperty("--stack-visible-height", `${stackViewportHeight}px`);
}

function handleStackViewportResize() {
  if (work.hidden) return;
  if (touchStackViewport.matches && stackViewportWidth === window.innerWidth) return;
  sampleStackViewport();
  scheduleReaderLens();
  if (stackPlayback || stackViewportHeight === stackViewportSample) return;
  clearTimeout(stackViewportTimer);
  if (stackScrollStop) {
    // Apply the final height once the browser bar stops moving.
    stackViewportTimer = setTimeout(() => {
      if (work.hidden || stackPlayback) return;
      syncStackViewport();
      updateStackReader();
      scheduleReaderLens();
    }, 75);
  } else {
    syncStackViewport();
    scheduleStackReader();
  }
}

function scheduleStackReader() {
  if (!stackFrame && stackEntries.length && !work.hidden && !readerReveal) {
    stackFrame = requestAnimationFrame(updateStackReader);
  }
}

function stackBoundary({ stage, spread }) {
  const start = stackReader.offsetTop + stage.parentElement.offsetTop + stage.offsetTop;
  return { start, end: start + stage.offsetHeight - spread.offsetHeight };
}

function updateStackReader() {
  stackFrame = 0;
  if (work.hidden) return;
  const pin = stackPlayback?.pin ?? stackScrollStop;
  if (pin) scrollToStackPin(pin);
  stackScrollPosition = window.scrollY;
  if (stackPlayback) return;
  for (const entry of stackEntries) {
    const { start, end } = stackBoundary(entry);
    entry.spread.toggleAttribute("data-stack-waiting", stackScrollPosition < (start + end) / 2);
  }
}

function seekStackReader(top) {
  window.scrollTo({ top, behavior: "instant" });
  stackScrollPosition = window.scrollY;
}

function scrollToStackPin({ entry, atEnd }) {
  const { start, end } = stackBoundary(entry);
  const top = atEnd ? end : start;
  if (Math.abs(window.scrollY - top) >= 1.5) seekStackReader(top);
}

function setStackStop(pin) {
  stackScrollStop = pin;
  work.classList.toggle("stack-reader-parked", Boolean(pin));
}

async function settleStackViewport(playback) {
  sampleStackViewport();
  const deadline = performance.now() + 150;
  while (stackViewportHeight !== stackViewportSample && stackPlayback === playback &&
      performance.now() < Math.min(deadline, stackViewportChangedAt + 75)) {
    await new Promise(resolve => requestAnimationFrame(resolve));
    sampleStackViewport();
  }
  if (stackPlayback === playback) syncStackViewport();
}

async function playStackBoundary(entry, direction) {
  if (stackPlayback || work.hidden || readerReveal) return;
  const { spread, outgoing } = entry;
  const forward = direction > 0;
  const pin = { entry, atEnd: !forward };

  clearTimeout(stackViewportTimer);
  work.classList.add("stack-reader-locked");
  setStackStop(null);
  scrollToStackPin(pin);
  updateStackReader();

  spread.removeAttribute("data-stack-waiting");
  const animation = animatePaperStack(spread, {
    returning: !forward, duration: paperStackDuration
  });
  const shade = outgoing.animate([
    { "--stack-sheet-light": 1, offset: 0, easing: "ease-in" },
    { "--stack-sheet-light": .724, offset: .49, easing: "ease-out" },
    { "--stack-sheet-light": .796, offset: .73 },
    { "--stack-sheet-light": 1, offset: 1 }
  ], { duration: paperStackDuration, direction: forward ? "normal" : "reverse", fill: "both" });

  const playback = { animation, shade, pin };
  stackPlayback = playback;
  try {
    await Promise.all([animation.finished, shade.finished]);
  } catch (error) {
    if (error.name !== "AbortError") console.warn("Could not land the project sheet.", error);
  } finally {
    if (stackPlayback === playback) {
      shade.cancel();
      spread.toggleAttribute("data-stack-waiting", !forward);
      animation.cancel();
      playback.pin = { entry, atEnd: forward };
      await settleStackViewport(playback);
      if (stackPlayback === playback) {
        scrollToStackPin(playback.pin);
        // Stop touch momentum, but let a continuous wheel stream resume on landing.
        if (stackTouchGesture) setStackStop(playback.pin);
        stackPlayback = null;
        work.classList.remove("stack-reader-locked");
        scheduleReaderLens();
      }
    }
  }
}

function beginStackGesture(touch = false) {
  if (stackPlayback) return;
  stackWheel = null;
  stackGestureStart = stackScrollPosition;
  stackTouchGesture = touch;
  setStackStop(null);
}

window.addEventListener("touchstart", event => {
  stackTouchActive = event.touches.length === 1;
  if (stackTouchActive) beginStackGesture(true);
}, { passive: true });
function endStackTouch() {
  stackTouchActive = false;
}
window.addEventListener("touchend", endStackTouch, { passive: true });
window.addEventListener("touchcancel", endStackTouch, { passive: true });
work.addEventListener("wheel", event => {
  if (event.ctrlKey || event.metaKey || !event.deltaY) return;
  if (readerReveal || !stackEntries.length) return;
  if (stackPlayback) {
    stackWheel = null;
    event.preventDefault();
    return;
  }

  const now = performance.now();
  const direction = Math.sign(event.deltaY);
  if (!stackWheel || direction !== stackWheel.direction || now - stackWheel.last > 150) {
    beginStackGesture();
    stackWheel = { direction, last: now };
  }
  stackWheel.last = now;
  const hold = stackScrollStop?.wheel;
  if (!hold) return;

  // A trackpad keeps emitting smaller deltas after release. Only count
  // sustained pressure or a renewed push while the last spread is held.
  event.preventDefault();
  const delta = Math.abs(event.deltaY);
  if (delta < hold.peak * .75) {
    hold.peak = delta;
    hold.since = now;
    hold.distance = 0;
  }
  hold.peak = Math.max(hold.peak, delta);
  hold.distance += delta;
  // Release steady input sooner, keeping the longer check for fading swipes.
  const steady = delta >= hold.peak * .9;
  if (now - hold.since >= (steady ? 90 : 120) && hold.distance >= (steady ? 50 : 60)) {
    playStackBoundary(stackScrollStop.entry, direction);
  }
}, { passive: false });
work.addEventListener("touchmove", event => {
  if (event.cancelable && event.touches.length === 1 && (stackPlayback || stackScrollStop)) {
    event.preventDefault();
  }
}, { passive: false });
window.addEventListener("keydown", () => {
  if (!stackPlayback) beginStackGesture();
});

function handleStackScroll() {
  scheduleReaderLens();
  if (work.hidden || readerReveal || !stackEntries.length) return;
  const top = window.scrollY;
  const pin = stackPlayback?.pin ?? stackScrollStop;
  if (pin) {
    scrollToStackPin(pin);
    return;
  }

  const previous = stackScrollPosition;
  stackScrollPosition = top;
  if (top === previous) return;
  const forward = top > previous;
  const entries = forward ? stackEntries : [...stackEntries].reverse();
  for (const entry of entries) {
    const { start, end } = stackBoundary(entry);
    const edge = forward ? start : end;
    // Weight the chapter being left. Its first or last spread stays sticky
    // through this travel, so a sustained scroll can cross without a pause.
    const chapter = forward ? entry.outgoing.parentElement : entry.stage.parentElement;
    const short = chapter.childElementCount === 2;
    const approaching = stackTouchGesture && !(short && stackTouchActive) &&
      (forward ? stackGestureStart < edge - 2 : stackGestureStart > edge + 2);
    if (approaching && (forward ? previous < edge && top >= edge - .5 : previous > edge && top <= edge + .5)) {
      setStackStop({ entry, atEnd: !forward });
      scrollToStackPin(stackScrollStop);
      return;
    }

    // Stay below the midpoint used by updateStackReader to restore a sheet.
    const travel = end - start;
    const resistance = short ? Math.min(350, travel * .48)
      : stackTouchGesture ? Math.min(110, travel * .3) : 8;
    const threshold = forward ? start + resistance : end - resistance;
    if (forward ? previous < threshold && top >= threshold : previous > threshold && top <= threshold) {
      const wheelCrossing = short && stackWheel?.direction === (forward ? 1 : -1) &&
        performance.now() - stackWheel.last < 150 &&
        (forward ? stackGestureStart < edge - 2 : stackGestureStart > edge + 2);
      if (approaching || wheelCrossing) {
        const wheel = wheelCrossing ? { peak: 0, since: performance.now(), distance: 0 } : null;
        setStackStop({ entry, atEnd: !forward, wheel });
        scrollToStackPin(stackScrollStop);
      } else {
        playStackBoundary(entry, forward ? 1 : -1);
      }
      return;
    }
  }
}

function renderStackReader(project, sheetIndex, { focus, restoreStudioOrigin, entering }) {
  clearStackReader();
  sampleStackViewport();
  syncStackViewport();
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
    if (id) chapter.dataset.chapter = id;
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
    // WebKit can report a temporary sticky offset while the cover is loading.
    const top = origin?.stackScroll ?? (sheetIndex === 0 ? 0 : stackReaderTop(destination));
    if (top) window.scrollTo({ top, behavior: "instant" });
  }
  updateStackReader();
  beginStackGesture();
  scheduleReaderLens();

  if (focus) {
    const originLink = origin && [...stackReader.querySelectorAll("[data-studio-wall]")]
      .find(link => link.hash === origin.anchor);
    (originLink || readerTitle).focus({ preventScroll: true });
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
window.addEventListener("resize", handleStackViewportResize);
window.visualViewport?.addEventListener("resize", handleStackViewportResize);
stackReader.addEventListener("load", scheduleReaderLens, true);
