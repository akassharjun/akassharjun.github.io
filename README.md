# Akassharjun Shanmugarajah — Interactive Line-Art Platformer & Portfolio

A full-viewport **vector line-art side-scrolling platformer** portfolio paired with a clean **editorial Classic View** (`Alt+P` or header toggle), built as a zero-build static site for GitHub Pages.

## Highlights
- **Full-Screen Line-Art Side-Scrolling World (`<canvas>` + camera-synced sky layer)**:
  - Parallax Melbourne skyline (Eureka Tower, Arts Centre spire, Flinders Street dome, Bolte Bridge) and architectural blueprint grid.
  - Platformer mechanics blended directly with backend engineering milestones:
    - **Platform-to-Card Resonance**: landing on labeled platforms pulses the matching portfolio card above.
    - **Distributed Request Trace**: jumping across `POSTGRES` → `ASYNC QUEUE` → `AWS · DOCKER` lights up a live vector request trace and resolves `200 OK · TRACE 3/3`.
    - **Idempotent Retry Echo**: dashing (`Shift`) in the Circles.Life section fires two parallel request strokes that converge into a single deduplicated `200 OK` response.
    - **CI/CD Time Compression**: crossing the `-10m CI/CD >>>` boost strip visibly collapses the legacy 16m Node v8 pipeline bar down to 6m while accelerating your runner.
    - **Interactive `14/14` Run Drawer & Fair Speedrun Timer**: collect all 14 diamond nodes to unlock the **Gold Hyper-Trail**; tracks authentic unwarped best times.
- **Editorial Classic View (`#classic` or `Alt+P`)**:
  - Single-column `#080a0f` editorial layout with a compact 4-row skills matrix, left-rail timeline dates, Education & IEEE publication, 7 distinct project cards, dedicated Community section, downloadable CV PDF, and an on-demand `>_ Terminal`.

## Structure
- `index.html` — Full-viewport platformer + editorial Classic View shell
- `css/styles.css` — Line-art animations, responsive scroll guards, reduced-motion support & Classic View styles
- `js/data.js` — Single source of truth for copy & level geometry
- `js/platformer.js` — 60fps physics, parallax renderer & backend-themed mechanics
- `js/sound.js` — Web Audio synthesizer with master-gain instant mute & persistence
- `js/ui.js` — World-space renderer, 14/14 popover, hash routing & Classic View hydration
- `assets/Akassharjun-Shanmugarajah-CV.pdf` — Downloadable CV
