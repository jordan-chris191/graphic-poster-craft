# Mockups & Motion Export Guide

Zero-dependency studio presentation mockups (`scripts/export-mockup.mjs`) and deterministic video loop exports (`scripts/export-motion.mjs`), both powered by headless Chrome/Edge over CDP (`scripts/_cdp.mjs`).

---

## 1. Realistic Mockups (`scripts/export-mockup.mjs`)

```bash
node scripts/export-mockup.mjs <poster.png|poster.html> \
  [--scene gallery|phone-story|street|all] \
  [--safe-zones] \
  [--out-dir mockups/] \
  [--scale 1] \
  [--browser <path>]
```

- **Input:** Accepts rendered images (`.png`, `.jpg`, `.jpeg`, `.webp`) or poster HTML files (`.html`, `.htm`). HTML inputs are first rendered at `2x` via `#poster` to a temporary PNG inside `outDir` and cleaned up automatically.
- **Output:** `<outDir>/<baseName>-mockup-<scene>.png` (defaults to `<inputDir>/<baseName>-mockups/`).

### Scenes

| Scene | Canvas | Best For |
| :--- | :--- | :--- |
| `gallery` | `2000×1500` | Exhibitions, art prints, portfolio case studies, client sign-off decks. Warm plaster wall (`#EAE6DF`), subtle SVG plaster grain, overhead track spotlight cone, brushed-obsidian frame (`22px`), archival mat board (`56px`), directional drop shadow, and bottom-right caption plaque. |
| `phone-story` | `1200×1800` | Social ads, event teasers, IG/TikTok/Shorts delivery checks. Dark obsidian studio backdrop (`#0A0C12`) with a centered matte-titanium smartphone bezel displaying the artwork (`object-fit: cover`). |
| `street` | `2000×1400` | Music tours, cultural drops, streetwear, urban OOH campaigns. Dark poured-concrete metro wall with architectural panel seams, angled 3D perspective (`rotateY(-6deg) rotateX(2deg)`), wheatpaste matte sheen, sodium/cool lighting vignette, and contact shadow. |
| `all` | — | Renders all three scenes in a single headless browser session. |

### Story Safe-Zone Verification (`--safe-zones`)

When auditing a `9:16` poster in `--scene phone-story`, add `--safe-zones` to overlay translucent social UI guides directly on the screen plus a legend below the device:

- **Top UI Safe Zone (`180px` / `9.4%`):** Profile header, story progress bars, and close button.
- **Bottom CTA / Caption Zone (`240px` / `12.5%`):** Username, caption block, audio ticker, and swipe-up/CTA pill.
- **Right Action Rail:** Avatar, like, comment, share, and audio disc silhouettes.

> Keep primary headlines, logos, prices, and QR codes cleanly inside the unobstructed center corridor.

---

## 2. Deterministic Motion Posters (`scripts/export-motion.mjs`)

Requires `ffmpeg` on `PATH` (`winget install Gyan.FFmpeg` on Windows, `brew install ffmpeg` on macOS).

```bash
node scripts/export-motion.mjs <input.html> \
  [--out output.mp4] \
  [--duration 3] \
  [--fps 30] \
  [--format 3:4|9:16|1:1|16:9|4:5] \
  [--scale 1] \
  [--webm] \
  [--browser <path>]
```

- **Default output:** H.264 `.mp4` (`yuv420p`, CRF `18`, `+faststart`, even-padded dimensions for universal mobile/web playback).
- **`--webm`:** VP9 `.webm` (`yuv420p`, CRF `28`) for lightweight web embeds.
- **Format override:** Passing `--format` applies `FORMAT_MAP` viewport dimensions and sets `document.documentElement.dataset.format` so responsive posters reflow natively. Without `--format`, `#poster` is measured directly and rounded to even dimensions.

### Deterministic Animation Contract

For every frame `i` from `0` to `totalFrames - 1`, the exporter sets:

1. `window.__POSTER_TIME__ = t` (seconds, `i / fps`).
2. `window.__POSTER_PROGRESS__ = progress` (normalized loop phase, `i / totalFrames`, `[0, 1)`).
3. **Automatic CSS / Web Animations API seeking:** Every animation returned by `document.getAnimations()` is paused and jumped to `currentTime = t * 1000`. Standard CSS `@keyframes` work out of the box with zero extra JavaScript.
4. **Optional procedural hook:** Define `window.__POSTER_SEEK__(t, progress)` (sync or `async`) to drive Canvas 2D, WebGL/Three.js, or SVG attribute animations deterministically:

```js
window.__POSTER_SEEK__ = async (t, progress) => {
  const angle = progress * Math.PI * 2; // Seamless loop!
  mesh.rotation.y = Math.sin(angle) * 0.14;
  light.position.x = Math.cos(angle) * 2.5;
  renderer.render(scene, camera);
};
```

> Because `progress` runs from `0` to `(N - 1) / N`, driving periodic motion with `progress * Math.PI * 2` produces a mathematically seamless loop with no duplicate first/last frame stall.

### Keeping Motion Tasteful

Motion posters should feel like a **living gallery print**, not a frantic ad template:

- **Subtle specular light sweep:** Slow diagonal gradient glint gliding across foil, chrome, or product photography once per loop.
- **Living grain & atmosphere:** Gentle film grain offset, slow drifting volumetric haze, or breathing radial backlight glow.
- **Micro 3D movement:** Restrained hero rotation or gentle floating parallax (`±6px` to `±12px`, `±4°` to `±8°`) rather than full dizzying spins.
- **Disciplined typography entrance:** Crisp staggered masked reveal or subtle letter-spacing settle in the first `0.6s`, followed by a calm hold so viewers can actually read the poster.
