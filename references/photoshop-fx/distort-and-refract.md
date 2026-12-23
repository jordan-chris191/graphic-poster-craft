# Distort, Liquify & Glass FX (9 Presets)

> **Module scope:** Physical glass refraction, optical warping, slit-scan stretches, analog/CRT distortion, and luminance-driven surface displacement. All recipes are headless-Chromium-safe.

> [!WARNING]
> **Chromium `<feImage>` Pitfall:** Never embed `data:image/...` URIs inside SVG `<feImage>` inside a CSS `filter: url(#id)` reference—headless Chromium frequently blanks or drops the entire filtered layer due to deferred/restricted data-URI decoding. Use inline procedural `<feTurbulence>` + `<feDisplacementMap>` for organic distortion, or Canvas 2D pixel math for periodic glass, barrel curves, and displacement maps.

---

### `fluted-glass-vertical` — *Editorial Fashion / Architectural / Modern Luxury*

- **Photoshop Recipe:**
  1. Build a repeatable vertical gradient tile (`Width: 28–44 px`, `Height: 1 px`, grayscale `0 → 255` ease-in-out per rib) and save as `.psd` displacement map.
  2. Convert target plate to Smart Object → **Filter → Distort → Displace…** (`Horizontal Scale: 18–32`, `Vertical Scale: 0`, **Stretch to Fit**, **Repeat Edge Pixels**).
  3. Overlay a matching vertical highlight/shadow stripe layer (`Linear Light` or `Soft Light`, `18–28%` opacity) with `Gaussian Blur: 1.2 px` for physical glass ridge speculars.
  4. Optional **Filter → Blur → Gaussian Blur…** (`0.6–1.4 px`) on the refracted plate only to mimic thick borosilicate ribbing.

- **Deterministic Code:** *(Canvas 2D cylindrical refraction — avoids broken Chromium `<feImage>` data URIs)*
```html
<canvas id="fluted-canvas" width="1080" height="1350"></canvas>
<script>
// Renders vertical cylindrical fluted glass refraction over any loaded image/canvas.
function renderFlutedGlass(ctx, src, opts = {}) {
  const {
    ribWidth = 34,       // px per glass flute (24–48px editorial sweet spot)
    strength = 22,       // horizontal refraction amplitude in px
    caShift = 1.6,       // subtle chromatic fringe across flute curve (0–3px)
    highlightAlpha = 0.20,
    region = null        // optional { x, y, w, h } to keep faces/copy unrefracted
  } = opts;

  const w = ctx.canvas.width, h = ctx.canvas.height;
  const off = document.createElement('canvas');
  off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);

  const srcData = octx.getImageData(0, 0, w, h).data;
  const outImg = ctx.createImageData(w, h);
  const dst = outImg.data;
  dst.set(srcData);

  const rx = region ? Math.max(0, Math.floor(region.x)) : 0;
  const ry = region ? Math.max(0, Math.floor(region.y)) : 0;
  const rw = region ? Math.min(w - rx, Math.floor(region.w)) : w;
  const rh = region ? Math.min(h - ry, Math.floor(region.h)) : h;

  const clampX = (x) => (x < 0 ? 0 : x >= w ? w - 1 : x);

  for (let x = rx; x < rx + rw; x++) {
    // Normalized position across flute [-1, +1]
    const u = (((x - rx) % ribWidth) / ribWidth) * 2 - 1;
    // Cylindrical normal deflection (stronger near flute seams, flat at crown)
    const deflect = Math.sin(u * Math.PI * 0.5) * (1 - u * u * 0.35) * strength;
    const baseSrcX = x + deflect;

    const xR = clampX(Math.round(baseSrcX + u * caShift));
    const xG = clampX(Math.round(baseSrcX));
    const xB = clampX(Math.round(baseSrcX - u * caShift));

    // Specular ridge catchlight + seam shadow
    const specular = Math.pow(Math.max(0, 1 - Math.abs(u + 0.32) * 3.2), 2.4) * highlightAlpha * 255;
    const seamDark = Math.pow(Math.abs(u), 6.0) * 0.22;

    for (let y = ry; y < ry + rh; y++) {
      const row = y * w * 4;
      const di = row + x * 4;
      dst[di]     = Math.min(255, srcData[row + xR * 4]     * (1 - seamDark) + specular);
      dst[di + 1] = Math.min(255, srcData[row + xG * 4 + 1] * (1 - seamDark) + specular);
      dst[di + 2] = Math.min(255, srcData[row + xB * 4 + 2] * (1 - seamDark) + specular);
      dst[di + 3] = 255;
    }
  }
  ctx.putImageData(outImg, 0, 0);
}
</script>
```

- **Guardrails:**
  - Cap `highlightAlpha` at `0.15–0.28` and `caShift` at `≤ 2.5 px` so ribs feel architectural, not rainbow-plastic.
  - Pass `region` (or mask with CSS `clip-path`) to leave portrait eyes, mouths, and primary faces untouched, or drop `strength` below `10 px` over subjects.
  - Keep all headline/body typography on a crisp layer **above** the fluted plate; never refract small text (`< 48 px`).

---

### `ribbed-glass-prism` — *Beauty / Fragrance / Avant-Garde Poster*

- **Photoshop Recipe:**
  1. Generate a diagonal (`45°`) or horizontal fine-rib displacement map (`Period: 12–20 px`).
  2. Duplicate plate into 3 RGB-isolated layers (`Advanced Blending → Channels: R / G / B`).
  3. Apply **Filter → Distort → Displace…** per channel with stepped scales: Red `16`, Green `11`, Blue `6` (`Repeat Edge Pixels`).
  4. Group channels (`Normal`, `100%`), add `1 px` specular seam highlight via **Filter → Stylize → Emboss…** (`Angle: 135°`, `Height: 2 px`, `Amount: 110%`, `Overlay`, `22%` opacity).

- **Deterministic Code:** *(Canvas 2D diagonal prism rib refraction with true RGB dispersion)*
```js
function renderRibbedPrism(ctx, src, { period = 18, angleDeg = 0, strength = 10, prismSpread = 4.5, sheen = 0.16 } = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const off = document.createElement('canvas');
  off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);

  const srcData = octx.getImageData(0, 0, w, h).data;
  const out = ctx.createImageData(w, h);
  const dst = out.data;

  const rad = (angleDeg * Math.PI) / 180;
  const nx = Math.cos(rad), ny = Math.sin(rad); // rib axis normal
  const clamp = (v, max) => (v < 0 ? 0 : v >= max ? max - 1 : v);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const phase = ((x * nx + y * ny) / period) * Math.PI * 2;
      const slope = Math.cos(phase);
      const ridge = Math.pow(Math.max(0, Math.sin(phase)), 8) * sheen * 255;

      const sR = slope * (strength + prismSpread);
      const sG = slope * strength;
      const sB = slope * (strength - prismSpread);

      const iR = (clamp(Math.round(y + sR * ny), h) * w + clamp(Math.round(x + sR * nx), w)) * 4;
      const iG = (clamp(Math.round(y + sG * ny), h) * w + clamp(Math.round(x + sG * nx), w)) * 4;
      const iB = (clamp(Math.round(y + sB * ny), h) * w + clamp(Math.round(x + sB * nx), w)) * 4;

      const di = (y * w + x) * 4;
      dst[di]     = Math.min(255, srcData[iR] + ridge);
      dst[di + 1] = Math.min(255, srcData[iG + 1] + ridge);
      dst[di + 2] = Math.min(255, srcData[iB + 2] + ridge);
      dst[di + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}
```

- **Guardrails:**
  - Cap `prismSpread` at `≤ 6 px` and `sheen` at `≤ 0.22` to keep dispersion refined instead of chromatic soup.
  - Confine to foreground glass panels, borders, or background plates—protect facial features with a soft alpha mask or separate unrefracted portrait cutout.
  - Never place body copy or credits underneath prism ribbing; render text above on a clean layer.

---

### `frosted-acrylic-diffusion` — *UI Poster / Swiss Modern / Glassmorphism Editorial*

- **Photoshop Recipe:**
  1. Mask acrylic panel shape over base artwork → copy merged region into a Smart Object.
  2. **Filter → Blur → Gaussian Blur…** (`Radius: 16–32 px`).
  3. **Image → Adjustments → Hue/Saturation** (`Saturation: +12 to +22`) to prevent milky gray wash.
  4. **Filter → Noise → Add Noise…** (`Amount: 2.5–4%`, **Gaussian**, **Monochromatic**) for etched acrylic tooth.
  5. Add `1 px` inner bevel stroke (`White`, `28–42%` opacity, `Normal` or `Screen`) + soft translucent fill (`White`, `6–14%` opacity).

- **Deterministic Code:** *(CSS `backdrop-filter` panel + Chromium-safe SVG micro-grain overlay)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="acrylic-grain" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed="14" result="noise"/>
    <feColorMatrix in="noise" type="saturate" values="0"/>
  </filter>
</svg>

<style>
.fx-frosted-acrylic {
  position: relative;
  background: linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.04));
  backdrop-filter: blur(22px) saturate(1.22);
  -webkit-backdrop-filter: blur(22px) saturate(1.22);
  border: 1px solid rgba(255,255,255,0.28);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.38), 0 18px 44px rgba(0,0,0,0.22);
  overflow: hidden;
}
.fx-frosted-acrylic::after {
  content: "";
  position: absolute;
  inset: 0;
  filter: url(#acrylic-grain);
  opacity: 0.05;
  pointer-events: none;
  mix-blend-mode: overlay;
}
</style>
```

- **Guardrails:**
  - Keep etched grain overlay opacity at `0.03–0.07` and white panel fill at `≤ 0.16` so midtones don't wash out.
  - Do not park frosted sheets directly across a subject's eyes or key focal silhouette unless deliberately masking a secondary plate.
  - Verify foreground text contrast inside the acrylic card against the *blurred* average luminance (target `≥ 4.5:1` for body copy; darken tint to `rgba(10,12,16,0.38)` on bright backgrounds).

---

### `heat-haze-ripple` — *Summer Festival / Desert / Sci-Fi Thermal*

- **Photoshop Recipe:**
  1. Create a `Clouds` noise layer, stretch vertically (`220%` height) for rising convection plumes, and apply **Gaussian Blur: 4 px**.
  2. Apply **Filter → Distort → Wave…** (`Generators: 3`, `Wavelength: 32–95`, `Amplitude: 4–12`, `Type: Sine`) **or** **Displace…** (`Horizontal: 8–18`, `Vertical: 4–10`).
  3. Add subtle **Motion Blur** (`Angle: 90°`, `Distance: 3–6 px`, `Soft Light`, `20%`) on a duplicate layer for thermal shimmer.

- **Deterministic Code:** *(Inline procedural SVG `<filter>` — zero `<feImage>` data URIs, 100% Chromium-safe)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="fx-heat-haze" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.011 0.052" numOctaves="3" seed="27" result="waves"/>
    <feGaussianBlur in="waves" stdDeviation="1.4" result="smoothWaves"/>
    <feDisplacementMap in="SourceGraphic" in2="smoothWaves" scale="16"
                       xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</svg>
<style>
.fx-heat-haze { filter: url(#fx-heat-haze); }
</style>
```

- **Guardrails:**
  - Keep `scale` between `8` and `22`; above `28` subjects melt into illegible blobs.
  - Mask haze to horizons, asphalt, or upper/background atmospheres using CSS `mask-image: linear-gradient(to top, transparent 35%, #000 75%)` so foreground portraits and eyes stay tack-sharp.
  - Never apply heat haze to body copy, dates, or venue addresses; if used on display type, restrict to a single oversized hero word with `scale ≤ 12`.

---

### `liquid-chrome-warp` — *Y2K / Club Flyer / Hyper-Pop Sculpture*

- **Photoshop Recipe:**
  1. Convert artwork or bold shape layer to Smart Object → **Filter → Liquify…** (`Forward Warp`, `Size: 180–320`, `Pressure: 45–60`, `Density: 50`) pushing curved molten sweeps along diagonal contours.
  2. **Filter → Distort → Ripple…** (`Amount: 85–140%`, `Size: Large`) for liquid tension.
  3. Run **Filter → Stylize → Chrome** (`Detail: 5`, `Smoothness: 8`) on a duplicate layer, set to `Hard Light` or `Exclusion` (`35–55%` opacity), then tune metallic curve with **Curves** (`M-shaped` solarized tone curve).

- **Deterministic Code:** *(Inline SVG `<filter>` with organic displacement + specular liquid sheen)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="fx-liquid-chrome-warp" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
    <feTurbulence type="turbulence" baseFrequency="0.012 0.018" numOctaves="2" seed="9" result="flow"/>
    <feGaussianBlur in="flow" stdDeviation="2.5" result="smoothFlow"/>
    <feDisplacementMap in="SourceGraphic" in2="smoothFlow" scale="38"
                       xChannelSelector="R" yChannelSelector="G" result="warped"/>
    <feSpecularLighting in="smoothFlow" surfaceScale="5" specularConstant="1.15"
                        specularExponent="28" lighting-color="#f4f8ff" result="spec">
      <feDistantLight azimuth="225" elevation="52"/>
    </feSpecularLighting>
    <feComposite in="spec" in2="warped" operator="in" result="clippedSpec"/>
    <feBlend in="warped" in2="clippedSpec" mode="screen"/>
  </filter>
</svg>
<style>
.fx-liquid-chrome-warp { filter: url(#fx-liquid-chrome-warp); }
</style>
```

- **Guardrails:**
  - Keep `specularConstant` at `0.8–1.25` and `scale` at `20–48` to avoid clipping pure white hotspots across the whole canvas.
  - Apply strictly to abstract backdrops, liquid frames, or sculptural hero glyphs—never warp human faces unless explicitly brief-requested as surreal body horror.
  - Keep supporting typography flat, unwarped, and high-contrast outside the displaced chrome silhouette.

---

### `pixel-stretch-slit-scan` — *Kinetic Poster / Music Cover / Contemporary Art*

- **Photoshop Recipe:**
  1. Use **Single Row** or **Single Column Marquee Tool** (`1 px` wide) across a high-color subject edge.
  2. Copy (`Ctrl/Cmd+J`) and **Free Transform (`Ctrl/Cmd+T`)** to stretch horizontally or vertically across the frame.
  3. Optionally blend with **Linear Light** or **Normal** at `85–100%`, feathering only the anchor seam with a soft Layer Mask (`0–30 px`).
  4. For curved slit-scan sweeps, run **Filter → Distort → Wave…** on the stretched band (`Type: Sine`, `Scale: H 100% / V 12%`).

- **Deterministic Code:** *(Canvas 2D slit-scan strip stretch + optional wave sweep)*
```js
function renderPixelStretch(ctx, src, {
  axis = 'horizontal', // 'horizontal' stretches a 1px column; 'vertical' stretches a 1px row
  samplePos = 0.52,    // normalized 0..1 cut position
  startRatio = 0.52,   // where stretch band begins
  endRatio = 1.0,      // where stretch band ends
  waveAmp = 0,         // subtle sinusoidal slit-scan bend in px
  waveFreq = 3.0
} = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.drawImage(src, 0, 0, w, h);

  if (axis === 'horizontal') {
    const sx = Math.max(0, Math.min(w - 1, Math.floor(w * samplePos)));
    const x0 = Math.floor(w * startRatio);
    const span = Math.max(1, Math.floor(w * endRatio) - x0);
    if (waveAmp === 0) {
      ctx.drawImage(src, sx, 0, 1, h, x0, 0, span, h);
    } else {
      for (let y = 0; y < h; y++) {
        const shift = Math.round(Math.sin((y / h) * Math.PI * 2 * waveFreq) * waveAmp);
        const sy = Math.max(0, Math.min(h - 1, y + shift));
        ctx.drawImage(src, sx, sy, 1, 1, x0, y, span, 1);
      }
    }
  } else {
    const sy = Math.max(0, Math.min(h - 1, Math.floor(h * samplePos)));
    const y0 = Math.floor(h * startRatio);
    const span = Math.max(1, Math.floor(h * endRatio) - y0);
    for (let x = 0; x < w; x++) {
      const shift = waveAmp ? Math.round(Math.sin((x / w) * Math.PI * 2 * waveFreq) * waveAmp) : 0;
      const sx = Math.max(0, Math.min(w - 1, x + shift));
      ctx.drawImage(src, sx, sy, 1, 1, x, y0, 1, span);
    }
  }
}
```

- **Guardrails:**
  - Anchor the cut line **behind** or at the **trailing edge** of the subject (garment hem, shoulder, hair tip)—never slice straight across eyes or nose bridge unless deliberately abstract.
  - Keep `waveAmp ≤ 24 px` so stretched color ribbons read as deliberate graphic rhythm rather than export corruption.
  - Ensure text laid over stretched high-saturation streaks sits in a calm tonal band or uses a subtle scrim (`rgba(0,0,0,0.35)` / `blend-mode`) to preserve readability.

---

### `vhs-tracking-glitch` — *Found Footage / Underground Gig / Analog Horror*

- **Photoshop Recipe:**
  1. Duplicate plate → apply **Channels** offset: shift Red `+5 px` left, Blue `-4 px` right (`Normal`).
  2. Cut 5–12 thin horizontal strips (`Height: 4–28 px`) with **Rectangular Marquee** and nudge randomly `±12–55 px` horizontally.
  3. On a bottom `10%` band, add **Filter → Noise → Add Noise…** (`25%`, `Monochromatic`) + **Motion Blur** (`0°`, `32 px`) for tracking snow.
  4. Apply `2 px` horizontal scanline pattern (`Overlay` or `Multiply`, `14–22%` opacity).

- **Deterministic Code:** *(Seeded Canvas 2D tracking tear, RGB bleed & tracking snow — deterministic every run)*
```js
function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function renderVhsGlitch(ctx, src, { seed = 42, bands = 9, maxShift = 42, rgbShift = 5, snowHeight = 0.08 } = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const rng = mulberry32(seed);

  const off = document.createElement('canvas');
  off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);

  // Subtle RGB chromatic channel offset
  const srcImg = octx.getImageData(0, 0, w, h).data;
  const baseOut = ctx.createImageData(w, h);
  const bd = baseOut.data;
  for (let y = 0; y < h; y++) {
    const row = y * w * 4;
    for (let x = 0; x < w; x++) {
      const xR = Math.min(w - 1, x + rgbShift);
      const xB = Math.max(0, x - rgbShift);
      const di = row + x * 4;
      bd[di]     = srcImg[row + xR * 4];
      bd[di + 1] = srcImg[row + x * 4 + 1];
      bd[di + 2] = srcImg[row + xB * 4 + 2];
      bd[di + 3] = 255;
    }
  }
  ctx.putImageData(baseOut, 0, 0);

  // Horizontal tracking tear slices
  for (let i = 0; i < bands; i++) {
    const by = Math.floor(rng() * h);
    const bh = Math.floor(4 + rng() * 26);
    const dx = Math.round((rng() * 2 - 1) * maxShift);
    ctx.drawImage(off, 0, by, w, bh, dx, by, w, bh);
  }

  // Bottom tracking snow bar
  const sh = Math.floor(h * snowHeight);
  const sy = h - sh;
  const snow = ctx.getImageData(0, sy, w, sh);
  const sd = snow.data;
  for (let i = 0; i < sd.length; i += 4) {
    if (rng() > 0.72) {
      const v = Math.floor(190 + rng() * 65);
      sd[i] = sd[i + 1] = sd[i + 2] = v;
    }
  }
  ctx.putImageData(snow, 0, sy);

  // Fine scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
}
```

- **Guardrails:**
  - Always pass a fixed `seed` so headless screenshots match deterministically.
  - Cap `rgbShift ≤ 7 px`, scanline alpha `≤ 0.18`, and `snowHeight ≤ 0.10` to avoid burying composition in static.
  - Avoid slicing across critical portrait eyes or primary event metadata (date/time/venue); render clean typography above the glitch pass or restrict tear slices away from the text grid.

---

### `crt-barrel-curvature` — *Retro Tech / Hackathon / Cyber Terminal*

- **Photoshop Recipe:**
  1. Convert artwork to Smart Object → **Filter → Lens Correction… → Custom** (`Geometric Distortion: -18 to -32` for convex barrel bulge, `Chromatic Aberration R/C: +18`, `Vignette: -35`, `Midpoint: +35`).
  2. Overlay a `3 px` RGB aperture-grille pattern (`Overlay` or `Soft Light`, `10–18%` opacity).
  3. Add inner tube bezel shadow via **Layer Style → Inner Shadow** (`Blend: Multiply`, `Color: #000`, `Opacity: 55%`, `Distance: 0`, `Size: 90 px`).

- **Deterministic Code:** *(Canvas 2D radial barrel warp + aperture grille + curved bezel vignette)*
```js
function renderCrtBarrel(ctx, src, { k1 = 0.16, k2 = 0.04, zoom = 0.90, grilleAlpha = 0.12, vignette = 0.48 } = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const off = document.createElement('canvas');
  off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);

  const srcData = octx.getImageData(0, 0, w, h).data;
  const out = ctx.createImageData(w, h);
  const dst = out.data;

  const cx = w * 0.5, cy = h * 0.5;
  for (let y = 0; y < h; y++) {
    const ny = (y - cy) / cy;
    for (let x = 0; x < w; x++) {
      const nx = (x - cx) / cx;
      const r2 = nx * nx + ny * ny;
      const scale = zoom * (1 + k1 * r2 + k2 * r2 * r2);
      const sx = cx + nx * scale * cx;
      const sy = cy + ny * scale * cy;
      const di = (y * w + x) * 4;

      if (sx < 0 || sx >= w - 1 || sy < 0 || sy >= h - 1) {
        dst[di] = dst[di + 1] = dst[di + 2] = 6;
        dst[di + 3] = 255;
        continue;
      }

      const si = (Math.floor(sy) * w + Math.floor(sx)) * 4;
      const sub = x % 3;
      const rGain = sub === 0 ? 1 + grilleAlpha : 1 - grilleAlpha * 0.5;
      const gGain = sub === 1 ? 1 + grilleAlpha : 1 - grilleAlpha * 0.5;
      const bGain = sub === 2 ? 1 + grilleAlpha : 1 - grilleAlpha * 0.5;
      const vig = Math.max(0.18, 1 - Math.pow(r2 * 0.58, 2.2) * vignette);

      dst[di]     = Math.min(255, srcData[si]     * rGain * vig);
      dst[di + 1] = Math.min(255, srcData[si + 1] * gGain * vig);
      dst[di + 2] = Math.min(255, srcData[si + 2] * bGain * vig);
      dst[di + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
}
```

- **Guardrails:**
  - Keep `k1 ≤ 0.22` and `grilleAlpha ≤ 0.16` so curved borders stay authentic without illegibly pinching outer corners.
  - Keep key info and portraits inside the center `82%` safe zone so corner vignette (`≤ 0.55`) and curvature never clip faces or small footer credits.
  - Always inspect warped monospace/body text at 100% scale; if glyphs become soft, reduce `k1` to `0.08–0.12`.

---

### `surface-displacement-wrap` — *Apparel Mockup / Wheatpaste Poster / Folded Paper Type*

- **Photoshop Recipe:**
  1. Prepare grayscale surface texture (fabric folds, crumpled paper, linen weave): **Desaturate**, **Gaussian Blur: 1.5–2.5 px** (removes jagged micro-noise), save as `surface-map.psd`.
  2. Convert artwork/type to Smart Object → **Filter → Distort → Displace…** (`Horizontal: 10–22`, `Vertical: 10–22`, **Stretch to Fit**, **Repeat Edge Pixels**), load `surface-map.psd`.
  3. Set displaced artwork layer to `Multiply` (light substrate) or `Linear Light / Hard Light` (dark/saturated fabric) and clip a Curves copy of the surface texture (`Overlay`, `25–40%`) above it so fold shadows wrap *across* ink.

- **Deterministic Code:** *(Canvas 2D luminance-map displacement + multiply shadow wrap — replaces `<feImage>` data URIs)*
```js
function renderSurfaceWrap(ctx, artworkSrc, heightMapSrc, { scaleX = 16, scaleY = 16, shadowAlpha = 0.34, blendMode = 'multiply' } = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;

  const artC = document.createElement('canvas'); artC.width = w; artC.height = h;
  artC.getContext('2d').drawImage(artworkSrc, 0, 0, w, h);
  const art = artC.getContext('2d').getImageData(0, 0, w, h).data;

  const mapC = document.createElement('canvas'); mapC.width = w; mapC.height = h;
  mapC.getContext('2d').drawImage(heightMapSrc, 0, 0, w, h);
  const map = mapC.getContext('2d').getImageData(0, 0, w, h).data;

  const out = ctx.createImageData(w, h);
  const dst = out.data;

  const clamp = (v, max) => (v < 0 ? 0 : v >= max ? max - 1 : v);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const mi = (y * w + x) * 4;
      // Photoshop-compatible centered luminance displacement (-0.5 .. +0.5)
      const lum = (0.2126 * map[mi] + 0.7152 * map[mi + 1] + 0.0722 * map[mi + 2]) / 255 - 0.5;
      const sx = clamp(Math.round(x + lum * scaleX * 2), w);
      const sy = clamp(Math.round(y + lum * scaleY * 2), h);
      const si = (sy * w + sx) * 4;

      dst[mi]     = art[si];
      dst[mi + 1] = art[si + 1];
      dst[mi + 2] = art[si + 2];
      dst[mi + 3] = art[si + 3];
    }
  }

  // Draw base substrate, wrapped artwork, then fold shading pass
  ctx.drawImage(heightMapSrc, 0, 0, w, h);
  const warped = document.createElement('canvas'); warped.width = w; warped.height = h;
  warped.getContext('2d').putImageData(out, 0, 0);

  ctx.save();
  ctx.globalCompositeOperation = blendMode;
  ctx.drawImage(warped, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = shadowAlpha;
  ctx.drawImage(heightMapSrc, 0, 0, w, h);
  ctx.restore();
}
```

- **Guardrails:**
  - Blur high-frequency heightmaps (`1.5–2.5 px`) before passing to `renderSurfaceWrap` so ink edges bend gracefully along folds instead of shattering like static.
  - Cap `scaleX/scaleY` at `≤ 14 px` over portraits and `≤ 10 px` over small body copy so words remain effortlessly readable.
  - Cap `shadowAlpha` at `0.25–0.42` so dark fold creases don't turn white or colored ink muddy.
