const unavailableArtwork = new Set();

function projectArtwork(folder, filename, extension = "webp") {
  return `assets/projects/${folder}/${filename}.${extension}`;
}

function useArtworkFallback(image) {
  const { artworkFallback, fallbackPosition } = image.dataset;
  delete image.dataset.artworkFallback;
  delete image.dataset.fallbackPosition;
  if (!artworkFallback) {
    image.remove();
    return;
  }
  image.style.objectPosition = fallbackPosition;
  image.src = `./${artworkFallback}`;
}

function setArtwork(image, source, { position = "50% 50%", fallback, fallbackPosition = position } = {}) {
  image.style.objectPosition = position;
  if (fallback !== undefined) {
    image.dataset.artworkFallback = fallback;
    image.dataset.fallbackPosition = fallbackPosition;
    image.dataset.artworkPending = "";
    if (unavailableArtwork.has(source)) {
      useArtworkFallback(image);
      return;
    }
  }
  image.src = `./${source}`;
}

// Capture errors on cloned wall tiles and turning sheets as well as the live artwork.
document.addEventListener("error", event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.hasAttribute("data-artwork-fallback")) return;
  unavailableArtwork.add(image.getAttribute("src").slice(2));
  useArtworkFallback(image);
}, true);

document.addEventListener("load", event => {
  if (event.target instanceof HTMLImageElement) delete event.target.dataset.artworkPending;
}, true);
