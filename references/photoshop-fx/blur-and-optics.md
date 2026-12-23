# Blur & Optics — Blur Gallery & Optical Lens FX (10 Presets)

Deterministic HTML/CSS/SVG/Canvas translations of Adobe Photoshop Blur Gallery, Black Pro-Mist diffusion, radial dispersion, and anamorphic cinema lens flares.

> **Stack Rule:** These are optical/blur FX (not color grades—do **not** add `data-fx-role="color-grade"`). Combine **0–2 optical FX** per poster after the Color Grade layer, and always keep primary headline/body typography razor-sharp above blurred plates.

---

### `field-blur-3plane` — *Luxury Editorial / Architecture / 35mm Depth*

- **Photoshop Recipe:** Convert plate to Smart Object → **Filter > Blur Gallery > Field Blur** with 3 pins: Foreground bottom corner `14px`, Mid-plane focal hero `0px` (sharp lock), Far background top edge `7px`; Light Bokeh `12%`, Bokeh Color `10%`.
- **Deterministic Code:**
```html
<div class="fx-field-wrap" style="position:relative;overflow:hidden;">
  <img src="scene.jpg" style="display:block;width:100%;" alt="">
  <!-- Mid-far soft background blur plane -->
  <img src="scene.jpg" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(7px);mask-image:linear-gradient(to bottom,#000 0%,transparent 38%);-webkit-mask-image:linear-gradient(to bottom,#000 0%,transparent 38%);pointer-events:none;">
  <!-- Heavy foreground bokeh plane -->
  <img src="scene.jpg" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(14px);transform:scale(1.03);mask-image:linear-gradient(to top,#000 0%,transparent 34%);-webkit-mask-image:linear-gradient(to top,#000 0%,transparent 34%);pointer-events:none;">
</div>
```
- **Guardrails:** Keep the sharp mid-plane window generous (`≥ 32%` of frame height) and centered on the hero subject's eyes or product face. Always add `transform: scale(1.03)` on heavy blurred overlays to prevent pale edge-bleed halos. Never place blurred clones over crisp text layers.

---

### `iris-blur-vignette` — *Portrait Spotlight / Cinema Still / Product Focus*

- **Photoshop Recipe:** **Filter > Blur Gallery > Iris Blur** ellipse covering `52% × 58%` centered on focal subject; Blur `12px`, feathered transition ring `45%–88%`; add Curves/Exposure Vignette layer (`-0.45 EV`) masked inversely to match the iris falloff.
- **Deterministic Code:**
```css
.fx-iris-blur-layer {
  position: absolute;
  inset: 0;
  filter: blur(12px) brightness(0.88);
  transform: scale(1.03);
  -webkit-mask-image: radial-gradient(ellipse 46% 52% at 50% 46%, transparent 45%, #000 88%);
  mask-image: radial-gradient(ellipse 46% 52% at 50% 46%, transparent 45%, #000 88%);
  pointer-events: none;
}
.fx-iris-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse 56% 62% at 50% 46%, transparent 42%, rgba(8, 9, 12, 0.42) 100%);
  pointer-events: none;
}
```
- **Guardrails:** Adjust `at X% Y%` directly onto the subject's eyes or focal emblem—never assume dead center. Cap vignette edge alpha at `0.45` so corner metadata/logos stay readable. Keep the blur layer strictly underneath all typography.

---

### `tilt-shift-miniature` — *Food / Tabletop / Toy-Scale Cityscape*

- **Photoshop Recipe:** **Filter > Blur Gallery > Tilt-Shift** horizontal focal strip centered at subject height (`26%` solid sharp band, `16%` transition feather top & bottom), Blur `11px`; Vibrance Adjustment Layer (`+18`) / Saturation (`+12`) to sell the miniature diorama illusion.
- **Deterministic Code:**
```html
<div style="position:relative;overflow:hidden;">
  <img src="tabletop.jpg" style="display:block;width:100%;filter:saturate(1.14) contrast(1.05);" alt="">
  <img src="tabletop.jpg" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(11px) saturate(1.14);transform:scale(1.03);mask-image:linear-gradient(to bottom,#000 0%,#000 18%,transparent 37%,transparent 63%,#000 82%,#000 100%);-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 18%,transparent 37%,transparent 63%,#000 82%,#000 100%);pointer-events:none;">
</div>
```
- **Guardrails:** Works best on high-angle overhead food, cafe tables, or isometric street shots; avoid on flat eye-level portraits (cuts awkwardly across eyes/shoulders). Keep caption text either completely inside the sharp band or on a dedicated solid margin strip.

---

### `motion-blur-directional` — *Kinetic Gig / Streetwear / Shutter-Drag*

- **Photoshop Recipe:** Duplicate hero layer → **Filter > Blur > Motion Blur** (`Angle: 0°` horizontal or `90°` vertical, `Distance: 36px`); Layer Opacity `42%`, **Normal** or **Screen**; optionally mask the leading edge sharp so motion trails behind the crisp subject.
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <!-- Horizontal camera-pan trail -->
    <filter id="fx-motion-blur-x" x="-20%" y="-5%" width="140%" height="110%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="20 0"/>
    </filter>
    <!-- Vertical streak trail -->
    <filter id="fx-motion-blur-y" x="-5%" y="-20%" width="110%" height="140%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="0 24"/>
    </filter>
  </defs>
</svg>
```
  *Diagonal shutter-drag (Canvas 2D—SVG GaussianBlur is axis-aligned only):*
```js
function motionBlurAngled(ctx, img, angleDeg = -22, distance = 36, taps = 18) {
  const rad = (angleDeg * Math.PI) / 180;
  ctx.save();
  ctx.globalAlpha = 1 / taps;
  for (let i = 0; i < taps; i++) {
    const t = i / (taps - 1) - 0.5;
    ctx.drawImage(img, Math.cos(rad) * t * distance, Math.sin(rad) * t * distance);
  }
  ctx.restore();
}
```
- **Guardrails:** Always pair a blurred trailing clone (`opacity: 0.35–0.50`) *behind* one razor-sharp primary subject/headline. Never apply motion blur solely to readable body text, dates, prices, or eyes.

---

### `radial-spin-blur` — *Club Flyer / Vinyl / Kinetic Vortex*

- **Photoshop Recipe:** Duplicate background/hero → **Filter > Blur > Radial Blur** (`Method: Spin`, `Quality: Best`, `Amount: 18`); place centered over focal axis; mask the inner `30%` circle clean so the center focal point stays razor-sharp.
- **Deterministic Code:**
```js
// Canvas 2D multi-angle spin accumulation (Chromium cannot render true spin blur via SVG)
function radialSpinBlur(ctx, srcCanvas, cx, cy, angleSpanDeg = 16, steps = 20) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const span = (angleSpanDeg * Math.PI) / 180;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 1 / steps;
  for (let i = 0; i < steps; i++) {
    const a = (i / (steps - 1) - 0.5) * span;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.drawImage(srcCanvas, -cx, -cy);
    ctx.restore();
  }
  ctx.restore();
}
```
- **Guardrails:** Scale `srcCanvas` up by `1.06×` before spinning to hide blank rotated corners. Limit `angleSpanDeg` to `8–22°`—higher values smear photography into unreadable rings. Keep a sharp focal subject cutout or radial mask on top so the eye has an anchor.

---

### `radial-zoom-burst` — *Sports Ad / Concert Drop / Impact Poster*

- **Photoshop Recipe:** Duplicate background/plate → **Filter > Blur > Radial Blur** (`Method: Zoom`, `Quality: Best`, `Amount: 24`, center locked on hero); optional layer mask punch-out over face/product center at `35%` radius; subtle blend `opacity: 65%`.
- **Deterministic Code:**
```js
// Canvas 2D radial zoom accumulation anchored at (cx, cy)
function radialZoomBlur(ctx, srcCanvas, cx, cy, maxScale = 1.16, steps = 18) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 1 / steps;
  for (let i = 0; i < steps; i++) {
    const s = 1 + (i / (steps - 1)) * (maxScale - 1);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.drawImage(srcCanvas, -cx, -cy);
    ctx.restore();
  }
  ctx.restore();
}
```
- **Guardrails:** Keep `maxScale ≤ 1.20` to avoid tunnel-vision mud. Composite the sharp foreground cutout/headline above the zoom burst rather than blurring the subject's eyes or typography. If using pure HTML/CSS fallback without Canvas, stack 3–4 centered translucent scaled copies (`scale(1.03..1.12)`, `opacity: 0.14–0.06`, `pointer-events: none`).

---

### `pro-mist-quarter-bloom` — *Subtle Cinema / Gallery Monograph / Chrome Highlight*

- **Photoshop Recipe:** Duplicate layer → Levels clip shadows to `145` (highlights only) → **Gaussian Blur** `9px` → **Screen** at `32%` opacity (matches Tiffen 1/4 Black Pro-Mist without milky shadow lift).
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="fx-pro-mist-quarter-bloom" color-interpolation-filters="sRGB" x="-15%" y="-15%" width="130%" height="130%">
      <feComponentTransfer in="SourceGraphic" result="hi">
        <feFuncR type="table" tableValues="0 0 0 0.15 0.90"/>
        <feFuncG type="table" tableValues="0 0 0 0.15 0.90"/>
        <feFuncB type="table" tableValues="0 0 0 0.15 0.90"/>
      </feComponentTransfer>
      <feColorMatrix in="hi" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.34 0" result="hi-soft"/>
      <feGaussianBlur in="hi-soft" stdDeviation="8" result="bloom"/>
      <feBlend in="SourceGraphic" in2="bloom" mode="screen"/>
    </filter>
  </defs>
</svg>
```
- **Guardrails:** Safe on editorial photography and portraits with bright key lights (caps glow alpha at `0.34`). Do not apply to pure-white paper grounds (no visible benefit, softens dark ink edges) or body text.

---

### `pro-mist-half-dreamy` — *Y2K / K-Pop / Dream-Pop / Backlit Chrome*

- **Photoshop Recipe:** Duplicate layer → Levels clip shadows to `115` → **two** highlight blur passes: Tight pass `Gaussian Blur 10px` (**Screen** `38%`) + Wide halo `Gaussian Blur 26px` (**Screen** `28%`) (matches Tiffen 1/2 Black Pro-Mist).
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <filter id="fx-pro-mist-half-dreamy" color-interpolation-filters="sRGB" x="-25%" y="-25%" width="150%" height="150%">
      <feComponentTransfer in="SourceGraphic" result="hi">
        <feFuncR type="table" tableValues="0 0 0.08 0.45 1.00"/>
        <feFuncG type="table" tableValues="0 0 0.08 0.45 1.00"/>
        <feFuncB type="table" tableValues="0 0 0.08 0.45 1.00"/>
      </feComponentTransfer>
      <feGaussianBlur in="hi" stdDeviation="9" result="tight"/>
      <feColorMatrix in="tight" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.38 0" result="tight-a"/>
      <feGaussianBlur in="hi" stdDeviation="24" result="wide"/>
      <feColorMatrix in="wide" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.28 0" result="wide-a"/>
      <feBlend in="SourceGraphic" in2="tight-a" mode="screen" result="pass1"/>
      <feBlend in="pass1" in2="wide-a" mode="screen"/>
    </filter>
  </defs>
</svg>
```
- **Guardrails:** **Avoid directly on human faces/skin highlights** (turns eyes and foreheads hazy and low-contrast)—mask faces out or reserve strictly for 3D chrome lettering, glass, neon tubes, and backlit hair/rim lighting. Never place over body copy.

---

### `chromatic-aberration-edge` — *Vintage Glass / Flash Editorial / Club Poster*

- **Photoshop Recipe:** **Filter > Lens Correction > Custom** (`Fix Red/Cyan Fringe -22`, `Fix Blue/Yellow Fringe +18`), *or* duplicate RGB channels scaled `R: 100.6%` / `B: 99.4%` with radial center mask so the middle stays razor-sharp and corners show subtle prism fringe.
- **Deterministic Code:**
```js
// True r^2 radial corner dispersion (zero shift at center, crisp prism split at edges)
function chromaticAberrationEdge(ctx, width, height, strength = 6.0) {
  const src = ctx.getImageData(0, 0, width, height);
  const out = ctx.createImageData(width, height);
  const sd = src.data, od = out.data;
  const cx = width / 2, cy = height / 2, maxR = Math.hypot(cx, cy);

  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    for (let x = 0; x < width; x++) {
      const dx = x - cx;
      const dist = Math.hypot(dx, dy);
      const normR = dist / maxR;
      const shift = normR * normR * strength;
      const ux = dist > 0 ? dx / dist : 0;
      const uy = dist > 0 ? dy / dist : 0;

      const rx = Math.max(0, Math.min(width - 1, Math.round(x + ux * shift)));
      const ry = Math.max(0, Math.min(height - 1, Math.round(y + uy * shift)));
      const bx = Math.max(0, Math.min(width - 1, Math.round(x - ux * shift)));
      const by = Math.max(0, Math.min(height - 1, Math.round(y - uy * shift)));

      const i = (y * width + x) * 4;
      od[i]     = sd[(ry * width + rx) * 4];     // Red outward
      od[i + 1] = sd[i + 1];                      // Green anchored
      od[i + 2] = sd[(by * width + bx) * 4 + 2]; // Blue inward
      od[i + 3] = sd[i + 3];
    }
  }
  ctx.putImageData(out, 0, 0);
}
```
  *DOM-only note:* For small edge plates you can mask an SVG horizontal RGB-split clone (`feOffset dx="-4"` / `+4`) with `radial-gradient(ellipse 56% 62% at 50% 50%, transparent 58%, #000 100%)` so the center remains untouched.
- **Guardrails:** Cap `strength` at `3–7px` on `1200–1600px` artboards; heavy splits read like cheap glitch templates. Keep center portraits, glasses, and all body copy completely outside the fringe zone.

---

### `anamorphic-lens-streak` — *Widescreen Sci-Fi / Concert Headliner / Auto Ad*

- **Photoshop Recipe:** Duplicate layer → threshold highlights (`> 235`) → **Filter > Blur > Motion Blur** (`Angle: 0°`, `Distance: 160px`, twice) → Hue/Saturation Colorize (`H:196 S:75` cyan-blue, or `H:34 S:70` warm amber) → **Screen** at `55%` opacity; optional thin core line (`4px` height) at `65%`.
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <!-- Horizontal cyan anamorphic flare across bright highlights -->
    <filter id="fx-anamorphic-lens-streak" color-interpolation-filters="sRGB" x="-40%" y="-10%" width="180%" height="120%">
      <feComponentTransfer in="SourceGraphic" result="spec">
        <feFuncR type="table" tableValues="0 0 0 0 1"/>
        <feFuncG type="table" tableValues="0 0 0 0 1"/>
        <feFuncB type="table" tableValues="0 0 0 0 1"/>
      </feComponentTransfer>
      <feColorMatrix in="spec" type="matrix" values="
        0.18  0.18  0.18  0  0
        0.48  0.48  0.48  0  0
        0.90  0.90  0.90  0  0
        0     0     0     0.58 0" result="cyan"/>
      <feGaussianBlur in="cyan" stdDeviation="46 1.5" result="streak"/>
      <feBlend in="SourceGraphic" in2="streak" mode="screen"/>
    </filter>
  </defs>
</svg>
```
  *Targeted single-point CSS flare overlay:*
```css
.fx-anamorphic-flare {
  position: absolute;
  left: 50%; top: 38%;
  width: 92%; height: 14px;
  transform: translate(-50%, -50%);
  background: radial-gradient(ellipse 50% 45% at 50% 50%, rgba(235, 250, 255, 0.85) 0%, rgba(56, 189, 248, 0.48) 28%, transparent 72%);
  mix-blend-mode: screen;
  pointer-events: none;
}
```
- **Guardrails:** Reserve for **one** dramatic specular anchor (headlight, spotlight, stage rim, chrome bevel)—never spray multiple streaks across the poster. Keep alpha `≤ 0.60` and never run a bright cyan streak straight through readable white/light body copy or facial eyes.
