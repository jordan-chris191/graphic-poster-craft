# Brand Kit Extraction & Batch Rendering

Two zero-dependency CLI scripts turn client assets into reusable poster tokens and scale a single HTML template across entire series.

---

## 1. Brand Kit Extractor (`scripts/extract-brand.mjs`)

Use this whenever starting work for a real client or brand with a cover banner, product photo, or raster logo. It samples a clean palette, verifies WCAG contrast ratios, removes flat dark/light backgrounds from logos with anti-aliased edge un-premultiplication, and outputs importable CSS custom properties.

### Command

```bash
node scripts/extract-brand.mjs \
  --cover assets/cover.jpg \
  --logo assets/logo-raw.jpg \
  --name "MotoScan ECU" \
  --tagline "Precision Diagnostics & Remapping" \
  --phone "+63 917 555 0142" \
  --location "Quezon City, PH" \
  --socials "@motoscan.ecu" \
  --mode auto \
  --out-dir brand-kit/
```

Requires at least one of `--cover` or `--logo`.

| Flag | Default | Purpose |
| --- | --- | --- |
| `--cover <imgPath>` | — | Primary source for palette sampling (falls back to `--logo` if omitted). |
| `--logo <imgPath>` | — | Logo raster to key to transparent alpha and tight-crop to `<outDir>/logo.png`. |
| `--name` / `--tagline` | `""` | Brand identity metadata saved into `brand.json`. |
| `--phone` / `--location` / `--socials` | `""` | Contact metadata saved under `brand.json → contact`. |
| `--mode auto\|dark\|light` | `auto` | Force dark or light ground; `auto` checks average cover luminance. |
| `--out-dir <dir>` | `brand-kit` | Output directory for `brand.json`, `brand-tokens.css`, and `logo.png`. |
| `--browser <path>` | auto-detect | Explicit Chrome/Edge binary (also honors `CHROME_PATH`). |

### How Palette Sampling Works

- Images are drawn onto an offscreen canvas (max `360px` wide).
- `--brand-bg` picks the dominant tone matching the resolved `dark` or `light` mode, with `--brand-surface` subtly lifted/tinted for cards and `--brand-ink` / `--brand-muted` tuned for legibility.
- `--brand-accent` strictly filters for vivid pixels (`saturation > 0.45 && value > 0.35`) and computes the top weighted hue-cluster centroid so dark shadows and neutral backgrounds never pollute the accent color. (Monochrome assets gracefully relax to `s > 0.25 && v > 0.25` before falling back to a clean default.)
- `--brand-accent-bright` derives a brighter specular highlight variant for glows, underlines, and micro-labels.
- WCAG contrast ratios (`inkOnBg`, `accentOnBg`, `accentBrightOnBg`) are reported both in the terminal summary and in `brand.json`.

### Logo Extraction Tips

- **Dark backgrounds** (`avgBorderLum < 0.35`): Smooth alpha is keyed from `max(r, g, b)` above the border floor (`clamp((maxc - floor) / 0.28, 0, 1)`) and un-premultiplied (`rgb / max(alpha, 0.05)`) to eliminate dark halos on white or neon lettering.
- **Light backgrounds** (`avgBorderLum > 0.70`): Smooth alpha is keyed from distance to white (`clamp((dist - 0.08) / 0.24, 0, 1)`) and un-premultiplied against white so edges blend cleanly over dark or colored posters.
- **Already-transparent PNGs**: Existing alpha is preserved and tight-cropped with `2px` padding.
- For best results, supply the highest-resolution flat logo available (up to `1600px` max dimension is preserved). Avoid JPEG logos with heavy compression noise around thin strokes.

### `brand.json` Schema

```json
{
  "name": "MotoScan ECU",
  "tagline": "Precision Diagnostics & Remapping",
  "contact": {
    "phone": "+63 917 555 0142",
    "location": "Quezon City, PH",
    "socials": "@motoscan.ecu"
  },
  "mode": "dark",
  "palette": {
    "bg": "#0C1118",
    "surface": "#18202B",
    "ink": "#EEF2F7",
    "muted": "#9AA4B2",
    "accent": "#0084FF",
    "accentBright": "#66C2FF"
  },
  "contrast": {
    "inkOnBg": 16.42,
    "accentOnBg": 5.18,
    "accentBrightOnBg": 10.04
  },
  "assets": {
    "logo": "./logo.png",
    "cover": "../assets/cover.jpg"
  },
  "generatedAt": "2026-12-23T07:32:00.000Z"
}
```

### Using `brand-tokens.css`

```css
@import "../brand-kit/brand-tokens.css";

#poster {
  background: var(--brand-bg);
  color: var(--brand-ink);
}

.card {
  background: var(--brand-surface);
  color: var(--brand-muted);
}

.headline em {
  color: var(--brand-accent-bright);
}
```

---

## 2. Batch Series Renderer (`scripts/render-batch.mjs`)

Use this whenever producing a cohesive multi-item series from a single locked poster layout:
- Product catalog tiers and spec cards
- Music festival artist lineup cards
- Restaurant menu specials and promo tiles
- Conference speaker badges or pricing cards

A single persistent headless Chrome/Edge session renders every row in sequence, measures `#poster` bounds, writes `<outDir>/<slug>.png`, optionally audits overflow/clipping/images, builds a `2400×1400` dark-studio (`#0B0D12`) contact sheet, and writes `<outDir>/batch-manifest.json`.

### Command

```bash
node scripts/render-batch.mjs posters/tier-template.html \
  --data data/tiers.json \
  --out-dir batch/ \
  --scale 2 \
  --audit
```

| Flag | Default | Purpose |
| --- | --- | --- |
| `--data <file>` | required | `.json` array (or `{ "items": [...] }`) or RFC-4180 `.csv` file. |
| `--out-dir <dir>` | `batch` | Output directory for PNGs, contact sheet, and manifest. |
| `--scale <n>` | `2` | Device pixel scale factor (e.g., `2` exports 1080×1350 as 2160×2700px). |
| `--sheet` / `--no-sheet` | `--sheet` | Toggle generation of `<outDir>/batch-contact-sheet.png`. |
| `--audit` | `false` | Check for broken images, `#poster` overflow, and visible text edge-clipping. |
| `--browser <path>` | auto-detect | Explicit Chrome/Edge binary (also honors `CHROME_PATH`). |

### Placeholder Contract

Inside `<template.html>`:
- `{{key}}` — **HTML-escaped** value (`&`, `<`, `>`, `"`, `'` escaped). Safe for headlines, prices, descriptions, names, and attributes.
- `{{{key}}}` — **Raw unescaped** value. Use only for trusted markup snippets (e.g., inline `<svg>` badges or `<span>` line-break formatting).
- Nested JSON dot-paths (`{{stats.hp}}`) are supported automatically. Missing keys render as empty strings.
- Temporary HTML files are created next to `<template.html>` so all relative CSS, font, and image paths resolve identically, and are always deleted in `finally`.

Output filenames slugify the first available field among `slug`, `id`, `name`, `title`, `headline`, or fall back to `item-01`, `item-02`, etc. Duplicate slugs receive numeric suffixes (`-2`, `-3`) to avoid silent overwrites.

### Data Examples

**JSON (`data/tiers.json`)**
```json
[
  {
    "slug": "stage-1-street",
    "badge": "Daily Rider",
    "title": "Stage 1 Street",
    "price": "$249",
    "headlineHtml": "SMOOTH <em>THROTTLE</em>",
    "image": "../assets/stage1.png"
  },
  {
    "slug": "stage-2-track",
    "badge": "Track Ready",
    "title": "Stage 2 Track",
    "price": "$399",
    "headlineHtml": "PEAK <em>OUTPUT</em>",
    "image": "../assets/stage2.png"
  }
]
```

**CSV (`data/lineup.csv`)**
```csv
slug,artist,stage,time,note
neon-pulse,Neon Pulse,Main Stage,21:00,"Headline live set, visuals included"
sub-zero,Sub Zero,Warehouse B,22:30,"Vinyl ""after hours"" session"
```

### Outputs

- `<outDir>/<slug>.png` — Full-resolution export per row.
- `<outDir>/batch-contact-sheet.png` — `2400×1400` dark-studio overview sheet with label, dimensions, and `PASS` / `AUDIT PASS` / `WARN (N)` badge.
- `<outDir>/batch-manifest.json` — Machine-readable summary: `{ template, data, generatedAt, scale, contactSheet, items: [{ index, slug, width, height, pixelWidth, pixelHeight, warnings, file }] }`.
