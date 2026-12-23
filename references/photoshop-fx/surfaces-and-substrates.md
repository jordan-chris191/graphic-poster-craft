# Surfaces, Substrates & Tactile Finishes

9 deterministic physical-media presets applied as the **top global pass** inside the poster artboard (`pointer-events: none;`). Obey the safe opacity caps from `INDEX.md`: **`0.03–0.09` for dark posters**, **`0.04–0.12` for light paper stocks** (only subtle macro lighting creases/sheen vary slightly—stated per preset). Zero `Math.random()` calls; all noise uses deterministic SVG seeds or a seeded Mulberry32 PRNG.

---

## Presets (9)

### `uncoated-cotton-stock` — *Gallery Print / Luxury Monograph & Fine Art*

- **Photoshop Recipe:** Top texture layer filled with `#808080` (50% gray). Apply `Filter > Noise > Add Noise` (`Amount: 2.5%`, `Gaussian`, `Monochromatic`), then a soft fiber pass using `Filter > Filter Gallery > Texturizer` (`Texture: Canvas/Sandstone`, `Scaling: 70%`, `Relief: 2`, `Light: Top-Left`). Blend Mode: **Soft Light** (light paper) or **Overlay** at `Opacity: 8%–12%` with subtle warm base tint `#f4efe5`.
- **Deterministic Code:**
```html
<svg class="substrate-cotton" width="0" height="0" style="position:absolute">
  <defs>
    <filter id="cotton-paper-tex" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.68 0.72" numOctaves="4" seed="42" result="fineTooth" />
      <feColorMatrix in="fineTooth" type="saturate" values="0" result="mono" />
      <feDiffuseLighting in="mono" surfaceScale="1.15" lighting-color="#fffdf8" result="litStock">
        <feDistantLight azimuth="135" elevation="58" />
      </feDiffuseLighting>
    </filter>
  </defs>
</svg>
<div aria-hidden="true" style="position:absolute; inset:0; pointer-events:none; z-index:40;
  filter:url(#cotton-paper-tex); background:#808080; mix-blend-mode:multiply; opacity:0.09;"></div>
```
- **Guardrails:** Cap opacity at `0.06–0.12` on light paper grounds (`0.04–0.06` on deep dark posters so blacks don't lift dusty). Always keep `feColorMatrix saturate="0"` so paper tooth never introduces green/magenta digital noise into skin tones. Never push `surfaceScale > 1.8` or the fine cotton grain turns into coarse stucco distracting from thin serif hairlines.

### `aged-newsprint-warm` — *Punk Zine / Editorial Broadsheet & Archive*

- **Photoshop Recipe:** Warm cream base `#e9e0cd` (multiply cast over poster at `10%–18%` if keeping artboard white). Grain layer: `Filter > Noise > Add Noise` (`Amount: 5%`, `Gaussian`, `Monochromatic`) + `Motion Blur` (`Angle: 0°`, `Distance: 2 px`) to mimic wood-pulp fibers. Add 1 subtle uneven yellowing **Gradient Map / Radial** pass (`#bfa77a` corner edges, **Multiply**, `Opacity: 10%`). Main grain layer set to **Multiply** at `Opacity: 8%–12%`.
- **Deterministic Code:**
```html
<canvas id="fx-newsprint" width="1200" height="1600" aria-hidden="true"
  style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:40; mix-blend-mode:multiply; opacity:0.11;"></canvas>
<script>
(() => {
  const c = document.getElementById('fx-newsprint'), ctx = c.getContext('2d');
  let s = 0x51a9c3; const rand = () => (s = (s + 0x6d2b79f5) | 0, Math.imul(s ^ (s >>> 15), 1 | s), ((s ^ (s >>> 7)) >>> 0) / 4294967296);
  // Warm aged base wash + perimeter oxidation
  ctx.fillStyle = '#e7dcc5'; ctx.fillRect(0, 0, c.width, c.height);
  const g = ctx.createRadialGradient(600, 760, 260, 600, 800, 980);
  g.addColorStop(0, 'rgba(231,220,197,0)'); g.addColorStop(1, 'rgba(155,126,86,0.58)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
  // Deterministic wood-pulp flecks & short fibers
  for (let i = 0; i < 1600; i++) {
    const x = rand() * c.width, y = rand() * c.height;
    ctx.strokeStyle = rand() > 0.45 ? 'rgba(92,76,54,0.34)' : 'rgba(130,112,84,0.20)';
    ctx.lineWidth = 0.6 + rand() * 0.9;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rand() - 0.5) * 14, y + (rand() - 0.5) * 4); ctx.stroke();
  }
})();
</script>
```
- **Guardrails:** Keep overlay opacity `≤ 0.12` (`0.08–0.11` typical) so yellowed multiply doesn't drop body-text luminance contrast below `4.5:1`. **Portrait safety:** never let dark pulp flecks exceed `1.5 px` width or cluster heavily over faces, eyes, or teeth. Avoid applying warm sepia aging on icy cyan/clinical tech posters where yellow turns crisp blue into muddy olive.

### `kraft-cardboard-fiber` — *Organic Packaging / Indie Market & Risograph*

- **Photoshop Recipe:** Base warm kraft `#c7a77e` (only for raw cardboard ground, or as subtle top **Multiply** fiber wash at `10%–12%`). Apply `Filter > Render > Fibers` (`Variance: 14`, `Strength: 3`), rotate `90°`, then layer `Noise: 6%` (Monochromatic) + sparse dark speck mask (`Threshold: 242` inverted). Blend mode: **Overlay** or **Soft Light** at `Opacity: 10%–14%` (dark grounds: `0.06`).
- **Deterministic Code:**
```html
<canvas id="fx-kraft" width="1200" height="1600" aria-hidden="true"
  style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:40; mix-blend-mode:multiply; opacity:0.12;"></canvas>
<script>
(() => {
  const c = document.getElementById('fx-kraft'), ctx = c.getContext('2d');
  let s = 0x2f81b7; const rand = () => (s = (s + 0x6d2b79f5) | 0, Math.imul(s ^ (s >>> 15), 1 | s), ((s ^ (s >>> 7)) >>> 0) / 4294967296);
  ctx.fillStyle = '#c9a980'; ctx.fillRect(0, 0, c.width, c.height);
  // Subtle directional corrugated/kraft fiber streaks
  for (let i = 0; i < 420; i++) {
    const x = rand() * c.width;
    ctx.strokeStyle = rand() > 0.5 ? 'rgba(92,62,34,0.16)' : 'rgba(240,218,186,0.18)';
    ctx.lineWidth = 1 + rand() * 3.5;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rand() - 0.5) * 18, c.height); ctx.stroke();
  }
  // Tiny raw wood-bark inclusions
  for (let i = 0; i < 950; i++) {
    ctx.fillStyle = rand() > 0.35 ? 'rgba(72,46,24,0.42)' : 'rgba(54,34,18,0.55)';
    ctx.fillRect(rand() * c.width, rand() * c.height, 1.2 + rand() * 2.8, 0.9 + rand() * 1.6);
  }
})();
</script>
```
- **Guardrails:** Distinguish raw **kraft ground** (`z-index: 0`, full opaque `#c7a77e` with dark ink over it) from the **top fiber pass** (`z-index: 40`, capped at `0.08–0.12` multiply). Never lay heavy white thin type on top of textured kraft without a solid ink badge or bumped weight (`≥ 600`). Keep bark inclusions tiny (`≤ 3 px`) so they read as recycled pulp, not dead pixels or dirt.

### `folded-poster-creases` — *Wheatpaste / Street Archive & Zine Poster*

- **Photoshop Recipe:** Create crisp vertical centerfold (`x: 50%`) and 1–2 horizontal folds (`y: 33%`, `66%`) with soft linear gradients flipping from `rgba(0,0,0,0.45)` (shadow lip) to `rgba(255,255,255,0.55)` (caught light ridge) across a `10–22 px` span. Paint slight worn crack line (`1–2 px`, `#ebe4d8`) along the peak crease using a rough spatter brush (`Opacity: 25%–38%`). Set composite layer to **Overlay** or **Soft Light** at `Opacity: 20%–32%` (subtle) — or split **Multiply** (`0.16`) + **Screen** (`0.14`) passes.
- **Deterministic Code:**
```css
/* Quarter-fold crease map (vertical 50% + horizontal 33% / 67%) */
.fx-folded-creases {
  position: absolute; inset: 0; pointer-events: none; z-index: 41;
  background:
    /* Vertical center fold */
    linear-gradient(90deg,
      transparent 49.0%,
      rgba(0, 0, 0, 0.14) 49.7%,
      rgba(255, 255, 255, 0.16) 50.05%,
      rgba(0, 0, 0, 0.06) 50.5%,
      transparent 51.6%),
    /* Horizontal upper third fold */
    linear-gradient(180deg,
      transparent 32.3%,
      rgba(0, 0, 0, 0.12) 33.1%,
      rgba(255, 255, 255, 0.15) 33.4%,
      rgba(0, 0, 0, 0.05) 34.0%,
      transparent 35.2%),
    /* Horizontal lower third fold */
    linear-gradient(180deg,
      transparent 65.6%,
      rgba(0, 0, 0, 0.12) 66.4%,
      rgba(255, 255, 255, 0.15) 66.7%,
      rgba(0, 0, 0, 0.05) 67.3%,
      transparent 68.4%);
  mix-blend-mode: overlay;
  opacity: 0.72; /* effective pixel delta stays ~0.08–0.12 */
}
```
- **Guardrails:** Keep effective shadow/highlight peak alpha inside each gradient `≤ 0.16` so creases never slice dark headlines into unreadable fragments. **Portrait safety:** verify the `50%` vertical or `33%` horizontal crease does not bisect a subject's eyes or mouth—shift fold percentages by `±4%` if needed. Avoid pairing folded creases with ultra-clean luxury minimalism unless deliberately referencing archival museum posters.

### `plastic-shrinkwrap-sheen` — *Collectible Sleeve / Y2K Vinyl, K-Pop & CD Drop*

- **Photoshop Recipe:** Start with a black background layer overlaid with diagonal white linear highlights (`Angle: 18°–36°`, sharp `1–3 px` creases mixed with broad `28–60 px` curved sheen folds). Run subtle `Filter > Distort > Wave` (`Generators: 3`, `Wavelength: 120–320`, `Amplitude: 4–12`) to bend reflections organically across corners. Set layer blend to **Screen** at `Opacity: 14%–26%` (lower `0.10–0.18` on pure black covers, `0.20–0.28` on vivid pop art).
- **Deterministic Code:**
```html
<svg class="fx-shrinkwrap" viewBox="0 0 1200 1600" preserveAspectRatio="none" aria-hidden="true"
  style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:42; mix-blend-mode:screen; opacity:0.22;">
  <defs>
    <linearGradient id="wrap-broad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff" stop-opacity="0.22" />
      <stop offset="18%" stop-color="#fff" stop-opacity="0" />
      <stop offset="42%" stop-color="#fff" stop-opacity="0.34" />
      <stop offset="47%" stop-color="#fff" stop-opacity="0" />
      <stop offset="76%" stop-color="#fff" stop-opacity="0.16" />
      <stop offset="100%" stop-color="#fff" stop-opacity="0" />
    </linearGradient>
    <filter id="wrap-ripple" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="1.2" />
    </filter>
  </defs>
  <rect width="1200" height="1600" fill="url(#wrap-broad)" />
  <g filter="url(#wrap-ripple)" fill="none" stroke="#ffffff" stroke-linecap="round">
    <!-- Corner tension wrinkles & vinyl/jewel-case specular ridges -->
    <path d="M-20,240 Q180,140 310,-20" stroke-width="5" opacity="0.52" />
    <path d="M-10,160 Q140,90 220,-10" stroke-width="2" opacity="0.72" />
    <path d="M1220,1360 Q1010,1460 880,1620" stroke-width="6" opacity="0.46" />
    <path d="M180,1620 Q560,1180 1230,680" stroke-width="28" opacity="0.14" />
    <path d="M0,1090 Q480,760 1210,190" stroke-width="2.5" opacity="0.55" />
    <path d="M920,-20 Q990,260 1220,420" stroke-width="3" opacity="0.44" />
  </g>
</svg>
```
- **Guardrails:** Restrict opacity to `0.10–0.24` (`0.14–0.18` over dark photography so blacks stay rich instead of foggy gray). Keep hard razor specular lines out of the center face and small credit block—anchor tension folds around diagonal corners. Avoid pairing shrinkwrap sheen with uncoated cotton/letterpress stock; pick one physical finish per poster.

### `wheatpaste-street-wear` — *Street Poster / Indie Gig, Skate & Punk*

- **Photoshop Recipe:** Combine 3 subtle passes over a matte poster base:
  1. **Paste ripples:** Vertical brushed undulations (`Motion Blur: 90°, 18 px` on low-freq clouds), **Overlay**, `Opacity: 12%–18%`.
  2. **Scuff & dry-brush abrasion:** Light concrete dust mask (`#f0ebe1`) confined strictly to perimeter edges, **Normal/Screen**, `Opacity: 18%–30%`.
  3. **Damp corner vignette:** Uneven darkened paste edges (`#231f1a`), **Multiply**, `Opacity: 14%–22%` masked radially to the outer `12%` border.
- **Deterministic Code:**
```html
<canvas id="fx-wheatpaste" width="1200" height="1600" aria-hidden="true"
  style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:41; mix-blend-mode:soft-light; opacity:0.34;"></canvas>
<script>
(() => {
  const c = document.getElementById('fx-wheatpaste'), ctx = c.getContext('2d');
  let s = 0x9c41f2; const rand = () => (s = (s + 0x6d2b79f5) | 0, Math.imul(s ^ (s >>> 15), 1 | s), ((s ^ (s >>> 7)) >>> 0) / 4294967296);
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, c.width, c.height);
  // Wet-paste horizontal/diagonal glue buckling bands
  for (let i = 0; i < 65; i++) {
    const x = rand() * c.width, y = rand() * c.height, w = 80 + rand() * 320, h = 6 + rand() * 24;
    const grd = ctx.createLinearGradient(x, y, x + w * 0.2, y + h);
    grd.addColorStop(0, 'rgba(0,0,0,0)');
    grd.addColorStop(0.45, 'rgba(0,0,0,0.28)');
    grd.addColorStop(0.62, 'rgba(255,255,255,0.34)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd; ctx.fillRect(x, y, w, h);
  }
  // Light perimeter scuffs & concrete paste dust
  for (let i = 0; i < 240; i++) {
    const edge = rand() < 0.5 ? rand() * 140 : c.width - rand() * 140;
    const y = rand() * c.height;
    ctx.fillStyle = rand() > 0.3 ? 'rgba(245,240,232,0.35)' : 'rgba(25,22,18,0.28)';
    ctx.fillRect(edge, y, 2 + rand() * 16, 1 + rand() * 3);
  }
})();
</script>
```
- **Guardrails:** Because `soft-light` with `#808080` is neutral, effective midtone shift stays gentle—never swap to `overlay` above `0.24` or headlines get chewed up. Keep abrasion scuffs within the outer `12%` margins so dates, venue addresses, and eyes remain undamaged. Avoid on crisp editorial or luxury fashion briefs unless specifically asked for street-glued grit.

### `film-grain-35mm` — *Subtle Cinema / Editorial Portrait & Fashion*

- **Photoshop Recipe:** New layer filled with `#808080` (50% gray), converted to Smart Object. Apply `Filter > Noise > Add Noise` (`Amount: 3.5%–5.5%`, `Gaussian`, `Monochromatic`), then `Filter > Blur > Gaussian Blur: 0.35–0.45 px` so harsh single-pixel digital noise softens into organic silver-halide grain clumps. Blend Mode: **Overlay** or **Soft Light** at `Opacity: 4%–8%` (dark grounds) or `6%–10%` (light grounds).
- **Deterministic Code:**
```html
<svg class="fx-grain-35mm" width="0" height="0" style="position:absolute">
  <defs>
    <filter id="grain-35mm" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.76" numOctaves="2" stitchTiles="stitch" seed="11" result="noise" />
      <feColorMatrix in="noise" type="saturate" values="0" result="mono" />
      <feComponentTransfer in="mono">
        <feFuncR type="linear" slope="1.25" intercept="-0.12" />
        <feFuncG type="linear" slope="1.25" intercept="-0.12" />
        <feFuncB type="linear" slope="1.25" intercept="-0.12" />
      </feComponentTransfer>
    </filter>
  </defs>
</svg>
<div aria-hidden="true" style="position:absolute; inset:0; pointer-events:none; z-index:45;
  filter:url(#grain-35mm); background:#808080; mix-blend-mode:overlay; opacity:0.07;"></div>
```
- **Guardrails:** Strictly cap opacity to **`0.04–0.08` on dark posters** and **`0.06–0.10` on light posters** (exceeding `0.10` triggers `audit-poster.mjs` overlay warnings and eats JPEG bitrate during export). Always desaturate noise (`saturate="0"`) to avoid digital chroma speckles on portraits. Avoid stacking `film-grain-35mm` together with heavy paper tooth (`uncoated-cotton-stock`) at high opacity—if combined, split total opacity budget between them.

### `film-grain-16mm-heavy` — *Indie Cinema / Club Night, Punk & Lo-Fi Flash*

- **Photoshop Recipe:** Fill layer `#808080` at half canvas resolution (scaled `200%` Bicubic for chunky emulsion clusters). Apply `Filter > Noise > Add Noise` (`Amount: 9%–13%`, `Gaussian`, `Monochromatic`), `Gaussian Blur: 0.65 px`, then **Levels** (`28 / 1.00 / 224`) for snappy mid-clump texture. Blend Mode: **Overlay** at `Opacity: 7%–9%` (dark club posters) or **Soft Light** at `Opacity: 10%–12%` (daylight). Add optional 3–6 ultra-faint vertical hair scratches (`1 px`, `#fff`, `Opacity: 6%`, `Screen`).
- **Deterministic Code:**
```html
<canvas id="fx-grain-16mm" width="600" height="800" aria-hidden="true"
  style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:45; mix-blend-mode:overlay; opacity:0.09; image-rendering:auto;"></canvas>
<script>
(() => {
  // Half-res canvas scaled smoothly by CSS produces authentic 2px chunky 16mm halide grain
  const c = document.getElementById('fx-grain-16mm'), ctx = c.getContext('2d');
  const img = ctx.createImageData(c.width, c.height), d = img.data;
  let s = 0x7a2b51;
  const rand = () => (s = (s + 0x6d2b79f5) | 0, Math.imul(s ^ (s >>> 15), 1 | s), ((s ^ (s >>> 7)) >>> 0) / 4294967296);
  for (let i = 0; i < d.length; i += 4) {
    // Triangular pseudo-Gaussian approximation centered at 128
    const n = Math.max(0, Math.min(255, 128 + (rand() + rand() + rand() - 1.5) * 96));
    d[i] = d[i + 1] = d[i + 2] = n; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
})();
</script>
```
- **Guardrails:** Because chunky `16mm` grain reads much louder visually than `35mm`, hard-cap overlay opacity at **`0.09` dark / `0.12` light**. Use `image-rendering: auto` (bilinear upsampling), never `pixelated`, so emulsion clumps feel optical rather than blocky. Mask down or stay under `0.06` when small thin captions (`< 16 px`) sit directly underneath.

### `crt-scanline-screenprint` — *Retro Tech / Cyber Terminal, Synth & Arcade*

- **Photoshop Recipe:** Create a `4 px` repeating vertical pattern: `2 px` transparent, `2 px` `#000000` (or `1 px` pure dark gap / `3 px` open for finer high-res scanlines). Optional subtle RGB subpixel phosphor tint pattern (`1 px R / 1 px G / 1 px B` at `6%` opacity). Set scanline layer to **Multiply** at `Opacity: 10%–18%` (dark grounds: `0.09`–`0.14` max; never crush highlights on white). Add a gentle **Inner Shadow** glass bezel vignette (`#000`, `Opacity: 28%`, `Size: 90 px`).
- **Deterministic Code:**
```css
/* Fine CRT horizontal scanlines + subtle vertical RGB aperture grille */
.fx-crt-scanlines {
  position: absolute; inset: 0; pointer-events: none; z-index: 44;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0) 0px,
      rgba(0, 0, 0, 0) 2px,
      rgba(0, 0, 0, 0.28) 2px,
      rgba(0, 0, 0, 0.28) 4px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(255, 0, 0, 0.04) 0px,
      rgba(0, 255, 0, 0.04) 1px,
      rgba(0, 120, 255, 0.04) 2px,
      transparent 3px
    );
  mix-blend-mode: multiply;
  opacity: 0.32; /* effective line darkening ≈ 0.09 */
}
```
- **Guardrails:** Keep effective line darkening `≤ 0.09–0.12` (`opacity: 0.32 × 0.28 ≈ 0.09`) so thumbnails never trigger moiré banding or gray out glowing phosphor text. Always test at `100%` and `20%` scale—if diagonal moiré appears, widen period from `4 px` to `6 px`. Never apply RGB aperture grilles over natural portrait photography unless intentionally styled as surveillance footage.
