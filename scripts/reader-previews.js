function updatePreviewIcon(button, paused) {
  button.dataset.icon = paused ? "play" : "pause";
  button.setAttribute("aria-label", paused ? "Play preview" : "Pause preview");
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


const readerPreviews = new Map();
const readerPreviewVisibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const preview = readerPreviews.get(entry.target);
    if (preview) preview.visible = entry.isIntersecting && entry.intersectionRatio >= .45;
  }
  syncReaderPreviews();
}, { threshold: .45 });

function observeReaderPreview(page, sheet) {
  const poster = page.querySelector(".page-image");
  if (!poster) return;
  const control = document.createElement("button");
  control.type = "button";
  control.className = "cover-playback";
  const preview = { poster, control, source: sheet.videoSource, frames: sheet.previewFrames, index: -1 };
  page.classList.add("preview-surface");
  page.append(control);
  readerPreviews.set(page, preview);
  updatePreviewIcon(control, false);
  control.addEventListener("click", () => {
    preview.paused = !preview.paused;
    updatePreviewIcon(control, preview.paused);
    syncReaderPreviews();
  });
  readerPreviewVisibility.observe(page);
}

function syncReaderPreviews() {
  for (const preview of readerPreviews.values()) {
    const playing = preview.visible && !preview.paused && !readerReveal && !document.hidden;
    if (preview.playing === playing) continue;
    preview.playing = playing;
    if (!playing) {
      preview.video?.pause();
      clearCoverFrameTimer(preview);
    } else if (preview.source) {
      if (!preview.video) {
        const video = document.createElement("video");
        video.className = "reader-cover-preview";
        video.style.objectPosition = preview.poster.style.objectPosition;
        video.muted = video.defaultMuted = true;
        video.playsInline = video.loop = true;
        video.hidden = true;
        video.setAttribute("aria-hidden", "true");
        video.addEventListener("playing", () => { video.hidden = false; });
        video.addEventListener("error", () => {
          video.hidden = true;
          preview.control.hidden = true;
        });
        video.src = `./${preview.source}`;
        preview.poster.after(video);
        preview.video = video;
      }
      preview.video.play().catch(() => {
        if (!preview.playing) return;
        preview.paused = true;
        preview.playing = false;
        updatePreviewIcon(preview.control, true);
      });
    } else {
      scheduleCoverFrame(preview, 1050);
    }
  }
}

function clearReaderPreviews() {
  readerPreviewVisibility.disconnect();
  for (const preview of readerPreviews.values()) {
    clearCoverFrameTimer(preview);
    preview.video?.pause();
  }
  readerPreviews.clear();
  hoveredPreviewControl = null;
}

document.addEventListener("visibilitychange", syncReaderPreviews);
