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

function animatePaperStack(sheet, { returning, ...timing } = {}) {
  return sheet.animate(paperStackFrames, {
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

  const fade = heroScan.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 1150, delay: 150, easing: "cubic-bezier(.3,.1,.25,1)", fill: "both"
  });
  const labels = [...header.querySelectorAll(".label-text")].filter(label => label.getClientRects().length);
  const nav = labels.map((label, order) => label.animate([
    { translate: "0 135%" },
    { translate: "0 0" }
  ], {
    duration: 620, delay: 380 + order * 65,
    easing: "cubic-bezier(.22,.66,.23,1)", fill: "both"
  }));
  const tracks = [fade, ...nav];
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

async function animateReaderCover(image, thumb, { returning = false } = {}) {
  const curtain = document.createElement("div");
  curtain.className = "reader-curtain";
  curtain.setAttribute("aria-hidden", "true");

  const coverArt = image.cloneNode();
  coverArt.className = "reader-entry-art";
  coverArt.alt = "";
  coverArt.setAttribute("aria-hidden", "true");
  coverArt.draggable = false;

  const animations = [];
  // A text-first mobile project may place its artwork on the second sheet.
  const artworkSpread = returning && stackReader.querySelector(".reader-art .page-image")?.closest(".stack-reader-spread");
  const fromDetails = returning && (window.scrollY > 2 || !!stackPlayback ||
    artworkSpread !== stackReader.querySelector(".stack-reader-spread"));
  let cover;
  const reveal = {
    cancel() {
      for (const animation of animations) animation.cancel();
      curtain.remove();
      coverArt.remove();
      cover?.classList.remove("reader-cover-moving");
      image.classList.remove("is-lifted");
      header.inert = indexView.inert = work.inert = false;
      work.classList.remove("reader-resizing", "reader-contracting");
    }
  };
  readerReveal = reveal;

  function animate(element, frames, timing) {
    const animation = element.animate(frames, { fill: "both", ...timing });
    animations.push(animation);
    return animation;
  }

  let deadline;
  try {
    if (returning) {
      work.inert = true;
      // Keep the visible sheets (including sticky layers) in place while
      // document scrolling transfers back to the index behind the reader.
      const offset = window.scrollY;
      work.classList.add(fromDetails ? "reader-contracting" : "reader-resizing");
      if (fromDetails) {
        stackPlayback?.animation.pause();
        stackPlayback?.shade.pause();
        work.scrollTop = offset;
      }
      indexView.hidden = header.hidden = false;
      setView("index");
      if (!fromDetails) renderStackReader(currentProject, 0, { focus: false, entering: true });
      window.scrollTo({ top: history.state?.indexScroll ?? 0, behavior: "instant" });
      thumb = image.getBoundingClientRect();
      if (thumb.bottom <= 0 || thumb.top >= innerHeight) {
        image.scrollIntoView({ block: "center", behavior: "instant" });
        thumb = image.getBoundingClientRect();
      }
    } else {
      work.classList.add("reader-resizing");
      renderRoute({ focus: false, keepIndexVisible: true });
    }

    header.inert = indexView.inert = work.inert = true;
    // Measure the cover in its own spread, even when it is offscreen.
    // Only the artwork moves over the live page, never the opening copy.
    const spread = fromDetails ? work : stackReader.querySelector(".stack-reader-spread");
    const source = fromDetails ? artworkSpread : spread;
    cover = source?.querySelector(".reader-art .page-image");
    const coverBox = cover?.getBoundingClientRect();
    if (fromDetails && coverBox) {
      coverBox.y -= source.getBoundingClientRect().top;
    }
    if (!coverBox?.height || !thumb.width || !image.naturalWidth) {
      renderRoute();
      return;
    }

    document.body.append(curtain);
    if (!fromDetails) cover.classList.add("reader-cover-moving");
    image.classList.add("is-lifted");
    work.append(coverArt);

    const spreadBox = spread.getBoundingClientRect();
    const cardWidth = Math.min(300, thumb.width * .9, innerWidth * .67, innerHeight * .42);
    const cardHeight = cardWidth * 1.245;
    const card = {
      left: (innerWidth - cardWidth) / 2, top: (innerHeight - cardHeight) / 2,
      width: cardWidth, height: cardHeight
    };
    const travel = 435;
    const dwell = 145;
    const expand = 650;
    const duration = travel + dwell + expand;
    const direction = returning ? "reverse" : "normal";

    function bounds(box) {
      return { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` };
    }

    function clip(box) {
      return `inset(${box.top - spreadBox.top}px ${spreadBox.right - box.left - box.width}px ` +
        `${spreadBox.bottom - box.top - box.height}px ${box.left - spreadBox.left}px)`;
    }

    function sequence(start, center, end) {
      return [
        { ...start, offset: 0, easing: "cubic-bezier(.34,.10,.2,1)" },
        { ...center, offset: travel / duration },
        { ...center, offset: (travel + dwell) / duration, easing: "cubic-bezier(.28,.04,.22,1)" },
        { ...end, offset: 1 }
      ];
    }

    const indexPosition = getComputedStyle(image).objectPosition;
    const readerPosition = getComputedStyle(cover).objectPosition;
    const tracks = [
      animate(coverArt, sequence({ ...bounds(thumb), objectPosition: indexPosition },
        { ...bounds(card), objectPosition: indexPosition },
        { ...bounds(coverBox), objectPosition: readerPosition }), { duration, direction }),
      animate(spread, sequence({ clipPath: clip(thumb), "--reader-reveal": 0 },
        { clipPath: clip(card), "--reader-reveal": 0 },
        { clipPath: "inset(0)", "--reader-reveal": 1 }), { duration, direction }),
      animate(curtain, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 350, delay: returning ? duration - 350 : 0, easing: "ease-out", direction
      })
    ];
    if (fromDetails) {
      tracks.push(animate(stackReader, sequence({ opacity: 0 }, { opacity: 0 }, { opacity: 1 }),
        { duration, direction }));
      tracks.push(animate(coverArt, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 150, easing: "ease-in-out"
      }));
    }
    await Promise.race([
      Promise.all(tracks.map(track => track.finished)),
      new Promise(resolve => { deadline = setTimeout(resolve, duration + 180); })
    ]);
  } catch (error) {
    if (readerReveal === reveal && error.name !== "AbortError") console.warn("Could not animate the project cover.", error);
  } finally {
    clearTimeout(deadline);
  }

  if (readerReveal !== reveal) return;
  if (returning) {
    renderRoute();
    return;
  }
  reveal.cancel();
  readerReveal = null;
  setView("reader-stack");
  indexView.hidden = header.hidden = true;
  window.scrollTo({ top: 0, behavior: "instant" });
  updateStackReader();
  scheduleReaderLens();
  syncReaderPreviews();
  if (routeFocusFromKeyboard) readerTitle.focus({ preventScroll: true });
}

renderRoute();
if (!home.hidden) {
  playHomeArrival();
} else {
  const arrivalOrder = [header.querySelector(".site-path"), ...header.querySelector(".navigation").children];
  for (const [index, element] of arrivalOrder.entries()) {
    element.setAttribute("data-arrive", "");
    element.style.setProperty("--arrival", index * .6);
  }
}
