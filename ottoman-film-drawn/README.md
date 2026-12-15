# Ottoman drawn film: source files

Source for the 316-shot drawn-style explainer. Generated media is not tracked:
maps (m-sXXX.jpg), card backgrounds (card-sXXX.png), narration WAVs, parts and renders.

Rebuild outline:
1. Narration: generate assets/vo/*.wav and assets/audio.json from film.json (vo sentences).
2. `node gen-film.mjs` writes parts/part-01..08 (scenes.js, maps, cards, film.json per part).
3. `bash build-parts.sh` checks and renders each part, then joins them into one MP4.

Maps use the Natural Earth II raster (public domain) and world-atlas country shapes.
Cast drawings are flat cartoon figures produced by draw-cast.mjs (ottoman-style project).
