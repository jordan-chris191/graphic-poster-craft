# Graphic Poster Craft (v4.0)

An AI agent skill for designing, art-directing, coding, and exporting high-impact graphic posters, brand kits, batch series, multi-format campaign packs, context mockups, and kinetic social reels with intentional design language, emotional resonance, disciplined visual hierarchy, expressive typography, and tactile surface craft.

> **v4.0 Highlights:** Everything in v3.0's **Tri-Mode Pipeline** and **Native Multi-Format Campaign Packs**, plus **Brand Kit Persistence** (`extract-brand.mjs`), **Data-Driven Batch Poster Factory** (`render-batch.mjs`), **Vector Print PDF Export** (`--pdf`), **Negative-Space & Focal-Point Saliency** (`analyze-reference.mjs --zones`), **Context & Story Safe-Zone Mockups** (`export-mockup.mjs`), **Kinetic Social Reel Motion Export** (`export-motion.mjs` via `ffmpeg`), and an upgraded **QA Linter** with `9:16` Story UI safe-zone & Anti-AI-Slop checks.

> **Core Philosophy:** A poster is not a brochure or a webpage. Viewers decide whether to look in under one second—unite one dominant visual hook, one primary headline (2–6 words), and one clear call to action under a strict 50–75 word cap.

---

## Showcase

Every poster below is self-contained HTML/CSS/SVG built from the 2.5D Depth Sandwich architecture using real photography (zero synthetic images) and exported at 2× resolution with `scripts/export-poster.mjs`.

<table>
  <tr>
    <td align="center" width="50%">
      <a href="./examples/01-filipino-food-menu.html">
        <img src="./examples/previews/01-filipino-food-menu.png" alt="KUSINA — Filipino Heritage 3-Dish Food Menu Poster" width="100%" />
      </a>
      <br />
      <strong>01. Masked &amp; Risograph Food Menu (Filipino Heritage)</strong><br />
      <sub>Kusina Luna · Anton + Cormorant Garamond · Photo-masked display type, BiRefNet 2.5D cutouts, torn-paper split &amp; woven abaca paper textures</sub><br />
      <a href="./examples/01-filipino-food-menu.html">View HTML Source</a>
    </td>
    <td align="center" width="50%">
      <a href="./examples/02-monolith-architecture-exhibition.html">
        <img src="./examples/previews/02-monolith-architecture-exhibition.png" alt="MONOLITH — Brutalist Concrete & Fluted Glass Exhibition Poster" width="100%" />
      </a>
      <br />
      <strong>02. Fluted Glass &amp; Brutalist Architecture Exhibition</strong><br />
      <sub>Tokyo National Design Center · Space Grotesk + Instrument Serif + JetBrains Mono · Real Canvas cylindrical glass refraction, prism dispersion &amp; 2.5D concrete interlock</sub><br />
      <a href="./examples/02-monolith-architecture-exhibition.html">View HTML Source</a>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./examples/03-pulse-live-tour.html">
        <img src="./examples/previews/03-pulse-live-tour.png" alt="PULSE — Zero-Image 3D Liquid-Chrome Electronic Tour Poster" width="100%" />
      </a>
      <br />
      <strong>03. Zero-Image 3D Liquid-Chrome Music Tour (Three.js)</strong><br />
      <sub>PULSE World Tour · Syne + JetBrains Mono · Procedural Three.js PBR torus sculpture, sculpted 3D title &amp; slit-scan kinetic backdrop</sub><br />
      <a href="./examples/03-pulse-live-tour.html">View HTML Source</a>
    </td>
    <td align="center" width="50%">
      <a href="./examples/04-m3-analog-camera-ad.html">
        <img src="./examples/previews/04-m3-analog-camera-ad.png" alt="M3 — Swiss Industrial Hardware Launch Poster" width="100%" />
      </a>
      <br />
      <strong>04. Swiss Industrial Hardware Launch Ad (Leica M3)</strong><br />
      <sub>Wetzlar Archive Edition · Space Grotesk + JetBrains Mono · BiRefNet studio cutout, 3-layer grounding &amp; precision schematic callouts</sub><br />
      <a href="./examples/04-m3-analog-camera-ad.html">View HTML Source</a>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="./examples/05-kuro-ramen-hybrid-campaign.html">
        <img src="./examples/previews/05-kuro-ramen-hybrid-campaign.png" alt="KURO MENYA — Hybrid 2.5D Interlock Ramen Campaign Poster" width="100%" />
      </a>
      <br />
      <strong>05. Hybrid 2.5D Interlock &amp; Campaign Pack (KURO MENYA)</strong><br />
      <sub>Shibuya Late-Night Ramen · Shippori Mincho + Space Grotesk · Text-free AI plate, same-plate BiRefNet cutout interlock, optical scrim &amp; 4-format native reflow</sub><br />
      <a href="./examples/05-kuro-ramen-hybrid-campaign.html">View HTML Source</a>
    </td>
    <td align="center" width="50%">
      <a href="./examples/05-kuro-ramen-hybrid-campaign.html">
        <img src="./examples/previews/05-kuro-ramen-hybrid-contact-sheet.png" alt="KURO MENYA — 4-Format Native Campaign Contact Sheet" width="100%" />
      </a>
      <br />
      <strong>05. Native Multi-Format Contact Sheet (3:4 · 9:16 · 1:1 · 16:9)</strong><br />
      <sub>Generated with <code>export-campaign.mjs --sheet</code> · 4/4 NATIVE REFLOW across feed, Story safe zones, square tile &amp; widescreen split</sub><br />
      <a href="./examples/05-kuro-ramen-hybrid-campaign.html">View HTML Source</a>
    </td>
  </tr>
</table>

---

## Tri-Mode Pipeline

1. **Mode A — Real Photo / Reference-Image Mode** — Drop in a folder of real user photos (hero + insets), or use whenever *"no synthetic/AI images"* is requested:
   ```bash
   # Batch-prep hero BiRefNet cutout (via rembg), WCAG palette, and collage-manifest.json
   node scripts/prepare-collage.mjs path/to/photos/ --hero main.jpg

   # Or analyze a single reference image for CSS :root palette variables
   node scripts/analyze-reference.mjs path/to/reference.jpg --cutout
   ```
2. **Mode B — Pure-Code Hero Mode (Zero Image Assets)** — Build sculptural editorial SVG graphics or studio-lit Three.js PBR 3D heroes (`RoomEnvironment` + `MeshPhysicalMaterial`) directly inside Layer 4.
3. **Mode C — Hybrid AI-Art + Code-Type** — Generate a clean, **text-free** AI plate with explicit reserved negative space, extract exact palette tokens (and optional same-plate BiRefNet cutout) with `analyze-reference.mjs`, then render 100% of typography, logos, prices, grids, and shared print grain in HTML/CSS/SVG code (see [references/hybrid-ai-art-mode.md](./references/hybrid-ai-art-mode.md) and [references/pipeline-architecture.md](./references/pipeline-architecture.md)).

---

## What's Inside

```text
graphic-poster-craft/
├── SKILL.md                                # Main workflow, playbook router & pro critique audit
├── README.md                               # Project overview & poster showcase gallery
├── references/
│   ├── playbooks/                          # Domain-specific poster playbooks (progressive disclosure)
│   │   ├── kpop-zine-collage.md            # K-Pop, Y2K scrapbook & punk zine multi-photo collages
│   │   ├── food-and-beverage.md            # Ramen, cafes, fine dining & beverage posters
│   │   ├── commercial-ads-and-product.md   # Brand ads, hardware launches & service shops
│   │   ├── music-events-and-cinema.md      # Concerts, club nights, albums & film screenings
│   │   └── culture-and-exhibitions.md      # Galleries, museums, architecture & book talks
│   ├── art-direction-and-critique.md       # Visual metaphors, eye-path zones & 10-point senior jury scorecard
│   ├── color-and-grading.md                # OKLCH color harmony, film stock LUTs & CMYK spot-ink gamut rules
│   ├── collage-and-zine-fx.md              # Pure-code torn paper, smooth SDF outlines, halftones & Y2K FX
│   ├── styles-and-emotion.md               # 9 distinct poster styles & emotional mappings
│   ├── techniques-and-layout.md            # 2.5D Depth Sandwich, typography & export rules
│   ├── typography-and-font-selection.md    # Cultural font pairing, baseline grids, rag shaping & kinetic type
│   ├── textures-filters-lighting.md        # Paper stocks, riso, hot-foil, letterpress deboss & 3-layer shadows
│   ├── blur-and-distortion-fx.md           # Motion blur, radial lens aberration, Canvas fluted glass & slit-scan
│   ├── 3d-typography-craft.md              # Liquid-chrome reflection maps, per-letter 3D bevels & materials
│   ├── composition-and-print.md            # 8 archetypes, 60-30-10 color, bleed & campaign sizing
│   ├── code-recipes.md                     # CSS/SVG/Canvas tactile snippets, fonts & palettes
│   ├── hybrid-ai-art-mode.md               # Mode C: Text-free AI plates + code-type compositing & QA
│   ├── campaign-pack-architecture.md       # 5-format native [data-format] reflow, manifests & contact sheets
│   ├── brand-kit-and-batch.md              # Persistent brand kits (brand.json/CSS/logo) & JSON/CSV batch factory
│   ├── mockups-and-motion.md               # Context/safe-zone mockups & deterministic MP4/WebM motion loops
│   └── pipeline-architecture.md            # Tri-mode decision matrix (Real Photo, Pure Code, Hybrid AI-Art)
├── resources/
│   ├── poster-template.html                # Single-format 6-layer 2.5D starter artboard
│   └── campaign-template.html              # Hybrid-ready 5-format native reflow campaign starter
├── scripts/
│   ├── _cdp.mjs                            # Shared zero-dependency CDP client, browser launcher & format specs
│   ├── audit-poster.mjs                    # Senior QA linter (9:16 safe zones, Anti-AI-Slop, contrast, collisions, CMYK)
│   ├── export-poster.mjs                   # 2× PNG, 20% thumbnail, --bleed pre-press & --pdf vector print exporter
│   ├── export-campaign.mjs                 # Multi-format (3:4, 4:5, 9:16, 1:1, 16:9) pack + contact sheet + audit
│   ├── extract-brand.mjs                   # Brand kit extractor (brand.json, brand-tokens.css, transparent logo.png)
│   ├── render-batch.mjs                    # Data-driven {{key}} JSON/CSV batch renderer + contact sheet + audit
│   ├── export-mockup.mjs                   # Context mockups (gallery, phone-story --safe-zones, street)
│   ├── export-motion.mjs                   # Deterministic kinetic reel exporter (CSS / __POSTER_SEEK__ -> MP4/WebM)
│   ├── analyze-reference.mjs               # Palette extractor + --zones negative-space saliency + optional rembg cutout
│   └── prepare-collage.mjs                 # Multi-photo batch cutout & collage-manifest.json builder
└── examples/
    ├── 01-filipino-food-menu.html               # Filipino culinary risograph & masking showcase
    ├── 02-monolith-architecture-exhibition.html # Brutalist concrete & fluted glass refraction showcase
    ├── 03-pulse-live-tour.html                  # Zero-image Three.js 3D liquid-chrome tour showcase
    ├── 04-m3-analog-camera-ad.html              # Swiss industrial hardware & schematic callouts showcase
    ├── 05-kuro-ramen-hybrid-campaign.html       # Hybrid 2.5D interlock & 4-format native campaign showcase
    ├── assets/                                  # Real CC Wikimedia photography, Mode C plate & BiRefNet cutouts
    └── previews/                                # Rendered 2× showcase PNGs & contact sheets
```

---

## Installation

### Global (Available in All Projects)
Clone or copy this folder into your global Antigravity skills directory:

```bash
# macOS / Linux
git clone https://github.com/jordan-chris191/graphic-poster-craft.git ~/.gemini/config/skills/graphic-poster-craft

# Windows (PowerShell)
git clone https://github.com/jordan-chris191/graphic-poster-craft.git "$env:USERPROFILE\.gemini\config\skills\graphic-poster-craft"
```

### Project-Specific (Workspace)
Place the folder inside `.agents/skills/graphic-poster-craft` at the root of your repository.

---

## Automated QA, Pre-Press Print, Brand Kit, Batch, Mockups & Motion CLI

All scripts require **Node.js 22+** and local **Chrome, Edge, or Chromium** (zero `npm install` needed; `export-motion.mjs` additionally requires `ffmpeg`):

```bash
# 1. Automated Senior QA Audit (add --format 9:16 for Story UI safe-zone & Anti-AI-Slop checks)
node scripts/audit-poster.mjs examples/05-kuro-ramen-hybrid-campaign.html --format 9:16

# 2. Reference Palette + Negative-Space & Focal-Point Saliency Zones
node scripts/analyze-reference.mjs examples/assets/05-kuro-ramen-hybrid/kuro-plate.jpg --zones

# 3. Export 2160×2880 (2×) PNG + 20% Thumbnail + Vector Print PDF
node scripts/export-poster.mjs examples/05-kuro-ramen-hybrid-campaign.html --pdf --paper auto

# 4. Export Pre-Press Print Sheet (3mm bleed, crop marks, registration targets & CMYK strip)
node scripts/export-poster.mjs examples/04-m3-analog-camera-ad.html --bleed --pdf

# 5. Export 5-Format Native Campaign Pack + 2400×1400 Contact Sheet + Per-Format Audit
node scripts/export-campaign.mjs examples/05-kuro-ramen-hybrid-campaign.html --out-dir out/campaign/ --formats 3:4,9:16,1:1,16:9 --sheet --audit

# 6. Extract Persistent Brand Kit (brand.json, brand-tokens.css, transparent logo.png)
node scripts/extract-brand.mjs --cover cover.jpg --logo logo.jpg --name "Brand" --tagline "Tagline" --phone "0935-253-7960" --out-dir brand-kit/

# 7. Data-Driven Batch Poster Factory ({{key}} JSON/CSV -> series PNGs + Contact Sheet)
node scripts/render-batch.mjs template.html --data items.json --out-dir out/batch/ --sheet --audit

# 8. Context & Story UI Safe-Zone Mockups (gallery | phone-story | street | all)
node scripts/export-mockup.mjs examples/previews/05-kuro-ramen-hybrid-campaign.png --scene gallery --out-dir out/mockups/
node scripts/export-mockup.mjs story-9x16.png --scene phone-story --safe-zones --out-dir out/mockups/

# 9. Kinetic Social Reel Motion Export (MP4 H.264 / --webm VP9 via ffmpeg)
node scripts/export-motion.mjs animated-poster.html --out out/reel.mp4 --duration 3 --fps 30 --format 9:16
```

---

## License

MIT
