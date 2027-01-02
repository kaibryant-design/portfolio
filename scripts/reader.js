const work = document.querySelector("#work");
const home = document.querySelector("#home");
const indexView = document.querySelector("#project-index");
const header = document.querySelector(".site-header");
const homeLink = header.querySelector(".wordmark");
const projectsLink = header.querySelector('.navigation a[href="#index"]');
const readerBar = document.querySelector("#reader-bar");
const returnLink = document.querySelector("#reader-back");
const readerTitle = document.querySelector("#reader-title");
const infoDialog = document.querySelector("#info-dialog");
const infoTitle = document.querySelector("#info-title");
const infoContent = document.querySelector("#info-content");
const pageTemplate = document.querySelector("#project-page-template");
const narrow = matchMedia("(max-width: 660px)");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let currentProject = null;
let readerSheets = [];
let readerReveal = null;
let indexEntry = null;

let routeFocusFromKeyboard = false;
document.addEventListener("keydown", event => {
  if (["Tab", "Enter", " "].includes(event.key)) routeFocusFromKeyboard = true;
}, true);
document.addEventListener("pointerdown", () => {
  routeFocusFromKeyboard = false;
}, { capture: true, passive: true });

function pageCount() { return narrow.matches ? 1 : 2; }
function caseHash(project) { return `#project/${project.id}`; }

function readerRouteIndex(page, previewId, previewImage) {
  if (previewId) {
    const kind = previewImage ? "art" : "editorial";
    return readerSheets.findIndex(sheet => sheet.previewId === previewId && sheet.kind === kind);
  }
  if (!page) return 0;
  // Numbered links refer to the original sheets, so bookmarks still open the same case studies.
  const numberedSheets = readerSheets.filter(sheet => !sheet.previewId && !sheet.unnumbered);
  const sheet = numberedSheets[Math.max(0, Math.min(numberedSheets.length - 1, Number(page) - 1))];
  return readerSheets.indexOf(sheet);
}

function numberFigures(figures, folder, slot) {
  return figures?.map((figure, index) => ({
    ...figure, source: figure.source ?? projectArtwork(folder, `${slot}-${String(index + 1).padStart(2, "0")}`)
  }));
}

function makeProjectCover(project) {
  return { ...project, ...project.cover, kind: "art", source: projectArtwork(project.folder, "cover") };
}

function makeStorySheets(project) {
  const source = "assets/placeholders/story.svg";
  const figure = caption => ({ source, caption, alt: "" });
  const spreads = [{ ...project.overview, layout: "preview" }, ...project.spreads];
  return spreads.flatMap(({ chapter, layout, visual, details, response, ...content }, index) => {
    const page = { chapter, kind: "editorial", story: true };
    if (layout === "preview") {
      const art = { chapter, kind: "art", title: visual, placeholder: visual, source };
      const intro = { ...page, ...content, caseLayout: "preview", previewInset: details?.length ? source : null,
        insetLabel: details?.[0] };
      if (index === 0 && narrow.matches) {
        const cover = makeProjectCover(project);
        return [cover, { ...intro, layout: "metadata", previewInset: cover.source, insetAlt: cover.alt }];
      }
      return narrow.matches ? [intro, art] : [art, intro];
    }
    if (layout === "research") {
      layout = "paired-images";
      if (!narrow.matches) {
        return [
          { chapter, kind: "art", title: visual, placeholder: visual, source },
          { ...page, ...response, lead: content, caseLayout: "approach", layout, figures: details.map(figure) }
        ];
      }
    }
    const intro = { ...page, ...content, caseLayout: "intro", layout, figures: [figure(visual)] };
    const approach = { ...page, ...response, caseLayout: "approach", layout, figures: details.map(figure) };
    const introOnRight = !["comparison", "split"].includes(layout) && Math.floor((index - 1) / 2) % 2 === 1;
    return introOnRight && !narrow.matches ? [approach, intro] : [intro, approach];
  });
}

function makeGuideSheets(project) {
  const mobile = narrow.matches;
  const cover = makeProjectCover(project);
  const slides = project.guide.map((slide, index) => {
    const page = { ...slide, guide: project.folder, kind: "guide", fullWidth: true, number: index + 1 };
    if (slide.layout === "statement") page.statement = slide.statement ?? project.overview.copy;
    if (slide.layout === "opening") {
      page.title = project.overview.title;
      page.metadata = project.overview.metadata;
      if (mobile) {
        page.layout = "metadata";
        if (!page.inset?.source) page.inset = { source: cover.source, alt: cover.alt };
      } else {
        page.visuals = [{ source: cover.source, alt: cover.alt, image: cover.image }];
      }
    }
    return page;
  });
  return mobile ? [{ ...cover, unnumbered: true }, ...slides] : slides;
}

function makeReaderSheets(project) {
  if (project.guide) return makeGuideSheets(project);
  if (project.spreads) return makeStorySheets(project);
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
    for (const sheet of story) sheet.chapter = previewId;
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
    return [...cover.map(sheet => ({ ...sheet, chapter: previewId })), ...story];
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
      ...copy, figures, chapter: "collection-closing", fullWidth: true
    });
  }
  return [
    makeProjectCover(project),
    { kind: "editorial", title: project.title, copy: project.summary,
      detailSource: projectArtwork(folder, "overview"), detailImage: project.image,
      detailPosition: `${x} 66%`, readStory: true, ...project.overview },
    ...details
  ];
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

function makePreviewMetadata(entries) {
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
      description.replaceChildren(link);
    }
    list.append(term, description);
  }
  return list;
}

function makeGuidePalette(groups) {
  const palette = document.createElement("div");
  palette.className = "guide-palette";

  for (const { label, swatches } of groups) {
    const group = document.createElement("section");
    group.className = "guide-palette-group";
    const heading = document.createElement("h3");
    heading.textContent = label;
    const list = document.createElement("ul");
    for (const { name, hex, cmyk, lightText } of swatches) {
      const swatch = document.createElement("li");
      swatch.style.setProperty("--swatch", hex);
      swatch.classList.toggle("guide-swatch-light-text", Boolean(lightText));
      const title = document.createElement("strong");
      title.textContent = name;
      swatch.append(title);
      const rgb = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16)).join(", ");
      for (const value of [`HEX: ${hex}`, `RGB: ${rgb}`, `CMYK: (${cmyk})`]) {
        const line = document.createElement("span");
        line.textContent = value;
        swatch.append(line);
      }
      list.append(swatch);
    }
    group.append(heading, list);
    palette.append(group);
  }
  return palette;
}

function makeGuidePage(slide) {
  const page = document.createElement("article");
  page.className = "project-page reader-editorial case-guide";
  page.dataset.guide = slide.guide;
  page.dataset.layout = slide.layout || "standard";
  page.setAttribute("aria-label", slide.title);
  const grid = document.createElement("div");
  grid.className = "editorial-overview";
  page.append(grid);

  for (const block of slide.blocks || [slide]) {
    const caption = document.createElement("section");
    caption.className = "page-caption";
    const heading = document.createElement("h2");
    if (block.statement) {
      const highlights = block.highlights ?? [block.statement.split(" ")[0]];
      let remaining = block.statement;
      for (const phrase of highlights) {
        const start = remaining.indexOf(phrase);
        if (start < 0) continue;
        const accent = document.createElement("span");
        accent.textContent = phrase;
        heading.append(remaining.slice(0, start), accent);
        remaining = remaining.slice(start + phrase.length);
      }
      heading.append(remaining);
    } else {
      heading.textContent = block.title;
    }
    caption.append(heading);
    if (block.metadata) caption.append(makePreviewMetadata(block.metadata));
    for (const text of [block.copy ?? []].flat()) {
      const paragraph = document.createElement("p");
      paragraph.className = "editorial-copy";
      paragraph.textContent = text;
      caption.append(paragraph);
    }
    if (block.link) {
      const link = document.createElement("a");
      link.className = "case-link";
      link.href = block.link.href;
      link.textContent = block.link.label;
      caption.append(link);
    }
    if (block.items) {
      const list = document.createElement("ul");
      for (const item of block.items) {
        const li = document.createElement("li");
        li.textContent = item;
        list.append(li);
      }
      caption.append(list);
    }
    grid.append(caption);
  }

  if (slide.visuals) {
    const figures = makeCaseFigures(slide.visuals.map(visual =>
      typeof visual === "string" ? { caption: visual, source: "assets/placeholders/story.svg", alt: "" } : visual
    ));
    if (slide.layout === "opening") {
      figures.querySelector("figure").classList.add("reader-art");
      figures.querySelector("img").classList.add("page-image");
    }
    if (slide.layout === "persona") {
      const traits = grid.querySelector(".page-caption ul");
      traits.className = "guide-persona-traits";
      figures.prepend(traits);
    }
    if (slide.layout === "stationery") {
      const arrangement = document.createElement("div");
      arrangement.className = "guide-stationery-arrangement";
      arrangement.append(...figures.children);
      figures.append(arrangement);
    }
    grid.append(figures);
  }
  if (slide.inset) {
    const inset = document.createElement(slide.inset.placeholder ? "div" : "img");
    inset.className = "editorial-image guide-opening-inset";
    if (slide.inset.placeholder) {
      inset.textContent = slide.inset.placeholder;
    } else {
      inset.alt = slide.inset.alt;
      inset.draggable = false;
      setArtwork(inset, slide.inset.source);
    }
    grid.append(inset);
  }
  if (slide.palette) grid.append(makeGuidePalette(slide.palette));
  if (slide.credit) {
    const credit = document.createElement("cite");
    if (slide.creditUrl) {
      const link = document.createElement("a");
      link.href = slide.creditUrl;
      link.textContent = slide.credit;
      credit.append(link);
    } else {
      credit.textContent = slide.credit;
    }
    grid.append(credit);
  }
  const number = document.createElement("span");
  number.className = "guide-number";
  number.textContent = String(slide.number).padStart(2, "0");
  grid.append(number);
  return page;
}

function makePage(project) {
  if (project.kind === "guide") return makeGuidePage(project);
  const page = pageTemplate.content.firstElementChild.cloneNode(true);
  const image = page.querySelector("img");
  const caption = page.querySelector(".page-caption");
  let surface = page;
  if (project.source || project.image) {
    image.alt = project.alt ?? "";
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
    if (project.metadata) caption.append(makePreviewMetadata(project.metadata));
    if (project.readStory) {
      const read = document.createElement("button");
      read.type = "button";
      read.className = "case-link";
      read.dataset.pageTurn = "1";
      read.textContent = project.storyAction ?? "Read Full Story";
      caption.append(read);
    }
    if (project.experience || project.caseLayout) {
      surface = document.createElement("div");
      surface.className = "editorial-overview";
      if (project.lead) {
        page.classList.add("case-research");
        const lead = document.createElement("div");
        lead.className = "research-lead";
        const title = document.createElement("h2");
        title.textContent = project.lead.title;
        const copy = document.createElement("p");
        copy.className = "editorial-copy";
        copy.textContent = project.lead.copy;
        lead.append(title, copy);
        surface.append(lead);
      }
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
        if (project.story) page.classList.add("case-story");
        if (project.layout) page.classList.add(`case-${project.layout}`);
        const figures = project.figures && makeCaseFigures(project.figures);
        if (project.caseLayout === "preview" && project.previewInset) {
          const detail = document.createElement("div");
          detail.className = "case-preview-detail";
          const inset = document.createElement("img");
          inset.alt = project.insetAlt ?? project.insetLabel ?? `${project.title} email detail`;
          if (project.insetLabel) detail.dataset.placeholder = project.insetLabel;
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
    if (project.placeholder) page.dataset.placeholder = project.placeholder;
    if (project.previewId) page.classList.add("case-preview-art");
    caption.classList.add("visually-hidden");
    link.remove();
  }
  if (project.kind === "editorial" && !project.copy && !project.metadata) {
    page.setAttribute("aria-label", project.title);
    caption.remove();
  }
  return page;
}

function setView(view) {
  document.body.dataset.view = view;
  for (const [link, currentView] of [[homeLink, "home"], [projectsLink, "index"]]) {
    if (view === currentView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function renderRoute({
  focus = routeFocusFromKeyboard, keepIndexVisible = false, keepIndexEntry = false,
  keepStudioWallVisible = false, restoreStudioOrigin = false
} = {}) {
  cancelStudioWallTransition();
  cancelIndexSnap();
  if (!keepIndexEntry) {
    indexEntry?.cancel();
    indexEntry = null;
  }
  if (!keepIndexVisible) {
    readerReveal?.cancel();
    readerReveal = null;
  }

  if (/^#work(?:\/\d+)?$/.test(location.hash)) history.replaceState({}, "", "#index");
  const hash = location.hash;
  const route = /^#project\/([^/]+)(?:\/(\d+)|\/preview\/([\w-]+)(\/image)?)?$/.exec(hash);
  const project = route && projects.find(item => item.id === route[1]);
  const priorView = document.body.dataset.view;
  const reading = Boolean(project);
  const wallTerritory = studioWallTerritory(hash);
  const readerName = project && (project.overview?.title ?? project.title);
  const browsing = hash === "#index";
  currentProject = project || null;
  readerSheets = project ? makeReaderSheets(project) : [];
  setView(wallTerritory ? "studio-wall" : browsing || keepIndexVisible ? "index" : reading ? "reader-stack" : "home");
  home.hidden = Boolean(reading || browsing || wallTerritory);
  indexView.hidden = !browsing && !keepIndexVisible;
  header.hidden = Boolean(wallTerritory || (reading && !keepIndexVisible));
  work.hidden = !reading;
  studioWall.hidden = !wallTerritory && !keepStudioWallVisible;
  work.classList.toggle("is-reader", reading);
  if (!reading) clearStackReader();
  readerBar.hidden = !reading;
  document.title = project ? `${readerName} — Working Drafts` :
    wallTerritory ? "Studio Wall — Working Drafts" :
    browsing ? "Project index — Working Drafts" : "Kai — Working Drafts";

  if (wallTerritory) {
    showStudioWall(wallTerritory, { focus, reposition: priorView !== "studio-wall" });
    return;
  }
  if (reading) {
    readerTitle.textContent = readerName;
    const sheetIndex = readerRouteIndex(route[2], route[3], route[4]);
    renderStackReader(project, sheetIndex, { focus, restoreStudioOrigin, entering: keepIndexVisible });
    return;
  }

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
  if (readerReveal) return;
  const fromIndex = document.body.dataset.view === "index";
  if (fromIndex) playSiteCue("typewriter");
  const source = fromIndex ? indexCoverImage(project) : null;
  const imageBox = source?.getBoundingClientRect();
  const visibleCover = source?.naturalWidth && imageBox.bottom > 0 && imageBox.top < innerHeight;
  if (fromIndex) {
    history.replaceState({ ...history.state, indexScroll: window.scrollY, selectedProject: project.id }, "", "#index");
  }
  history.pushState({ fromIndex }, "", caseHash(project));
  if (visibleCover && !reduceMotion.matches && typeof work.animate === "function") {
    animateReaderCover(source, imageBox);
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
  if (location.hash === "#index" && view === "reader-stack" && currentProject &&
      !readerReveal && !reduceMotion.matches && typeof work.animate === "function") {
    const image = indexCoverImage(currentProject);
    if (image) {
      animateReaderCover(image, null, { returning: true });
      return;
    }
  }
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
  renderRoute();
}

history.scrollRestoration = "manual";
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
