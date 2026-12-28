# Working Drafts book prototype

Open `index.html` directly or serve this folder as a static site. No build step is required.

Run `npm run dev` from this folder and open [the local preview](http://127.0.0.1:4174/). The script uses Python 3’s static file server and requires no npm dependencies.

- The landing page uses the original hero scan. Hover or focus a visible piece to mute the rest of the composition. The back sheet and **Projects** in the header open the project index. The desktop heading and project preview stay in place as the covers scroll. After scrolling stops, the nearest cover settles toward the center.
- Select a cover to bring it to the center, pause briefly, and expand it into the flat viewport spread. Each desktop page takes half the width, and phones show one full-width page. After the resize, turn with page clicks, arrow keys, corner dragging on desktop or swiping on mobile.
- Use the reader’s upper-left **Project index** link or browser Back to shrink the spread to a centered card before it returns to the index. The index restores scroll position and project focus. Reduced motion skips the transitions and page turns.
- The earlier project anthology remains accessible at `#work` for comparison.

## Add portfolio images

Export WebP files to `assets/projects/` using the exact lowercase names below, then refresh the page. Replacing an existing export uses the same filename. The site reads the files directly, with no manifest, code edit, or build required. A missing export uses the current placeholder.

Keep your editable files in `RawAssets/`. Git and Vercel uploads ignore that folder. Only publish the exports you want displayed on the site.

### Project covers and standalone projects

| Folder under `assets/projects/` | File | Where it appears |
| --- | --- | --- |
| `email-collection/`, `just/`, `synergy-english/`, `splitnow/` | `cover.webp` | Project index and opening artwork. The index uses the image’s own aspect ratio and gives all covers the same height. |
| Any of the four project folders | `overview.webp` | Optional image on the collection or project overview. |
| `just/`, `synergy-english/`, `splitnow/` | `detail.webp` | Large image on the detail spread. |
| `just/`, `synergy-english/`, `splitnow/` | `detail-inset.webp` | Small image alongside the detail copy. |

The Email Collection's existing cover animation uses `email-collection/cover-frames/02.webp` through `13.webp`. Use those same names to replace its frames.

### Email case studies

Use one folder per brand inside `assets/projects/email-collection/`.

| Folder | Files |
| --- | --- |
| `vitaminesperpost/` | `preview.webp`, `preview-inset.webp`, `intro-01.webp`, `approach-01.webp` |
| `muse/` | `preview.webp`, `preview-inset.webp`, `intro-01.webp`, `approach-01.webp` |
| `motocross4u/` | `preview.webp`, `preview-inset.webp`, `intro-01.webp`, `approach-01.webp` |
| `ac-products/` | `preview.webp`, `preview-inset.webp`, `intro-01.webp`, `approach-01.webp`, `approach-02.webp` |

- `preview.webp` fills the full-bleed page. Keep important content near the center so it survives cropping on narrow screens.
- For case studies with cover motion, place the silent H.264 video at `preview.mp4` and use the same opening frame for `preview.webp`. Vitaminesperpost, MUSE, Motocross4U, and AC Products have motion enabled in `scripts/projects.js`. The reader loops it after the turn and uses the still for reduced motion.
- `preview-inset.webp` fills the smaller 2:3 slot below the metadata.
- `intro-01.webp` and `approach-01.webp` fill the existing images on the story spread. AC Products has a second image on its Design approach page.
- Use `email-collection/closing/image-01.webp` through `image-03.webp` for the final CTA spread.

### Studio Wall

Add `wall-01.webp` through `wall-06.webp` to a brand’s folder for its Studio Wall images. The general wall uses `email-collection/collection/wall-01.webp` through `wall-08.webp`. These filenames replace the existing slots in order. The repeats and corner tiles reuse the same images.

Drag with a mouse, scroll with a trackpad, or pan with touch. The return link and browser Back restore the originating reader page. A direct wall link returns to the project index.

For structural edits, project text and placeholder crops live in `scripts/projects.js`. The reader, scroll transitions, and Studio Wall each have their own script in `scripts/`. Styles live in `styles/` and shared artwork and fonts live in `assets/`.

## Placeholder artwork

- [Portrait of a Woman, Possibly a Nun of San Secondo](https://unsplash.com/photos/K_68nQgo3tk) by Jacometto Veneziano, The Metropolitan Museum of Art.
- [Virgin and Child with an Angel](https://unsplash.com/photos/cUPm85UlgtM) by Sandro Botticelli, Art Institute of Chicago.
- [The Annunciation](https://unsplash.com/photos/WEV7wiaZ3m4) by Federico Barocci, Europeana and the National Gallery of Denmark.
- [Cliff Walk at Pourville](https://unsplash.com/photos/fja2UYOT6jg) by Claude Monet, Art Institute of Chicago.

Page images are served from local WebP files. The five 128 px grain tiles from [Kai’s live portfolio](https://kaithecreative.com/) loop every 600 ms. Reduced motion shows a single tile. The editorial views use Results Letter Extralight and Regular. Vercel serves the site from the repository root with the Other framework preset.
