---
name: graphic-poster-craft
description: Design, code, review, and export professional graphic posters for any subject (gigs, restaurants, exhibitions, product launches, community events, campaigns).
---

# Graphic Poster Craft

Make clear, original, print- and screen-ready posters with one focal point, disciplined typography, and strict quality control.

## Workflow

1. **Get the facts**
   Confirm purpose, audience, exact size (screen pixels or print dimensions), and required text. Ask *only* for what is missing. **Never invent dates, prices, venues, or handles.**

2. **Sketch three rough ideas, finish only one**
   Write three distinct 1–2 line concepts tailored to the subject. Reject any idea that would work just as well for a different subject. Finish only the strongest.

3. **Build on a clear visual structure**
   - One dominant focal point and one primary headline (clear 1-second reading order).
   - Explicit grid and generous margins / negative space (keep 30–45% quiet breathing room).
   - **Two typefaces maximum ("One Diva Per Page").** Apply the Distance Legibility Rule (no hairline display serifs below `28px`), use `tabular-nums` for prices/times/dates, adjust headline tracking/leading by eye, and confirm webfonts actually loaded. See [references/typography-and-font-selection.md](./references/typography-and-font-selection.md) for the Google Fonts + Fontshare pairing table.
   - **Use supplied or licensed imagery** whenever code-drawn shapes would look like clip art. Never bake text or logos into generated/AI images; render all copy, prices, and logos in crisp HTML/CSS/SVG.

4. **Load style guidance only when needed**
   Keep this workflow lean—read only the reference matching the brief:
   - Domain playbooks: `references/playbooks/` (`music-events-and-cinema.md`, `food-and-beverage.md`, `culture-and-exhibitions.md`, `commercial-ads-and-product.md`, `kpop-zine-collage.md`)
   - Art direction & anti-slop rules: [references/art-direction-and-critique.md](./references/art-direction-and-critique.md)
   - Type pairing & color: [references/typography-and-font-selection.md](./references/typography-and-font-selection.md), [references/color-and-grading.md](./references/color-and-grading.md)
   - Depth, texture & Photoshop FX (read only 1–2 category modules via the router): [references/photoshop-fx/INDEX.md](./references/photoshop-fx/INDEX.md) (69 presets across color/film grades, blur/optics, distort/refract, print/halftones/ASCII, lighting/shadows, layer styles, and physical substrates)
   - Additional FX guides: [references/textures-filters-lighting.md](./references/textures-filters-lighting.md), [references/blur-and-distortion-fx.md](./references/blur-and-distortion-fx.md), [references/collage-and-zine-fx.md](./references/collage-and-zine-fx.md), [references/3d-typography-craft.md](./references/3d-typography-craft.md)
   - Production modes: [references/pipeline-architecture.md](./references/pipeline-architecture.md), [references/hybrid-ai-art-mode.md](./references/hybrid-ai-art-mode.md), [references/campaign-pack-architecture.md](./references/campaign-pack-architecture.md), [references/brand-kit-and-batch.md](./references/brand-kit-and-batch.md), [references/mockups-and-motion.md](./references/mockups-and-motion.md)

5. **Strict quality gate (up to 3 rounds)**
   - Run `node scripts/audit-poster.mjs poster.html` (add `--format 9:16` for Story safe zones). It reads the real artboard size, counts both HTML and SVG text, and **fails** if any check cannot run. Fix every error first.
   - Render full size and a 20% thumbnail (`node scripts/export-poster.mjs poster.html`).
   - Have a **separate reviewer** (one that did not make the poster, if available) inspect both images and reject:
     - Generic ideas that could fit another subject
     - Hard-to-read text or weak contrast
     - Pointless decoration (fake codes, `//`, barcodes, filler squares, interior crosshairs, glowing status dots)
     - Cramped margins or cluttered boxes
     - Elements that look pasted on or lit inconsistently
   - Fix the single biggest problem first, up to three rounds.

6. **Export production-ready files**
   - **Screen:** Exact requested pixel size (`node scripts/export-poster.mjs poster.html --scale 1` or `2`).
   - **Print:** 3mm bleed, safe margins (5–10mm inside trim), 300 DPI target, and PDF (`--bleed --pdf --paper a4|a3|letter|auto`). Include the generated `.print-notes.txt` telling the printer what must still be handled (sRGB→CMYK ICC conversion, rich black/spot inks, transparency flattening, and physical proof check).
   - **Multi-format / batch / mockups / motion:** `scripts/export-campaign.mjs`, `scripts/render-batch.mjs`, `scripts/export-mockup.mjs`, `scripts/export-motion.mjs`.

## Starters & Examples

- Starters: [resources/poster-template.html](./resources/poster-template.html), [resources/campaign-template.html](./resources/campaign-template.html)
- Examples: `examples/01`–`05` (`01-filipino-food-menu.html`, `02-monolith-architecture-exhibition.html`, `03-pulse-live-tour.html`, `04-m3-analog-camera-ad.html`, `05-kuro-ramen-hybrid-campaign.html`)
