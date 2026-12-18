const indexList = document.querySelector("#index-list");
const indexProjectLink = document.querySelector("#index-project-link");
const deskBook = home.querySelector(".desk-book");
let activeIndex = -1;
let indexFrame = 0;
let snapTimer = 0;
let snapFrame = 0;
let snapArmed = false;
let indexScrolled = false;
let indexTouching = false;

for (const [number, project] of projects.entries()) {
  const item = document.createElement("li");
  item.className = "index-item";
  const article = document.createElement("article");
  const link = document.createElement("a");
  link.className = "index-cover";
  link.href = caseHash(project);
  link.dataset.indexProject = project.id;
  link.setAttribute("aria-label", `Read ${project.title}`);
  const image = document.createElement("img");
  image.src = `./${project.image}`;
  image.alt = project.alt;
  image.style.objectPosition = project.position;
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
}

function showIndexProject(position) {
  if (position === activeIndex) return;
  activeIndex = position;
  const project = projects[position];
  document.querySelector("#index-project-title").textContent = project.title;
  document.querySelector("#index-summary").textContent = project.summary;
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
  snapArmed = indexScrolled = false;
}

function armIndexSnap() {
  cancelIndexSnap();
  snapArmed = canSnapIndex();
}

function scheduleIndexSnap() {
  clearTimeout(snapTimer);
  if (indexTouching || !snapArmed || !indexScrolled || !canSnapIndex()) return;
  snapTimer = setTimeout(() => {
    if (!canSnapIndex()) return;
    snapArmed = false;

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
    const duration = Math.min(490, 300 + Math.abs(distance) * .8);
    function settle(time) {
      if (!canSnapIndex()) return;
      const progress = Math.max(0, Math.min(1, (time - start) / duration));
      const ease = 1 - (1 - progress) ** 4;
      window.scrollTo({ top: from + distance * ease, behavior: "instant" });
      if (progress < 1) snapFrame = requestAnimationFrame(settle);
    }
    snapFrame = requestAnimationFrame(settle);
  }, 150);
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
    scheduleIndexSnap();
  }
}, { passive: true });
window.addEventListener("wheel", armIndexSnap, { passive: true });
window.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse") armIndexSnap();
}, { passive: true });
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
window.addEventListener("resize", () => {
  if (indexEntry) renderRoute();
  syncIndexToScroll();
});
document.addEventListener("indexready", syncIndexToScroll);
showIndexProject(0);

function measureDeskBook(returning) {
  if (returning) {
    home.classList.add("is-measuring-folio");
    home.hidden = false;
  }
  const box = deskBook.getBoundingClientRect();
  const sheetTransform = getComputedStyle(deskBook.firstElementChild).transform;
  const opacity = returning ? 1 : Number(getComputedStyle(deskBook).opacity);
  if (returning) {
    home.hidden = true;
    home.classList.remove("is-measuring-folio");
  }
  return { box, sheetTransform, opacity };
}

async function transitionProjectIndex(returning) {
  cancelIndexSnap();
  if (reduceMotion.matches || typeof deskBook.animate !== "function") {
    renderRoute();
    return;
  }

  const { box, sheetTransform, opacity } = measureDeskBook(returning);
  if (!box.width || !box.height) {
    renderRoute();
    return;
  }

  const scene = document.createElement("div");
  scene.className = "index-entry";
  scene.setAttribute("aria-hidden", "true");
  scene.addEventListener("wheel", event => event.preventDefault(), { passive: false });
  const mask = document.createElement("div");
  mask.className = "index-entry-mask";
  const book = document.createElement("div");
  book.className = "desk-book index-entry-book";
  book.append(deskBook.firstElementChild.cloneNode(true));
  book.firstElementChild.style.transform = sheetTransform;
  for (const [property, value] of Object.entries({ left: box.left, top: box.top, width: box.width, height: box.height })) {
    book.style[property] = `${value}px`;
  }
  scene.append(mask, book);
  document.body.append(scene);
  home.classList.add("is-transitioning-index");
  home.inert = header.inert = indexView.inert = true;

  const animations = [];
  const entry = {
    cancel() {
      for (const animation of animations) animation.cancel();
      scene.remove();
      home.classList.remove("is-transitioning-index");
      home.inert = header.inert = indexView.inert = false;
    }
  };
  indexEntry = entry;

  const pushIn = 245;
  const pushDuration = 610;
  const handoff = 390;
  const railStart = handoff + 195;
  const railDuration = 465;
  const stagger = 34;
  const totalDuration = railStart + 3 * stagger + railDuration;
  const zoom = Math.max(innerWidth / box.width, innerHeight / box.height) * 1.32;
  const centerX = (innerWidth - box.width) / 2 - box.left;
  const centerY = (innerHeight - box.height) / 2 - box.top;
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
    settle(indexView.querySelector("#index-title"), 1.045, handoff + 225, 435);
    settle(indexView.querySelector(".index-preview"), 1.035, handoff + 285, 410);

    for (const [order, label] of visibleLabels().entries()) {
      play(label, [{ translate: "0 135%" }, { translate: "0 0" }],
        handoff + 210 + order * 33, 285, "cubic-bezier(.22,.66,.23,1)");
    }
  }

  const playCoverMask = () => play(mask, [{ opacity: 0 }, { opacity: 1 }],
    pushIn, handoff - pushIn, "ease-out");
  const playIndexMask = () => play(mask, [{ opacity: 1 }, { opacity: 0 }],
    handoff + 90, 300, "ease-in-out");

  try {
    if (returning) playIndex();
    else playHomeLabels();
    const zoomTrack = play(book, [
      { transform: "translate(0, 0) scale(1)" },
      { transform: `translate(${centerX}px, ${centerY}px) scale(${zoom})` }
    ], pushIn, pushDuration, "cubic-bezier(.48,.02,.42,1)");
    play(book, [
      { opacity }, { opacity: 1, offset: .16 }, { opacity: 1, offset: .36 },
      { opacity: 0, offset: .94 }, { opacity: 0 }
    ], pushIn, pushDuration);

    await (returning ? playIndexMask() : playCoverMask()).finished;
    if (indexEntry !== entry) return;
    renderRoute({ focus: false, keepIndexEntry: true });

    // The other view mounts while the mask is opaque. Its tracks keep time with the already moving folio.
    const elapsed = zoomTrack.currentTime;
    const firstNewTrack = animations.length;
    if (returning) {
      deskBook.getAnimations().find(animation => animation.animationName === "arrive")?.finish();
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

function beginReaderResize(image) {
  const curtain = document.createElement("div");
  curtain.className = "reader-curtain";
  curtain.setAttribute("aria-hidden", "true");
  document.body.append(curtain);
  work.classList.add("reader-resizing");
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
      work.classList.remove("reader-resizing");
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
    : { ...travel, delay: expand.duration + pause };

  let deadline;
  try {
    await Promise.race([
      Promise.all([
        resize.animate(binder, frames, { duration }),
        resize.animate(resize.curtain, shade, shadeTiming)
      ]),
      new Promise(resolve => { deadline = setTimeout(resolve, duration + 180); })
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
  renderPages();
  const resize = beginReaderResize(image);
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

const arrivalOrder = [header.querySelector(".site-path"), ...header.querySelector(".navigation").children];
for (const [index, element] of arrivalOrder.entries()) {
  element.setAttribute("data-arrive", "");
  element.style.setProperty("--arrival", index * .6);
}
renderRoute({ focus: Boolean(location.hash) });
