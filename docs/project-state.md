# Project state: v0.3 (2027-01-02)

## Live
- Site: https://lliebenberg93-lab.github.io/barracks/ (3D truck) and `/cv.html` (plain CV)
- Tags: v0.1 box room, v0.2 truck, v0.3 order story and plain CV

## What it does
A visitor orders one of three pizzas and the camera follows it through the kitchen, one pipeline step at a time, in about 38 seconds. The data is simulated. A tour at the end explains each station. Full plan: `docs/plan.md`.

## Files
- `index.html`, `src/main.ts`: the 3D page
- `cv.html`, `src/cv.css`: the plain CV. No JavaScript. `public/Leonard-Liebenberg-CV.pdf` is the download; change both together
- `src/stations.ts`: the 12 stations: text, status, camera view
- `src/hover.ts`, `src/panel.ts`, `src/focus.ts`: hover and click, side panel and tour, camera moves
- `src/pizzas.ts`, `src/parts.ts`, `src/steps.ts`, `src/story.ts`, `src/bubble.ts`: the menu, moving parts, story steps, the run itself, text bubbles
- `src/wetRoad.ts`: reflecting puddles
- `blender/truck_neon.blend`: source. Collection `truck_export` goes to `public/models/truck.glb` (2.5 MB, cap 3 MB)

## Decisions
- No phone number on the site or in its PDF
- No prices on the menu. `item_id` is per kind of pizza, not per order
- The ticket rail is empty and the courier out of sight until an order is placed

## Known gaps
- Evidence column in `docs/stations.md` is still TODO (LEO-109)
- Every pipeline step says "Planned"; there is no backend yet

## Next
Stage 2: build the real pipeline, one station at a time.
