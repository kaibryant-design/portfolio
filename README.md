# Working Drafts book prototype

Open `index.html` directly or serve this folder as a static site. No build step is required.

Run `npm run dev` from this folder and open [the local preview](http://127.0.0.1:4174/). The script uses Python 3’s static file server and requires no npm dependencies.

- The landing page uses the original hero scan. Hover or focus a visible piece to mute the rest of the composition. The back sheet and **Projects** in the header open the project index. The desktop heading and project preview stay in place as the covers scroll. After scrolling stops, the nearest cover settles toward the center.
- Select a cover to bring it to the center, pause briefly, and expand it into the flat viewport spread. Each desktop page takes half the width, and phones show one full-width page. After the resize, turn with page clicks, arrow keys, corner dragging on desktop or swiping on mobile.
- Use the reader’s upper-left **Project index** link or browser Back to shrink the spread to a centered card before it returns to the index. The index restores scroll position and project focus. Reduced motion skips the transitions and page turns.
- The earlier project anthology remains accessible at `#work` for comparison.

## Portfolio roadmap

- Give each brand one two-page project story with brand context, a concise statement of impact, and a design decision supported by images.

## Studio Wall

Open the wall from a project spread or the closing page. Drag with a mouse, scroll with a trackpad, or pan with touch. The layout repeats as you pan past its edges on either axis. The return link and browser Back restore the originating reader page. A direct wall link returns to the project index.

In `studio-wall.js`, add image, caption, and optional shape entries to a territory’s `cards` list. Add a territory with a unique ID and an unused column and row, then use that ID in a case study’s `studioTerritory` field or in a link such as `#studio-wall/ac-products`. Coordinates are relative to the collection, and the grid grows around them.

## Placeholder artwork

- [Portrait of a Woman, Possibly a Nun of San Secondo](https://unsplash.com/photos/K_68nQgo3tk) by Jacometto Veneziano, The Metropolitan Museum of Art.
- [Virgin and Child with an Angel](https://unsplash.com/photos/cUPm85UlgtM) by Sandro Botticelli, Art Institute of Chicago.
- [The Annunciation](https://unsplash.com/photos/WEV7wiaZ3m4) by Federico Barocci, Europeana and the National Gallery of Denmark.
- [Cliff Walk at Pourville](https://unsplash.com/photos/fja2UYOT6jg) by Claude Monet, Art Institute of Chicago.

Page images are served from local WebP files. The five 128 px grain tiles from [Kai’s live portfolio](https://kaithecreative.com/) loop every 600 ms. Reduced motion shows a single tile. The editorial views use Results Letter Extralight and Regular. Vercel serves the site from the repository root with the Other framework preset.
