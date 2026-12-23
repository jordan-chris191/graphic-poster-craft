# Campaign Pack Architecture

Upgrade from a single static poster to a **Campaign Pack**: one cohesive HTML/CSS/SVG source that natively reflows across every social, story, square, and widescreen placement, exports with automated per-format QA, and packages a client-ready contact sheet.

---

## 1. Five Standard Campaign Deliverables

| Format Key | Slug | Dimensions (1× / 2×) | Primary Placement | Layout Behavior & Safe Zones |
| :--- | :--- | :--- | :--- | :--- |
| `3:4` | `3x4-feed` | `1080×1440` / `2160×2880` | Master Poster, Print & Feed | Default editorial vertical stack (`safe-x: 72px`, `safe-y: 72px`). |
| `4:5` | `4x5-portrait` | `1080×1350` / `2160×2700` | Instagram / Facebook Portrait Feed | Tightened vertical rhythm and slightly compact headline (`safe-x: 68px`, `safe-y: 64px`). |
| `9:16` | `9x16-story` | `1080×1920` / `2160×3840` | Story, Reel Cover & Vertical Display | Tall vertical layout with mandatory **platform UI safe zones**: `top >= 180px` (handle/progress bar), `bottom >= 240px` (reply/CTA bar). |
| `1:1` | `1x1-square` | `1080×1080` / `2160×2160` | Square Social Tile & Album Art | Balanced compact frame with scaled display type (e.g., `104px`) to eliminate clipping (`safe-x: 64px`, `safe-y: 60px`). |
| `16:9` | `16x9-banner` | `1920×1080` / `3840×2160` | Widescreen Billboard, YouTube & Hero Banner | Reflows from vertical stack to **horizontal asymmetric 2-column split** (copy & metadata left, focal visual right). |

---

## 2. Native `[data-format]` Reflow Architecture

Never accept letterboxed, padded, or zoomed-in resizes as a "campaign." During export, `scripts/export-campaign.mjs` sets:

```js
document.documentElement.dataset.format = '16:9'; // '3:4' | '4:5' | '9:16' | '1:1' | '16:9'
```

Author CSS custom properties keyed on `html[data-format="..."]` so every aspect ratio is genuinely art-directed:

```css
:root {
  --poster-w: 1080px;
  --poster-h: 1440px;
  --safe-x: 72px;
  --safe-y: 72px;
  --safe-top: var(--safe-y);
  --safe-bottom: var(--safe-y);
  --display-size: 132px;
}

html[data-format="3:4"] {
  --poster-w: 1080px;
  --poster-h: 1440px;
  --safe-x: 72px;
  --safe-top: 72px;
  --safe-bottom: 72px;
  --display-size: 132px;
}

html[data-format="4:5"] {
  --poster-w: 1080px;
  --poster-h: 1350px;
  --safe-x: 68px;
  --safe-top: 64px;
  --safe-bottom: 64px;
  --display-size: 124px;
}

html[data-format="9:16"] {
  --poster-w: 1080px;
  --poster-h: 1920px;
  --safe-x: 72px;
  --safe-top: 180px;     /* Story UI clearance */
  --safe-bottom: 240px;  /* Reply / swipe-up clearance */
  --display-size: 136px;
}

html[data-format="1:1"] {
  --poster-w: 1080px;
  --poster-h: 1080px;
  --safe-x: 64px;
  --safe-top: 60px;
  --safe-bottom: 60px;
  --display-size: 104px;
}

html[data-format="16:9"] {
  --poster-w: 1920px;
  --poster-h: 1080px;
  --safe-x: 96px;
  --safe-top: 84px;
  --safe-bottom: 84px;
  --display-size: 128px;
}
```

### Exact Artboard Matching Rule

`export-campaign.mjs` checks `poster.getBoundingClientRect()` against the target dimensions:
- **Match within `8px`:** Logs **`NATIVE REFLOW`** and captures edge-to-edge full-bleed artboard pixels.
- **Mismatch (`> 8px`):** Logs **`AMBIENT FALLBACK`** and frames the fixed-size poster on a color-matched backdrop canvas. Use this only for legacy fixed-size posters; always author native rules for new Campaign Packs.

Ensure `body` collapses cleanly (`margin: 0; padding: 0; width: var(--poster-w); height: var(--poster-h); overflow: hidden;`) or centers `#poster` with zero shrink/clipping so `getBoundingClientRect()` equals `spec.width × spec.height` within `1px`.

### Widescreen (`16:9`) Asymmetric Split Pattern

Do not merely stretch a vertical poster sideways. On `16:9`, switch the main grid into a balanced horizontal layout:

```css
html[data-format="16:9"] .layer-foreground {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  grid-template-rows: 1fr auto;
  column-gap: 64px;
}
```

Place the headline + lead context in column 1, anchor metadata across the bottom of column 1 (or full bottom baseline), and position the hero plate/cutout/sculptural focal visual cleanly in column 2.

---

## 3. Billboarding Series & `campaign.json` Manifest

For multi-poster billboarding series (e.g., 3 product colorways, 4 festival headliners, or 5 seasonal menus), lock the **modular grid, typography system, and safe-zone tokens** while swapping colorway (`--bg`, `--ink`, `--accent`), headline copy, or hero plate across sibling HTML files.

Batch-export the entire series into one unified campaign folder and contact sheet using `--manifest`:

### Input `campaign.json` Schema

```json
{
  "formats": ["3:4", "4:5", "9:16", "1:1", "16:9"],
  "scale": 2,
  "items": [
    { "file": "./series-01-obsidian.html", "name": "series-01" },
    { "file": "./series-02-vermilion.html", "name": "series-02" },
    { "file": "./series-03-alabaster.html", "name": "series-03" }
  ]
}
```

### CLI Commands

```bash
# Single poster -> 5-format Campaign Pack + Contact Sheet + Per-Format Audit
node scripts/export-campaign.mjs poster.html \
  --out-dir out/campaign/ \
  --formats 3:4,4:5,9:16,1:1,16:9 \
  --scale 2 \
  --sheet \
  --audit

# Multi-poster billboarding series via campaign.json manifest
node scripts/export-campaign.mjs --manifest campaign.json \
  --out-dir out/series-campaign/ \
  --sheet \
  --audit

# Skip contact sheet when you only need raw deliverables
node scripts/export-campaign.mjs poster.html --no-sheet
```

### Outputs Written to `--out-dir`

1. **Per-format PNGs:** `<name>-<slug>.png` (e.g., `poster-3x4-feed.png`, `poster-9x16-story.png`, `poster-16x9-banner.png`).
2. **Campaign Contact Sheet PNG (`--sheet`, default on):** `<baseName>-contact-sheet.png` (`2400×1400` dark studio gallery `#0B0D12`) showing proportional framed previews of every exported format with labels (`format`, pixel dimensions, and `NATIVE` / `FRAMED` badge) for instant client sign-off and cross-ratio QA.
3. **Output Metadata Manifest (`campaign-manifest.json`):** Machine-readable record of `source`, `generatedAt`, `scale`, `contactSheet`, and per-export `{ format, slug, width, height, pixelWidth, pixelHeight, reflowMode, warnings, file }`.
4. **Per-Format QA Report (`--audit`):** Prints `NATIVE REFLOW` vs `AMBIENT FALLBACK` plus any overflow, edge-clipping, or undecoded-image warnings discovered at each exact aspect ratio before capture.

---

## 4. Starter Template

Start every new Campaign Pack from [resources/campaign-template.html](../resources/campaign-template.html). It comes pre-wired with:
- 6-layer **Hybrid-ready 2.5D Depth Sandwich** (`.layer-plate`, `.layer-scrim`, `.layer-backdrop-type`, `.layer-hero`, `.layer-foreground`, `.layer-grain`).
- Native `html[data-format="..."]` CSS reflow for all 5 standard ratios (`3:4`, `4:5`, `9:16`, `1:1`, `16:9`).
- Strict `9:16` UI safe margins (`top: 180px`, `bottom: 240px`) and `16:9` horizontal asymmetric 2-column split.
- Passing `audit-poster.mjs` metrics (zero clipping, zero collisions, high contrast, `tabular-nums`, zero em dashes).
