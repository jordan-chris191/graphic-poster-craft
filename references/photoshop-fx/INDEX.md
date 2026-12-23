# Adobe Photoshop FX & Preset Library — Master Router

Progressive-disclosure FX library translating authentic Adobe Photoshop Camera Raw, Filter Gallery, Blur Gallery, Distort/Liquify, Bitmap/Print, Layer Styles, and physical substrates into deterministic headless-Chromium-safe HTML/CSS/SVG/Canvas code.

**Read ONLY the 1–2 category files needed for your brief.**

## Category Modules (69 Presets Total)

| File | Scope | Presets |
| :--- | :--- | :---: |
| [color-and-film-grades.md](./color-and-film-grades.md) | Camera Raw film stocks & editorial/graphic Adjustment Layer grades | 14 |
| [blur-and-optics.md](./blur-and-optics.md) | Blur Gallery, depth-of-field, Pro-Mist bloom & optical lens flares | 10 |
| [distort-and-refract.md](./distort-and-refract.md) | Distort, Liquify, fluted glass refraction, slit-scan, glitch & displacement | 9 |
| [stylize-and-print-fx.md](./stylize-and-print-fx.md) | Filter Gallery, Bitmap dithering, micro-stipple halftones, Riso & ASCII | 11 |
| [lighting-and-compositing.md](./lighting-and-compositing.md) | Blend-mode cookbook, 3-layer studio shadows, gobos & relighting | 7 |
| [layer-styles-and-type-fx.md](./layer-styles-and-type-fx.md) | Layer Styles, metallic chrome bevels, foil stamps, deboss & ink bleed | 9 |
| [surfaces-and-substrates.md](./surfaces-and-substrates.md) | Paper stocks, newsprint, creases, shrinkwrap, wheatpaste & film grain | 9 |

---

## Fast Lookup: Poster Mood / Domain → Recommended Preset Stack

| Poster Mood / Domain | Color Grade (Max 1) | Optical / Distort (0–2) | Layer / Type Style (0–1) | Surface Finish (1) |
| :--- | :--- | :--- | :--- | :--- |
| **Indie Gig / Club Night** | `cinestill-800t-halation` or `ilford-hp5-monochrome` | `chromatic-aberration-edge`, `motion-blur-directional` | `knockout-cutout-type` | `film-grain-16mm-heavy` |
| **Editorial Fashion / Flash Portrait** | `matte-black-lift-editorial` or `split-tone-teal-amber` | `fluted-glass-vertical`, `chromatic-aberration-edge` | `liquid-chrome-bevel` | `film-grain-35mm` |
| **Luxury Perfume / Gallery Monograph** | `portra-400-warm` or `matte-black-lift-editorial` | `field-blur-3plane`, `pro-mist-quarter-bloom` | `letterpress-deboss` or `gold-silver-foil-stamp` | `uncoated-cotton-stock` |
| **Food, Cafe & Restaurant** | `kodak-gold-nostalgia` or `portra-400-warm` | `gobo-botanical-leaf`, `tilt-shift-miniature` | `ink-bleed-spread` | `uncoated-cotton-stock` |
| **Punk Zine / Streetwear Drop** | `kodak-tri-x-gritty` or `duotone-gradient-map` | `xerox-punk-threshold`, `micro-stipple-halftone` | `stroke-offset-brutalist` | `aged-newsprint-warm` + `folded-poster-creases` |
| **Hackathon / Terminal / Cyber Tech** | `crt-phosphor-emerald` | `ascii-terminal-grid`, `crt-barrel-curvature` | `phosphor-crt-glow` | `crt-scanline-screenprint` |
| **K-Pop / Y2K Collectible Collage** | `fuji-velvia-vivid` or `duotone-gradient-map` | `pro-mist-half-dreamy`, `pixel-stretch-slit-scan` | `inflated-y2k-gloss` or `holographic-iridescent-foil` | `plastic-shrinkwrap-sheen` |
| **Architecture / Design Exhibition** | `bleach-bypass-cinema` or `ilford-hp5-monochrome` | `fluted-glass-vertical`, `gobo-brutalist-arch` | `letterpress-deboss` | `uncoated-cotton-stock` |
| **Risograph / Indie Market Print** | `tritone-spot-ink` | `riso-overprint-2c`, `micro-stipple-halftone` | `ink-bleed-spread` | `kraft-cardboard-fiber` |
| **Sci-Fi / Thermal / Infrared Art** | `infrared-aerochrome` or `thermal-heat-map` | `heat-haze-ripple`, `anamorphic-lens-streak` | `knockout-cutout-type` | `film-grain-35mm` |

---

## Photoshop Compositing Discipline

1. **Max Stack Rule (Prevent Mud & Overcooking)**
   `1 Color Grade` + `1–2 Optical/Distort FX (optional)` + `1 Layer/Type Style (optional)` + `1 Print/Surface Finish`.
   - **Never stack two conflicting Color Grades** on the same image/plate. (Mark active grade `<filter>` tags with `data-fx-role="color-grade"` so `scripts/audit-poster.mjs` can enforce this.)

2. **Strict Layer Order**
   `Base Plate` → `Color Grade` → `Lighting / Shadows` → `Optical / Distort FX` → `2.5D Interlocked Type & Layer Styles` → `Global Print / Surface Finish (top pass)`

3. **Zero Mud / Zero Clutter**
   - Keep global grain/substrate overlay opacity subtle (`0.03–0.09` for dark posters, `0.04–0.12` for light paper stocks). `audit-poster.mjs` warns if an overlay exceeds safe opacity.
   - Never let bloom, chromatic aberration, or distortion blur facial eyes, glasses, or readable body copy.
   - Always verify rendered contrast and 20% thumbnail clarity after applying FX.

4. **Materiality Only (Anti-Template-Cloning)**
   - Presets govern **color, optics, lighting, and texture**—never layout skeletons. Keep every poster's composition, grid, and visual hook specific to its brief.
