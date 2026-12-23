# Filter Gallery, Bitmap & Graphic Print FX (11 Presets)

> **Module scope:** Fine halftone screens, 1-bit bitmap dithering, xerox threshold grit, Risograph spot-ink overprints, darkroom solarization, screenprint posterization, technical blueprints, and terminal ASCII grids. All snippets are deterministic and headless-Chromium-safe.

---

### `micro-stipple-halftone` — *Editorial Print / Zine Portrait / Vintage Newsprint*

- **Photoshop Recipe:**
  1. Convert layer to **Grayscale** → **Image → Mode → Bitmap…** (`Output: 300 ppi`, `Method: Halftone Screen…`).
  2. Set **Frequency:** `55–85 lpi` (translates to fine **`2.5 px – 4.5 px`** dot pitch on a 1080 px poster), **Angle:** `45°`, **Shape:** `Round`.
  3. Convert back to **Grayscale → RGB**, layer above paper stock with **`Multiply`** (`80–95%` opacity) and tint ink (`#171614` warm charcoal, not pure `#000`).

- **Deterministic Code:** *(Fine `2.5px–4.5px` Canvas 2D rotated halftone — **never** chunky `10px+` dots)*
```js
function renderMicroStippleHalftone(ctx, src, {
  pitch = 3.2,           // STRICT fine pitch: 2.5px–4.5px ONLY (BANNED: 10px+ polka dots)
  angleDeg = 45,
  ink = '#171614',
  paper = '#f4efe6',
  gamma = 1.05
} = {}) {
  const safePitch = Math.max(2.5, Math.min(4.5, pitch));
  const w = ctx.canvas.width, h = ctx.canvas.height;

  const off = document.createElement('canvas'); off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);
  const px = octx.getImageData(0, 0, w, h).data;

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = ink;

  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const diag = Math.ceil(Math.hypot(w, h));

  ctx.beginPath();
  for (let v = -diag; v < diag; v += safePitch) {
    for (let u = -diag; u < diag; u += safePitch) {
      const x = w * 0.5 + u * cos - v * sin;
      const y = h * 0.5 + u * sin + v * cos;
      if (x < -safePitch || x >= w + safePitch || y < -safePitch || y >= h + safePitch) continue;

      const ix = Math.max(0, Math.min(w - 1, Math.round(x)));
      const iy = Math.max(0, Math.min(h - 1, Math.round(y)));
      const i = (iy * w + ix) * 4;
      const lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
      const dark = Math.pow(1 - lum, gamma);
      const r = Math.sqrt(dark) * (safePitch * 0.56);
      if (r < 0.25) continue;

      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
  }
  ctx.fill();
}
```

- **Guardrails:**
  - **Explicitly ban `10 px+` chunky polka dots** on posters, portraits, and editorial illustrations—always clamp `pitch` to `2.5 px – 4.5 px`.
  - If applying over a portrait face, soften dot contrast (`gamma: 0.90`) or layer subtly (`opacity: 0.25–0.48`, `multiply`) over a continuous-tone base so eyes never collapse into dot soup.
  - Keep crisp vector/HTML typography un-halftoned on a separate layer above the print pass.

---

### `cmyk-rosette-halftone` — *Offset Print / Retro Magazine / Pop Art*

- **Photoshop Recipe:**
  1. Convert copy of artwork to **CMYK** (`Image → Mode → CMYK Color`).
  2. Run **Filter → Pixelate → Color Halftone…** (`Max. Radius: 3–4 px`, **Channel 1 (C):** `15°`, **Channel 2 (M):** `75°`, **Channel 3 (Y):** `0°`, **Channel 4 (K):** `45°`) to avoid moiré and form authentic offset rosettes.
  3. Set layer to `Multiply` (`88–96%` opacity) over warm cream uncoated stock (`#f6f2e8`).

- **Deterministic Code:** *(True 4-angle CMYK rosette simulation via Canvas 2D)*
```js
function renderCmykRosette(ctx, src, { pitch = 3.8, paper = '#f6f2e8', inkAlpha = 0.88 } = {}) {
  const safePitch = Math.max(2.8, Math.min(5.0, pitch));
  const w = ctx.canvas.width, h = ctx.canvas.height;

  const off = document.createElement('canvas'); off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);
  const px = octx.getImageData(0, 0, w, h).data;

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  const plates = [
    { name: 'C', angle: 15, color: `rgba(0,174,239,${inkAlpha})` },
    { name: 'M', angle: 75, color: `rgba(236,0,140,${inkAlpha})` },
    { name: 'Y', angle: 0,  color: `rgba(255,242,0,${inkAlpha})` },
    { name: 'K', angle: 45, color: `rgba(24,23,21,${inkAlpha})` }
  ];

  const diag = Math.ceil(Math.hypot(w, h));
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';

  for (const plate of plates) {
    const rad = (plate.angle * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    ctx.fillStyle = plate.color;
    ctx.beginPath();

    for (let v = -diag; v < diag; v += safePitch) {
      for (let u = -diag; u < diag; u += safePitch) {
        const x = w * 0.5 + u * cos - v * sin;
        const y = h * 0.5 + u * sin + v * cos;
        if (x < -safePitch || x >= w + safePitch || y < -safePitch || y >= h + safePitch) continue;

        const ix = Math.max(0, Math.min(w - 1, Math.round(x)));
        const iy = Math.max(0, Math.min(h - 1, Math.round(y)));
        const i = (iy * w + ix) * 4;
        const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
        const k = 1 - Math.max(r, g, b);
        const val =
          plate.name === 'K' ? k :
          plate.name === 'C' ? (k < 1 ? (1 - r - k) / (1 - k) : 0) :
          plate.name === 'M' ? (k < 1 ? (1 - g - k) / (1 - k) : 0) :
                               (k < 1 ? (1 - b - k) / (1 - k) : 0);

        const dotR = Math.sqrt(Math.max(0, val)) * (safePitch * 0.54);
        if (dotR < 0.25) continue;
        ctx.moveTo(x + dotR, y);
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }
  ctx.restore();
}
```

- **Guardrails:**
  - Keep `pitch` between `3.0 px` and `4.5 px`; larger pitches look like cheap cartoon filters instead of offset lithography.
  - Blend rosettes softly over delicate skin tones (or apply `opacity: 0.35–0.55` on top of the continuous-tone photo) so rosy/yellow dots don't stipple faces harshly.
  - Render fine serif/sans copy (`< 24 px`) cleanly on a solid `K` overprint layer without rosette separation so letters never fringe.

---

### `bitmap-dither-atkinson` — *Early Mac Editorial / Archival Tech / Indie Zine*

- **Photoshop Recipe:**
  1. Adjust contrast gently (**Curves** slight S-curve, lift shadows slightly so midtones retain crisp stipple).
  2. For authentic Atkinson dithering, apply an external 1-bit Atkinson plugin or export grayscale through an Atkinson dithering LUT; closest native fallback: **Image → Mode → Bitmap…** (`Method: Diffusion Dither`, `Output: 72–144 ppi`, nearest-neighbor upscale `2×–3×`).
  3. Recolor 1-bit output via **Gradient Map** (e.g., `#101012` ink to `#eae6dd` paper).

- **Deterministic Code:** *(Exact 1984 Bill Atkinson 6/8 error-diffusion kernel on Canvas 2D)*
```js
function renderAtkinsonDither(ctx, src, { scale = 2, ink = [16, 16, 18], paper = [234, 230, 221], threshold = 128 } = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const dw = Math.max(1, Math.floor(w / scale));
  const dh = Math.max(1, Math.floor(h / scale));

  const sm = document.createElement('canvas'); sm.width = dw; sm.height = dh;
  const sctx = sm.getContext('2d');
  sctx.drawImage(src, 0, 0, dw, dh);
  const img = sctx.getImageData(0, 0, dw, dh);
  const d = img.data;

  const gray = new Float32Array(dw * dh);
  for (let i = 0; i < dw * dh; i++) {
    gray[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
  }

  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const idx = y * dw + x;
      const oldP = gray[idx];
      const newP = oldP >= threshold ? 255 : 0;
      const err = (oldP - newP) / 8; // 6/8 diffused -> signature bright crispness
      gray[idx] = newP;

      if (x + 1 < dw)              gray[idx + 1]      += err;
      if (x + 2 < dw)              gray[idx + 2]      += err;
      if (x - 1 >= 0 && y + 1 < dh) gray[idx + dw - 1] += err;
      if (y + 1 < dh)              gray[idx + dw]     += err;
      if (x + 1 < dw && y + 1 < dh) gray[idx + dw + 1] += err;
      if (y + 2 < dh)              gray[idx + dw * 2] += err;

      const c = newP === 255 ? paper : ink;
      const p = idx * 4;
      d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
    }
  }
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sm, 0, 0, w, h);
}
```

- **Guardrails:**
  - Keep `scale` at `1–3 px`; anything `≥ 5 px` loses facial readability fast.
  - Because Atkinson drops 25% of error, midtone shadows can crush slightly—lift shadow exposure `+10%` on portraits before dithering to keep eyes clear.
  - Keep typography crisp vector HTML outside the nearest-neighbor scaled canvas.

---

### `bitmap-dither-bayer` — *Retro Game / Swiss Brutalist / Digital Print*

- **Photoshop Recipe:**
  1. Prepare **Indexed Color** palette (`2–4` custom swatches, no transparency).
  2. Set **Dither:** `Pattern` (ordered crosshatch screen equivalent to Bayer matrix), `Output: 72–144 ppi`.
  3. Scale back up using **Nearest Neighbor** (`200%–300%`) so matrix diamonds stay razor-sharp.

- **Deterministic Code:** *(Exact 4×4 Bayer ordered threshold matrix via Canvas 2D)*
```js
function renderBayerDither(ctx, src, { scale = 2, ink = [18, 22, 20], paper = [238, 236, 228], spread = 1.0 } = {}) {
  const bayer4 = [
     0,  8,  2, 10,
    12,  4, 14,  6,
     3, 11,  1,  9,
    15,  7, 13,  5
  ];
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const dw = Math.max(1, Math.floor(w / scale));
  const dh = Math.max(1, Math.floor(h / scale));

  const sm = document.createElement('canvas'); sm.width = dw; sm.height = dh;
  const sctx = sm.getContext('2d');
  sctx.drawImage(src, 0, 0, dw, dh);
  const img = sctx.getImageData(0, 0, dw, dh);
  const d = img.data;

  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const i = (y * dw + x) * 4;
      const lum = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      const threshold = ((bayer4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * spread + 0.5;
      const c = lum >= threshold ? paper : ink;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
  }
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sm, 0, 0, w, h);
}
```

- **Guardrails:**
  - Keep `spread` at `0.85–1.05` and `scale ≤ 3 px`; coarser grids look like low-res thumbnails rather than crisp ordered dithering.
  - Pair with an un-dithered soft contrast mask on portrait faces if eyes cross a dark matrix seam.
  - Never dither body text or tiny metadata labels.

---

### `xerox-punk-threshold` — *Punk Zine / DIY Gig Flyer / Streetwear Drop*

- **Photoshop Recipe:**
  1. Convert subject to Smart Object → **Filter → Noise → Add Noise…** (`Amount: 8–14%`, `Gaussian`, `Monochromatic`) to mimic dirty glass toner grain.
  2. Add **Adjustment Layer → Threshold** (`Level: 112–138`) for stark black/white knockout.
  3. Soften razor edges with **Filter → Blur → Gaussian Blur…** (`0.6 px`) then re-sharpen via **Levels** (`Input: 105 / 1.0 / 155`) for bleeding photocopier ink edges.
  4. Composite onto warm newsprint/colored flyer stock using **`Multiply`** (`92%` opacity).

- **Deterministic Code:** *(Inline SVG `<filter>` with toner noise pre-bias + threshold crunch — zero `<feImage>`)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="fx-xerox-threshold" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0" result="gray"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" seed="11" result="toner"/>
    <feColorMatrix in="toner" type="matrix"
      values="0.38 0 0 0 0.31  0 0.38 0 0 0.31  0 0 0.38 0 0.31  0 0 0 1 0" result="tonerSoft"/>
    <feBlend in="gray" in2="tonerSoft" mode="overlay" result="gritty"/>
    <feGaussianBlur in="gritty" stdDeviation="0.45" result="soft"/>
    <feComponentTransfer in="soft">
      <feFuncR type="discrete" tableValues="0.06 0.06 0.94 0.94"/>
      <feFuncG type="discrete" tableValues="0.06 0.06 0.92 0.92"/>
      <feFuncB type="discrete" tableValues="0.07 0.07 0.89 0.89"/>
    </feComponentTransfer>
  </filter>
</svg>
<style>
.fx-xerox-threshold {
  filter: url(#fx-xerox-threshold);
  mix-blend-mode: multiply;
}
</style>
```

- **Guardrails:**
  - Use warm off-black (`#101012`) and off-white paper (`#f0ebe3`), never sterile `#000`/`#fff`.
  - Keep `toner` blend restrained so faces stay instantly recognizable; test threshold cutoff on every subject (side-lit faces vanish cleanly at ~128, flat-lit faces need ~145).
  - Keep event date, lineup, and address cleanly set in solid high-contrast type boxes or un-xeroxed knockout strips.

---

### `riso-overprint-2c` — *Risograph Indie Market / Two-Tone Zine / Cultural Event*

- **Photoshop Recipe:**
  1. Split artwork into 2 spot-ink plates using **Channels** or **Threshold/Levels** masks: e.g., Plate A (`Fluorescent Pink #ff48b0`) + Plate B (`Medium Blue #0078bf`).
  2. Set both plates to **`Multiply`** (`84–92%` opacity) over `#f7f3ea` uncoated stock so overlaps naturally yield deep violet-purple.
  3. Nudge Plate B by **`+2 px` X, `-1.5 px` Y** for authentic drum misregistration.
  4. Apply subtle **Grain** (`2–4%`) via layer mask on ink fills to mimic soy-ink rice-paper absorption.

- **Deterministic Code:** *(Pure CSS/HTML 2-drum overprint registration with `multiply` + subtle offset)*
```css
.fx-riso-stage {
  position: relative;
  background: #f7f3ea;
  isolation: isolate;
}
.fx-riso-plate-a,
.fx-riso-plate-b {
  position: absolute;
  inset: 0;
  mix-blend-mode: multiply;
  opacity: 0.88;
}
.fx-riso-plate-a {
  /* Fluorescent Pink drum */
  filter: grayscale(1) contrast(1.18) brightness(1.04)
          sepia(1) hue-rotate(288deg) saturate(4.2);
}
.fx-riso-plate-b {
  /* Medium Blue drum with authentic registration shift */
  transform: translate(2.5px, -1.5px);
  filter: grayscale(1) contrast(1.22) brightness(0.98)
          sepia(1) hue-rotate(178deg) saturate(3.6);
}
```
*(For photographic plates with clean separation, replace the CSS tint filters with Canvas 2D shadow/highlight split into two ink canvases composited via `globalCompositeOperation = 'multiply'`.)*

- **Guardrails:**
  - Cap misregistration offset at **`1.5–3 px`**; larger offsets trigger eye strain and ruin facial alignment.
  - Keep plate opacities at `0.82–0.92` so ink never fills into flat digital neon.
  - Set small body copy (`< 18 px`) in **one ink plate only** (usually the darker drum) so misregistration never doubles fine strokes.

---

### `riso-overprint-3c` — *Art Book Fair / Exhibition Poster / Indie Packaging*

- **Photoshop Recipe:**
  1. Separate artwork into 3 spot plates: **Yellow (`#ffb511`)**, **Fluorescent Pink (`#ff48b0`)**, and **Teal (`#00838a`)**.
  2. Set all 3 plates to **`Multiply`** (`80–88%` opacity) over warm cotton stock (`#f7f3ea`).
  3. Apply per-drum misregistration: Y `(0, 0)`, Pink `(+2 px, -1.5 px)`, Teal `(-1.8 px, +2 px)`.
  4. Clip fine `3 px` stipple grain masks onto flat fill shapes so overlaps produce organic greens, oranges, and deep indigo.

- **Deterministic Code:** *(3-drum CMY-adjacent Risograph separation via Canvas 2D)*
```js
function renderRiso3c(ctx, src, {
  paper = '#f7f3ea',
  inks = [
    { rgb: [255, 181, 17],  dx:  0.0, dy:  0.0, alpha: 0.85, ch: 'y' }, // Sunflower
    { rgb: [255,  72, 176], dx:  2.0, dy: -1.5, alpha: 0.82, ch: 'm' }, // Fluoro Pink
    { rgb: [  0, 131, 138], dx: -1.8, dy:  2.0, alpha: 0.86, ch: 'c' }  // Teal
  ]
} = {}) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const off = document.createElement('canvas'); off.width = w; off.height = h;
  const octx = off.getContext('2d');
  octx.drawImage(src, 0, 0, w, h);
  const px = octx.getImageData(0, 0, w, h).data;

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  for (const ink of inks) {
    const plate = document.createElement('canvas'); plate.width = w; plate.height = h;
    const pctx = plate.getContext('2d');
    const out = pctx.createImageData(w, h);
    const d = out.data;

    for (let i = 0; i < px.length; i += 4) {
      const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
      const amt = ink.ch === 'c' ? 1 - r : ink.ch === 'm' ? 1 - g : 1 - b;
      d[i] = ink.rgb[0];
      d[i + 1] = ink.rgb[1];
      d[i + 2] = ink.rgb[2];
      d[i + 3] = Math.round(Math.pow(Math.max(0, amt), 1.08) * 255 * ink.alpha);
    }
    pctx.putImageData(out, 0, 0);
    ctx.drawImage(plate, ink.dx, ink.dy);
  }
  ctx.restore();
}
```

- **Guardrails:**
  - Never exceed `3` overlapping ink drums at `100%` density—cap per-plate `alpha` at `0.80–0.88` to avoid muddy black shadows.
  - Keep registration jitter `≤ 2.5 px` across portrait subjects.
  - Print crisp informational copy strictly on the darkest single plate (`Teal`) with zero offset.

---

### `solarize-darkroom` — *Experimental Photography / Techno Vinyl / Fine Art*

- **Photoshop Recipe:**
  1. Add **Adjustment Layer → Curves** (`RGB`) shaped as a Sabattier tent/inverted-V (`0,0 → 64,128 → 128,255 → 192,128 → 255,0`).
  2. Optional **Filter → Stylize → Solarize** on a duplicate layer blended with `Screen` or `Luminosity` (`45–70%`) to avoid losing base structure.
  3. Finish with subtle **Levels** anchor to pull background blacks back down (`Input Black: 12`).

- **Deterministic Code:** *(Inline SVG `<filter>` exact Sabattier V-curve — 100% Chromium-safe)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="fx-solarize-darkroom" color-interpolation-filters="sRGB">
    <feComponentTransfer>
      <feFuncR type="table" tableValues="0 0.42 0.85 1 0.82 0.38 0.04"/>
      <feFuncG type="table" tableValues="0 0.42 0.85 1 0.82 0.38 0.04"/>
      <feFuncB type="table" tableValues="0 0.42 0.85 1 0.82 0.38 0.04"/>
    </feComponentTransfer>
  </filter>
</svg>
<style>
.fx-solarize-darkroom { filter: url(#fx-solarize-darkroom); }
</style>
```

- **Guardrails:**
  - Full solarization flattens micro-contrast—blend at `55–85%` opacity (or add a gentle `grayscale(1)` pass first for classic Man Ray monochrome silver gelatin).
  - Inspect faces carefully: skin highlights invert dark around midtone cheekbones, so avoid harsh specular flash hot-spots.
  - Keep typography un-solarized on top so contrast stays crisp (`≥ 7:1` recommended over tonal reversals).

---

### `posterize-screenprint` — *Gig Poster / Constructivist / Bold Silkscreen*

- **Photoshop Recipe:**
  1. Smooth noise before posterizing: **Filter → Blur → Gaussian Blur…** (`1.0–1.8 px`) or **Surface Blur** (`Radius: 6`, `Threshold: 12`).
  2. Add **Adjustment Layer → Posterize** (`Levels: 4–5`).
  3. Optional **Gradient Map** to snap quantized luminance bands to flat silkscreen inks (e.g., `#16161a`, `#c9312b`, `#e8a838`, `#f2ebd9`).

- **Deterministic Code:** *(Inline SVG `<filter>` pre-smoothed 4-band screenprint quantization)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="fx-posterize-screenprint" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feGaussianBlur stdDeviation="1.1" result="clean"/>
    <feComponentTransfer in="clean">
      <feFuncR type="discrete" tableValues="0.08 0.36 0.68 0.94"/>
      <feFuncG type="discrete" tableValues="0.08 0.36 0.68 0.94"/>
      <feFuncB type="discrete" tableValues="0.10 0.36 0.68 0.92"/>
    </feComponentTransfer>
  </filter>
</svg>
<style>
.fx-posterize-screenprint { filter: url(#fx-posterize-screenprint); }
</style>
```

- **Guardrails:**
  - Always include the `feGaussianBlur` pre-pass (`0.8–1.4 px`)—raw discrete posterization creates ugly digital pixel confetti.
  - Use `4–6` levels on portraits (`2–3` destroys nose/eye contours unless carefully threshold-masked).
  - Keep headline/body text clean vector shapes above the screenprint filter; never quantize anti-aliased small fonts.

---

### `blueprint-find-edges` — *Architecture / Engineering Spec / Technical Schematic*

- **Photoshop Recipe:**
  1. Duplicate plate → **Filter → Stylize → Find Edges**, then **Image → Adjustments → Desaturate** + **Invert (`Ctrl/Cmd+I`)** so contours become bright white on black.
  2. Tightly crush background noise via **Levels** (`Black: 42`, `Gamma: 0.85`, `White: 185`).
  3. Set layer to **`Screen`** (`75–95%` opacity) over Prussian blueprint paper (`#0c2d5c` with subtle `20 px`/`100 px` drafting grid).

- **Deterministic Code:** *(Inline SVG `<filter>` Laplacian edge detector + CSS drafting blueprint ground)*
```html
<svg width="0" height="0" style="position:absolute">
  <filter id="fx-find-edges" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0" result="gray"/>
    <feConvolveMatrix order="3" preserveAlpha="true" divisor="1" bias="0"
      kernelMatrix="-1 -1 -1  -1 8 -1  -1 -1 -1" result="edges"/>
    <feColorMatrix in="edges" type="matrix"
      values="0.85 0 0 0 0.08  0.96 0 0 0 0.14  1.00 0 0 0 0.24  0 0 0 1 0"/>
  </filter>
</svg>
<style>
.fx-blueprint-ground {
  background-color: #0c2d5c;
  background-image:
    linear-gradient(rgba(195,228,255,0.14) 1px, transparent 1px),
    linear-gradient(90deg, rgba(195,228,255,0.14) 1px, transparent 1px),
    linear-gradient(rgba(195,228,255,0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(195,228,255,0.06) 1px, transparent 1px);
  background-size: 100px 100px, 100px 100px, 20px 20px, 20px 20px;
}
.fx-blueprint-edges {
  filter: url(#fx-find-edges);
  mix-blend-mode: screen;
  opacity: 0.9;
}
</style>
```

- **Guardrails:**
  - Keep grid line alpha subtle (`0.06` minor, `0.14` major) so structural edges remain the hero.
  - Pair with a gentle `10–18%` continuous-tone underlay inside portrait masks if edge lines alone erase facial volume.
  - Set technical callouts and body copy in crisp `#e8f4ff` monospace or geometric sans—never apply `feConvolveMatrix` directly to text.

---

### `ascii-terminal-grid` — *Hackathon / Terminal / Cyber Editorial*

- **Photoshop Recipe:**
  1. Downscale source art to a fixed character cell grid (e.g., `Width: 96–140 chars`), apply slight **Unsharp Mask** (`85%`, `1.2 px`).
  2. Convert luminance blocks manually/scripted to monospaced density glyphs (`' .:-=+*#%@'`) rendered in crisp phosphor green (`#3cff8f`) or warm ivory (`#e9ece4`) over deep CRT charcoal (`#07110b`).
  3. Blend gently with `1 px` scanlines (`Multiply`, `14%` opacity) and subtle `Outer Glow` (`Color: #3cff8f`, `Opacity: 18%`, `Size: 6 px`).

- **Deterministic Code:** *(Real HTML5 Canvas 2D luminance-to-ASCII renderer)*
```html
<canvas id="ascii-canvas" width="1080" height="1350"></canvas>
<script>
function renderAsciiGrid(ctx, src, opts = {}) {
  const {
    cols = 96,                       // horizontal character columns (72–140 sweet spot)
    ramp = ' .:-=+*#%@',             // dark → bright ASCII luminance ramp
    fg = '#3cff8f',                  // phosphor green, amber '#ffb000', or bone '#eceae2'
    bg = '#07110b',
    colorize = false,                // true = sample cell RGB tint instead of monochrome fg
    gamma = 1.0,
    fontFamily = '"JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace'
  } = opts;

  const w = ctx.canvas.width, h = ctx.canvas.height;
  const cellW = w / cols;
  const charAspect = 1.72;           // typical monospace glyph height / width ratio
  const cellH = cellW * charAspect;
  const rows = Math.max(1, Math.floor(h / cellH));

  // Sample average luminance/RGB per cell at grid resolution
  const sm = document.createElement('canvas');
  sm.width = cols; sm.height = rows;
  const sctx = sm.getContext('2d');
  sctx.drawImage(src, 0, 0, cols, rows);
  const data = sctx.getImageData(0, 0, cols, rows).data;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.font = `600 ${Math.round(cellH * 0.92)}px ${fontFamily}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  const last = ramp.length - 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      const R = data[i], G = data[i + 1], B = data[i + 2];
      const lum = Math.pow((0.2126 * R + 0.7152 * G + 0.0722 * B) / 255, gamma);
      const ch = ramp[Math.max(0, Math.min(last, Math.round(lum * last)))];
      if (ch === ' ') continue;

      ctx.fillStyle = colorize ? `rgb(${R},${G},${B})` : fg;
      ctx.fillText(ch, c * cellW, r * cellH);
    }
  }
}
</script>
```

- **Guardrails:**
  - Keep `cols` at `72–140` on a `1080 px` poster—below `56` columns faces become abstract blocks; above `170` individual glyphs turn into grey mush at thumbnail size.
  - Keep phosphor outer glow `≤ 0.22` opacity so dense `@#%` clusters stay legible and never bloom shut.
  - Always place real event headlines, dates, and body copy in a crisp solid-backed panel or clean HTML overlay—never encode essential text *inside* the ASCII luminance image.
