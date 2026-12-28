const indexList = document.querySelector("#index-list");
const indexProjectLink = document.querySelector("#index-project-link");
const heroScan = home.querySelector(".hero-scan");
const hasIndexScrollEnd = "onscrollend" in document;
let activeIndex = -1;
let indexFrame = 0;
let snapTimer = 0;
let snapFrame = 0;
let snapArmed = false;
let indexScrolled = false;
let indexScrolling = false;
let indexTouching = false;
let indexPointerDown = false;

for (const [number, project] of projects.entries()) {
  const item = document.createElement("li");
  item.className = "index-item";
  const article = document.createElement("article");
  const link = document.createElement("a");
  link.className = "index-cover";
  link.href = caseHash(project);
  link.dataset.indexProject = project.id;
  link.setAttribute("aria-label", `Read ${project.title}`);
  const coverArt = project.cover;
  link.style.setProperty("--cover-ratio", coverArt.width / coverArt.height);
  const image = document.createElement("img");
  image.addEventListener("load", () => {
    const { naturalWidth, naturalHeight } = image;
    if (!naturalWidth || !naturalHeight) return;
    image.width = naturalWidth;
    image.height = naturalHeight;
    link.style.setProperty("--cover-ratio", naturalWidth / naturalHeight);
  });
  image.alt = coverArt.alt;
  image.width = coverArt.width;
  image.height = coverArt.height;
  image.style.objectPosition = coverArt.position;
  const caption = document.createElement("div");
  caption.className = "index-caption";
  const title = document.createElement("h2");
  title.textContent = `${String(number + 1).padStart(2, "0")} ${project.title}`;
  const arrow = document.createElement("span");
  arrow.textContent = "→";
  arrow.setAttribute("aria-hidden", "true");
  caption.append(title, arrow);
  link.append(image, caption);
  article.append(link);
  item.append(article);
  indexList.append(item);
  setArtwork(image, projectArtwork(project.folder, "cover"), {
    position: coverArt.position, fallback: project.image, fallbackPosition: project.position
  });
}

function showIndexProject(position) {
  if (position === activeIndex) return;
  activeIndex = position;
  const project = projects[position];
  document.querySelector("#index-project-title").textContent = project.title;
  document.querySelector("#index-summary").textContent = project.overview?.copy ?? project.cover.alt;
  indexProjectLink.href = caseHash(project);
  indexProjectLink.setAttribute("aria-label", `Read Full Story: ${project.title}`);
}

function nearestIndexCover() {
  const focalLine = innerHeight / 2;
  let nearest = 0;
  let offset = Infinity;
  [...indexList.children].forEach((item, position) => {
    const box = item.querySelector("img").getBoundingClientRect();
    const distance = box.top + box.height / 2 - focalLine;
    if (Math.abs(distance) < Math.abs(offset)) {
      nearest = position;
      offset = distance;
    }
  });
  return { nearest, offset };
}

function previewCenteredProject() {
  showIndexProject(nearestIndexCover().nearest);
}

function canSnapIndex() {
  return document.body.dataset.view === "index" && !indexView.inert && !infoDialog.open;
}

function cancelIndexSnap() {
  clearTimeout(snapTimer);
  cancelAnimationFrame(snapFrame);
  snapArmed = indexScrolled = indexScrolling = false;
}

function armIndexSnap() {
  if (!canSnapIndex()) return;
  cancelAnimationFrame(snapFrame);
  snapArmed = true;
  scheduleIndexSnap();
}

function scheduleIndexSnap() {
  clearTimeout(snapTimer);
  if (indexScrolling || indexTouching || indexPointerDown || !snapArmed || !indexScrolled || !canSnapIndex()) return;
  snapTimer = setTimeout(() => {
    snapArmed = indexScrolled = false;
    if (!canSnapIndex()) return;

    const { offset } = nearestIndexCover();
    const scroller = document.scrollingElement;
    const from = scroller.scrollTop;
    const limit = scroller.scrollHeight - scroller.clientHeight;
    const to = Math.max(0, Math.min(limit, from + offset));
    const distance = to - from;
    if (Math.abs(distance) < 1) return;
    if (reduceMotion.matches) {
      window.scrollTo({ top: to, behavior: "instant" });
      return;
    }

    const start = performance.now();
    const duration = Math.min(500, 290 + Math.abs(distance) * .65);
    function settle(time) {
      if (!canSnapIndex()) return;
      const progress = Math.max(0, Math.min(1, (time - start) / duration));
      const ease = progress ** 2 * (3 - 2 * progress);
      window.scrollTo({ top: from + distance * ease, behavior: "instant" });
      if (progress < 1) snapFrame = requestAnimationFrame(settle);
    }
    snapFrame = requestAnimationFrame(settle);
  }, hasIndexScrollEnd ? 280 : 320);
}

function syncIndexToScroll() {
  if (indexView.hidden || indexEntry || indexFrame) return;
  indexFrame = requestAnimationFrame(() => {
    indexFrame = 0;
    if (!indexView.hidden && !indexEntry) previewCenteredProject();
  });
}

indexList.addEventListener("focusin", event => {
  const position = projects.findIndex(project => project.id === event.target.dataset.indexProject);
  if (position >= 0) showIndexProject(position);
});
window.addEventListener("scroll", () => {
  syncIndexToScroll();
  if (snapArmed) {
    indexScrolled = true;
    indexScrolling = hasIndexScrollEnd;
    scheduleIndexSnap();
  }
}, { passive: true });
if (hasIndexScrollEnd) {
  document.addEventListener("scrollend", () => {
    indexScrolling = false;
    scheduleIndexSnap();
  });
}
window.addEventListener("wheel", event => {
  if (!event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) armIndexSnap();
}, { passive: true });
window.addEventListener("pointerdown", event => {
  if (event.pointerType !== "mouse" || event.button !== 0) return;
  indexPointerDown = true;
  armIndexSnap();
}, { passive: true });
for (const event of ["pointerup", "pointercancel"]) {
  window.addEventListener(event, pointer => {
    if (pointer.pointerType !== "mouse") return;
    indexPointerDown = false;
    scheduleIndexSnap();
  }, { passive: true });
}
window.addEventListener("touchstart", () => {
  indexTouching = true;
  armIndexSnap();
}, { passive: true });
for (const event of ["touchend", "touchcancel"]) {
  window.addEventListener(event, touch => {
    indexTouching = touch.touches.length > 0;
    if (!indexTouching) scheduleIndexSnap();
  }, { passive: true });
}
window.addEventListener("keydown", event => {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) armIndexSnap();
  else if (event.key === "Tab") cancelIndexSnap();
});
window.addEventListener("blur", () => {
  indexTouching = indexPointerDown = false;
  cancelIndexSnap();
});
window.addEventListener("resize", () => {
  if (indexEntry) renderRoute();
  syncIndexToScroll();
});
document.addEventListener("indexready", syncIndexToScroll);
showIndexProject(0);

const heroLabelAlignment = new ResizeObserver(() => {
  const { left, width } = projectsLink.getBoundingClientRect();
  if (width) home.style.setProperty("--hero-nav-left", `${left}px`);
});
heroLabelAlignment.observe(header);
heroLabelAlignment.observe(projectsLink.closest(".navigation"));

function resetScanPosition() {
  heroScan.style.removeProperty("--scan-x");
  heroScan.style.removeProperty("--scan-y");
}

heroScan.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reduceMotion.matches) return;
  if (!event.target.closest(".scan-hotspot")) {
    resetScanPosition();
    return;
  }

  const { left, top, width, height } = heroScan.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, 2 * (event.clientX - left) / width - 1));
  const y = Math.max(-1, Math.min(1, 2 * (event.clientY - top) / height - 1));
  heroScan.style.setProperty("--scan-x", `${x * 4}px`);
  heroScan.style.setProperty("--scan-y", `${y * 3}px`);
});
heroScan.addEventListener("pointerleave", resetScanPosition);

const paperStackDuration = 900;
const paperStackFrames = [
  {
    transform: "perspective(1500px) translate3d(7vw, 110%, 145px) rotateX(25deg) rotateY(7deg) rotateZ(-6deg)",
    boxShadow: "0 38px 62px rgb(0 0 0 / .2)",
    easing: "cubic-bezier(.38,.07,.64,.58)",
    offset: 0
  },
  {
    transform: "perspective(1500px) translate3d(3vw, 56%, 84px) rotateX(19deg) rotateY(4deg) rotateZ(-3deg)",
    boxShadow: "0 28px 46px rgb(0 0 0 / .38)",
    easing: "cubic-bezier(.22,.37,.55,1)",
    offset: .43
  },
  {
    // Bring the upper edge to the surface first and let the rest of the sheet settle.
    transform: "perspective(1500px) translate3d(.3vw, .7%, 4px) rotateX(7deg) rotateY(.6deg) rotateZ(-.3deg)",
    boxShadow: "0 3px 10px rgb(0 0 0 / .42)",
    easing: "cubic-bezier(.2,.5,.28,1)",
    offset: .74
  },
  {
    transform: "perspective(1500px) translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) rotateZ(0deg)",
    boxShadow: "0 0 0 transparent",
    offset: 1
  }
];

function animatePaperStack(sheet, { returning, frames = paperStackFrames, ...timing } = {}) {
  return sheet.animate(frames, {
    duration: returning ? 790 : paperStackDuration,
    direction: returning ? "reverse" : "normal",
    fill: "both",
    ...timing
  });
}

let homeArrival = null;

function finishHomeArrival() {
  const tracks = homeArrival;
  homeArrival = null;
  for (const track of tracks ?? []) track.cancel();
}

async function playHomeArrival() {
  if (reduceMotion.matches || typeof heroScan.animate !== "function") return;

  // The scanned artwork already carries its own shadows, including around the clips.
  const frames = paperStackFrames.map(({ transform, easing, offset }, index) => ({
    transform, easing, offset, opacity: index === 0 ? 0 : 1
  }));
  const landing = animatePaperStack(heroScan, { frames });
  const labels = [...header.querySelectorAll(".label-text")].filter(label => label.getClientRects().length);
  const nav = labels.map((label, order) => label.animate([
    { translate: "0 135%" },
    { translate: "0 0" }
  ], {
    duration: 285, delay: 230 + order * 33,
    easing: "cubic-bezier(.22,.66,.23,1)", fill: "both"
  }));
  const tracks = [landing, ...nav];
  homeArrival = tracks;
  for (const track of tracks) track.pause();
  const finished = Promise.allSettled(tracks.map(track => track.finished));

  let deadline;
  const scan = heroScan.querySelector(".hero-scan-image");
  await Promise.race([
    scan.decode().catch(() => {}),
    new Promise(resolve => { deadline = setTimeout(resolve, 600); })
  ]);
  clearTimeout(deadline);
  if (homeArrival !== tracks) return;

  const startTime = document.timeline.currentTime;
  for (const track of tracks) {
    track.play();
    track.startTime = startTime;
  }
  await finished;
  if (homeArrival === tracks) finishHomeArrival();
}

reduceMotion.addEventListener("change", finishHomeArrival);

function transitionProjectIndex(returning) {
  finishHomeArrival();
  resetScanPosition();
  cancelIndexSnap();
  if (reduceMotion.matches || typeof indexView.animate !== "function") {
    renderRoute();
    return;
  }

  const transition = new URLSearchParams(location.search).get("index-transition");
  if (transition === "fade") {
    fadeProjectIndex(returning);
  } else {
    stackProjectIndex(returning, transition);
  }
}

async function stackProjectIndex(returning, transition) {
  const indexScroll = returning ? window.scrollY : history.state?.indexScroll || 0;
  const scene = document.createElement("div");
  scene.className = "index-entry";
  scene.setAttribute("aria-hidden", "true");
  scene.addEventListener("wheel", event => event.preventDefault(), { passive: false });

  const sheet = document.createElement("div");
  sheet.className = "index-entry-sheet";
  const viewport = document.createElement("div");
  viewport.className = "index-entry-viewport";
  sheet.append(viewport);
  scene.append(sheet);
  document.body.append(scene);

  function stageNav(showingIndex) {
    header.dataset.indexEntryNav = showingIndex ? "index" : "home";
    const [current, other] = showingIndex ? [projectsLink, homeLink] : [homeLink, projectsLink];
    current.setAttribute("aria-current", "page");
    other.removeAttribute("aria-current");
  }
  stageNav(returning);
  home.hidden = indexView.hidden = false;
  home.inert = header.inert = indexView.inert = true;
  viewport.append(indexView);
  viewport.scrollTop = indexScroll;
  previewCenteredProject();

  const animations = [];
  let landingCue;
  const entry = {
    cancel() {
      clearTimeout(landingCue);
      for (const animation of animations) animation.cancel();
      work.before(indexView);
      scene.remove();
      delete header.dataset.indexEntryNav;
      home.inert = header.inert = indexView.inert = false;
    }
  };
  indexEntry = entry;

  const labels = header.querySelectorAll(".label-text");
  const comparison = transition === "settle" || transition === "smooth";
  const previousDuration = 960;
  const totalDuration = comparison ? previousDuration : paperStackDuration;
  const startTime = document.timeline.currentTime;
  function startTrack(element, frames, timing) {
    const animation = element.animate(frames, timing);
    animation.startTime = startTime;
    animations.push(animation);
    return animation;
  }

  function play(element, frames, start, duration, easing = "linear") {
    return startTrack(element, frames, {
      duration, easing, fill: "both",
      direction: returning ? "reverse" : "normal",
      delay: returning ? totalDuration - start - duration : start
    });
  }

  try {
    const heroFade = [
      { translate: "0 0", opacity: 1 },
      { translate: "0 26px", opacity: 0 }
    ];
    if (comparison) {
      play(home, heroFade, 230, 490, "cubic-bezier(.35,.12,.4,1)");
    } else {
      startTrack(home, returning ? [...heroFade].reverse() : heroFade, {
        delay: returning ? 115 : 170,
        duration: returning ? totalDuration - 115 : 490,
        easing: returning ? "cubic-bezier(.28,.4,.54,1)" : "cubic-bezier(.35,.12,.4,1)",
        fill: "both"
      });
    }

    const stackTiming = comparison ? {
      duration: 855,
      delay: returning ? 0 : 105,
      easing: transition === "smooth" ? "cubic-bezier(.33,.1,.55,.92)" : "linear"
    } : {};
    const stack = animatePaperStack(sheet, { returning, ...stackTiming });
    stack.startTime = startTime;
    animations.push(stack);
    if (!returning && siteSoundEnabled) {
      const { delay, duration } = stack.effect.getTiming();
      landingCue = setTimeout(() => playSiteCue("paper-settle"), delay + duration * .74);
    }

    // Switch the breadcrumb while every label is outside its clipping frame.
    for (const [order, label] of labels.entries()) {
      play(label, [
        { translate: "0 0", offset: (24 * order) / previousDuration, easing: "cubic-bezier(.48,.04,.72,1)" },
        { translate: "0 -135%", offset: (190 + 24 * order) / previousDuration, easing: "step-end" },
        { translate: "0 135%", offset: (535 + 24 * order) / previousDuration, easing: "cubic-bezier(.22,.66,.23,1)" },
        { translate: "0 0", offset: (795 + 24 * order) / previousDuration },
        { translate: "0 0", offset: 1 }
      ], 0, totalDuration);
    }
    const navHandoff = totalDuration * 405 / previousDuration;
    const handoff = startTrack(header, [], { duration: returning ? totalDuration - navHandoff : navHandoff });
    await handoff.finished;
    if (indexEntry !== entry) return;
    stageNav(!returning);
    await Promise.all(animations.map(animation => animation.finished));
  } catch (error) {
    if (indexEntry === entry && error.name !== "AbortError") console.warn("Could not stack the project index.", error);
  }
  if (indexEntry === entry) renderRoute();
}

async function fadeProjectIndex(returning) {
  const scene = document.createElement("div");
  scene.className = "index-entry";
  scene.setAttribute("aria-hidden", "true");
  scene.addEventListener("wheel", event => event.preventDefault(), { passive: false });
  const mask = document.createElement("div");
  mask.className = "index-entry-mask";
  scene.append(mask);
  document.body.append(scene);
  home.inert = header.inert = indexView.inert = true;

  const animations = [];
  const entry = {
    cancel() {
      for (const animation of animations) animation.cancel();
      scene.remove();
      home.inert = header.inert = indexView.inert = false;
    }
  };
  indexEntry = entry;

  const handoff = 265;
  const railStart = handoff + 65;
  const railDuration = 465;
  const stagger = 34;
  const totalDuration = railStart + 3 * stagger + railDuration;
  const visibleLabels = () => [...header.querySelectorAll(".label-text")].filter(label => label.getClientRects().length);

  // Both directions use the same tracks. In reverse, mirror each track's time across the whole sequence.
  function play(element, frames, start, duration, easing = "linear") {
    const animation = element.animate(frames, {
      duration, easing, fill: "both",
      direction: returning ? "reverse" : "normal",
      delay: returning ? totalDuration - start - duration : start
    });
    animations.push(animation);
    return animation;
  }

  function playHomeLabels() {
    for (const [order, label] of visibleLabels().entries()) {
      play(label, [{ translate: "0 0" }, { translate: "0 -135%" }],
        order * 33, 205, "cubic-bezier(.48,.04,.72,1)");
    }
  }

  function playIndex() {
    const settle = (element, scale, start, duration) => play(element, [
      { scale, opacity: 0 },
      { scale: 1, opacity: 1 }
    ], start, duration, "cubic-bezier(.24,.55,.24,1)");

    for (const [order, item] of [...indexList.children].entries()) {
      settle(item, 1.06, railStart + Math.min(order, 3) * stagger, railDuration);
    }
    settle(indexView.querySelector("#index-title"), 1.045, handoff + 90, 435);
    settle(indexView.querySelector(".index-preview"), 1.035, handoff + 130, 410);

    for (const [order, label] of visibleLabels().entries()) {
      play(label, [{ translate: "0 135%" }, { translate: "0 0" }],
        handoff + 80 + order * 33, 285, "cubic-bezier(.22,.66,.23,1)");
    }
  }

  const playCoverMask = () => play(mask, [{ opacity: 0 }, { opacity: 1 }],
    105, handoff - 105, "ease-out");
  const playIndexMask = () => play(mask, [{ opacity: 1 }, { opacity: 0 }],
    handoff + 18, 245, "ease-in-out");

  try {
    if (returning) playIndex();
    else playHomeLabels();
    const handoffTrack = returning ? playIndexMask() : playCoverMask();
    await handoffTrack.finished;
    if (indexEntry !== entry) return;
    renderRoute({ focus: false, keepIndexEntry: true });

    // Mount the destination while the canvas is dark and keep the index settle in sync.
    const elapsed = handoffTrack.currentTime;
    const firstNewTrack = animations.length;
    if (returning) {
      playCoverMask();
      playHomeLabels();
    } else {
      previewCenteredProject();
      playIndexMask();
      playIndex();
    }
    for (const animation of animations.slice(firstNewTrack)) animation.currentTime = elapsed;
    await Promise.all(animations.map(animation => animation.finished));
  } catch (error) {
    if (indexEntry === entry && error.name !== "AbortError") console.warn("Could not animate the project index.", error);
  }
  if (indexEntry === entry) renderRoute();
}

function indexCoverImage(project) {
  return [...indexList.querySelectorAll("[data-index-project]")].find(
    anchor => anchor.dataset.indexProject === project.id)?.querySelector("img");
}

function beginReaderResize(image, closing = false) {
  stopReaderCoverPreview();
  const curtain = document.createElement("div");
  curtain.className = "reader-curtain";
  curtain.setAttribute("aria-hidden", "true");
  document.body.append(curtain);
  work.classList.add("reader-resizing");
  work.classList.toggle("reader-closing", closing);
  header.inert = indexView.inert = work.inert = true;

  const animations = [];
  const resize = {
    curtain,
    artwork: null,
    animate(element, frames, timing) {
      const animation = element.animate(frames, { fill: "both", ...timing });
      animations.push(animation);
      return animation.finished;
    },
    cancel() {
      for (const animation of animations) animation.cancel();
      curtain.remove();
      resize.artwork?.remove();
      image.classList.remove("is-lifted");
      header.inert = indexView.inert = work.inert = false;
      work.classList.remove("reader-resizing", "reader-closing");
    }
  };
  readerReveal = resize;
  return resize;
}

function readerResizeFrames(thumb) {
  const stage = binder.parentElement.getBoundingClientRect();
  const count = narrow.matches ? 1 : 2;
  return [
    {
      left: `${thumb.left - stage.left}px`, top: `${thumb.top - stage.top}px`,
      width: `${thumb.width * count}px`, height: `${thumb.height}px`,
      "--reader-page-width": `${thumb.width}px`, "--reader-reveal": 0,
      clipPath: `inset(0 ${count === 2 ? 50 : 0}% 0 0)`
    },
    {
      left: "0px", top: "0px", width: `${stage.width}px`, height: `${stage.height}px`,
      "--reader-page-width": `${stage.width / count}px`, "--reader-reveal": 1,
      clipPath: "inset(0 0% 0 0)"
    }
  ];
}

async function animateReaderResize(resize, thumb, opening) {
  const [indexFrame, spread] = readerResizeFrames(thumb);
  const width = Math.min(300, thumb.width * .9, innerWidth * .67, innerHeight * .42);
  const height = width * 1.245;
  const [card] = readerResizeFrames({
    left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height
  });
  const travel = { duration: 435, easing: "cubic-bezier(.34,.10,.2,1)" };
  const expand = { duration: 650, easing: "cubic-bezier(.28,.04,.22,1)" };
  const pause = 145;
  const duration = travel.duration + pause + expand.duration;
  const copyBlocks = opening ? [] : [...pages.querySelectorAll(
    "[data-reader-copy]:not(.visually-hidden) > *, .editorial-experience, .case-figures, .case-preview-detail")];
  // Let the copy travel with the contracting spread while it fades.
  const copyLead = copyBlocks.length ? 70 : 0;
  const first = opening ? travel : expand;
  const last = opening ? expand : travel;
  // A single timeline carries the cover through the dwell, even when mobile painting pauses between frames.
  const frames = [
    { ...(opening ? indexFrame : spread), offset: 0, easing: first.easing },
    { ...card, offset: first.duration / duration },
    { ...card, offset: (first.duration + pause) / duration, easing: last.easing },
    { ...(opening ? spread : indexFrame), offset: 1 }
  ];
  const shade = opening
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 1 }, { opacity: 1, offset: .2 }, { opacity: 0 }];
  const shadeTiming = opening
    ? { ...travel, duration: 350 }
    : { ...travel, delay: copyLead + expand.duration + pause };

  let deadline;
  try {
    await Promise.race([
      Promise.all([
        ...copyBlocks.map((copy, order) => resize.animate(copy, [{ opacity: 1 }, { opacity: 0 }], {
          delay: Math.min(order, 2) * 24,
          duration: 280,
          easing: "cubic-bezier(.32,.12,.35,1)"
        })),
        resize.animate(binder, frames, { duration, delay: copyLead }),
        resize.animate(resize.curtain, shade, shadeTiming)
      ]),
      new Promise(resolve => { deadline = setTimeout(resolve, copyLead + duration + 180); })
    ]);
  } catch (error) {
    if (readerReveal === resize && error.name !== "AbortError") console.warn("Could not resize the reader.", error);
  } finally {
    clearTimeout(deadline);
  }
  if (readerReveal === resize) renderRoute();
}

function expandReaderArt(source, image) {
  const resize = beginReaderResize(image);
  renderRoute({ focus: false, keepIndexVisible: true });
  image.classList.add("is-lifted");
  animateReaderResize(resize, source, true);
}

function collapseReaderArt(project) {
  const image = indexCoverImage(project);
  if (!image) {
    renderRoute();
    return;
  }
  finishMotion();
  const resize = beginReaderResize(image, true);
  renderPages();
  setView("index");
  indexView.hidden = header.hidden = false;
  window.scrollTo(0, history.state?.indexScroll || 0);

  let target = image.getBoundingClientRect();
  if (!Number.isFinite(history.state?.indexScroll) || target.bottom <= 0 || target.top >= innerHeight) {
    image.scrollIntoView({ block: "center", behavior: "instant" });
    target = image.getBoundingClientRect();
  }
  image.classList.add("is-lifted");
  if (currentPage !== 0) {
    const art = image.cloneNode();
    art.className = "reader-return-art";
    art.alt = "";
    art.setAttribute("aria-hidden", "true");
    binder.append(art);
    resize.artwork = art;
  }
  animateReaderResize(resize, target, false);
}

renderRoute({ focus: Boolean(location.hash) });
if (!home.hidden) {
  playHomeArrival();
} else {
  const arrivalOrder = [header.querySelector(".site-path"), ...header.querySelector(".navigation").children];
  for (const [index, element] of arrivalOrder.entries()) {
    element.setAttribute("data-arrive", "");
    element.style.setProperty("--arrival", index * .6);
  }
}
