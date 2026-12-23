# Color & Film Grades — Camera Raw & Adjustment Layers (14 Presets)

Deterministic HTML/CSS/SVG translations of classic analog film stocks and editorial/graphic Adjustment Layer grades.

> **Audit & Stack Rule:** Attach `data-fx-role="color-grade"` to **at most one** active grading `<filter>` per image/plate (or mark a CSS grade layer with `data-fx-role="color-grade"`). Every SVG `<filter>` using `<feColorMatrix>` or `<feComponentTransfer>` sets `color-interpolation-filters="sRGB"` so curves and matrix math match Photoshop sRGB output in Chromium.

---

## Usage Pattern

```html
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs><!-- paste 1 preset <filter> here --></defs>
</svg>
<img src="hero.jpg" style="filter: url(#fx-portra-400-warm);" alt="">
```

---

## Analog Film Stocks (6)

### `portra-400-warm` — *Warm Editorial / Portrait / Culinary*

- **Photoshop Recipe:** Camera Raw (`Temp +8`, `Tint +3`, `Contrast -10`, `Highlights -22`, `Shadows +28`, `Blacks +12`, `Vibrance +10`, `Saturation -4`); Curves RGB slight matte toe `(0,14)` → `(64,62)` → `(192,196)` → `(255,248)`; Color Balance Midtones `+6 Red / +2 Yellow`, Highlights `+4 Yellow / -3 Blue`; Color Lookup soft opacity `85%`.
- **Deterministic Code:**
```html
<filter id="fx-portra-400-warm" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    1.04  0.02  0.00  0  0.014
    0.01  1.01  0.00  0  0.008
    0.00  0.01  0.92  0  0.004
    0     0     0     1  0" result="warm"/>
  <feComponentTransfer in="warm">
    <feFuncR type="table" tableValues="0.055 0.255 0.518 0.775 0.975"/>
    <feFuncG type="table" tableValues="0.050 0.245 0.506 0.762 0.962"/>
    <feFuncB type="table" tableValues="0.048 0.232 0.485 0.735 0.935"/>
  </feComponentTransfer>
</filter>
```
  *CSS light fallback:* `.fx-portra-400-warm { filter: sepia(0.10) saturate(1.04) contrast(0.95) brightness(1.03); }` *(add `data-fx-role="color-grade"` on the graded element)*.
- **Guardrails:** Skin-tone safe (primary reference stock for portraits). Cap paired film grain at `0.06` opacity. Never stack with additional `sepia()` CSS filters or warm overlays above `0.08` opacity, or whites turn muddy beige. Apply strictly to plates, never body copy.

---

### `cinestill-800t-halation` — *Nocturnal Neon / Indie Gig / Street Cinema*

- **Photoshop Recipe:** Camera Raw tungsten balance (`Temp -18`, `Tint +4`, `Contrast +16`, `Highlights -12`, `Shadows +14`, `Clarity +8`); Color Grading Shadows `H:195 S:24`, Highlights `H:34 S:14`; Duplicate plate → isolate highlights with Threshold/Curves → tint `#FF3A1A` → Gaussian Blur `12px` → **Screen** at `45%` for red-orange halation around specular lights.
- **Deterministic Code:**
```html
<filter id="fx-cinestill-800t-halation" data-fx-role="color-grade" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
  <!-- Cool tungsten base grade -->
  <feColorMatrix in="SourceGraphic" type="matrix" values="
    1.03 -0.02  0.00  0 -0.008
   -0.01  1.02  0.03  0  0.008
    0.02  0.05  1.12  0  0.024
    0     0     0     1  0" result="base"/>
  <!-- Extract bright specular highlights for remjet-free red halation -->
  <feComponentTransfer in="SourceGraphic" result="hi">
    <feFuncR type="table" tableValues="0 0 0 0.25 1"/>
    <feFuncG type="table" tableValues="0 0 0 0.12 0.70"/>
    <feFuncB type="table" tableValues="0 0 0 0.00 0.20"/>
  </feComponentTransfer>
  <feColorMatrix in="hi" type="matrix" values="
    1.00  0.00  0.00  0  0
    0.26  0.00  0.00  0  0
    0.06  0.00  0.00  0  0
    0     0     0     0.55 0" result="hal-tint"/>
  <feGaussianBlur in="hal-tint" stdDeviation="10" result="hal-blur"/>
  <feBlend in="base" in2="hal-blur" mode="screen"/>
</filter>
```
- **Guardrails:** Keep halation alpha `≤ 0.55` so bright signage and chrome keep crisp edges. On close-up portraits, reduce halation `stdDeviation` to `5` and alpha to `0.28` so forehead/nose speculars do not glow red. Never apply directly to white UI copy.

---

### `kodak-gold-nostalgia` — *Sunlit Retro / Cafe / Travel Postcard*

- **Photoshop Recipe:** Camera Raw (`Temp +16`, `Tint +2`, `Exposure +0.15`, `Contrast +6`, `Highlights -18`, `Shadows +20`, `Vibrance +16`); Curves Blue pull highlights `(255,232)` & lift darks `(0,12)`, Red lift midtones `(128,138)`; Color Balance Shadows `+3 Green / +2 Yellow`, Highlights `+10 Red / +12 Yellow`.
- **Deterministic Code:**
```html
<filter id="fx-kodak-gold-nostalgia" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    1.09  0.05 -0.02  0  0.018
    0.02  1.04  0.00  0  0.010
   -0.02 -0.03  0.84  0  0.012
    0     0     0     1  0" result="gold"/>
  <feComponentTransfer in="gold">
    <feFuncR type="table" tableValues="0.045 0.270 0.555 0.805 0.980"/>
    <feFuncG type="table" tableValues="0.042 0.252 0.522 0.770 0.945"/>
    <feFuncB type="table" tableValues="0.048 0.220 0.455 0.690 0.880"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Flattering for warm food, street sunlight, and vintage lifestyle shots. Avoid on cool-toned luxury tech or clinical white layouts. Cap `temp`/amber cast if applying over skin with strong existing yellow lighting to prevent orange clipping.

---

### `fuji-velvia-vivid` — *Hyper-Chroma Slide / Y2K / Landscape Pop*

- **Photoshop Recipe:** Camera Raw (`Contrast +28`, `Highlights -10`, `Shadows -16`, `Vibrance +26`, `Saturation +18`); Hue/Saturation Greens `+18 Sat / +4 Hue`, Blues `+22 Sat / -5 Hue`, Reds `+14 Sat`; Curves steep S-curve `(64,46)` → `(192,208)`.
- **Deterministic Code:**
```html
<filter id="fx-fuji-velvia-vivid" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values="1.42" result="sat"/>
  <feColorMatrix in="sat" type="matrix" values="
    1.06 -0.02 -0.02  0 -0.010
   -0.02  1.08 -0.02  0 -0.010
   -0.01  0.02  1.08  0 -0.008
    0     0     0     1  0" result="velvia"/>
  <feComponentTransfer in="velvia">
    <feFuncR type="table" tableValues="0.010 0.190 0.515 0.820 1.000"/>
    <feFuncG type="table" tableValues="0.010 0.185 0.512 0.825 1.000"/>
    <feFuncB type="table" tableValues="0.015 0.195 0.520 0.830 1.000"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** **Not portrait-safe at full strength**—oversaturates skin redness/magenta; reduce matrix saturation to `1.18` on human subjects. Triggers CMYK out-of-gamut warnings on vivid blues/greens in `audit-poster.mjs`—specify spot inks for offset print. Keep dark/light text contrast checked against punchier shadows.

---

### `ilford-hp5-monochrome` — *Silver-Gelatin B&W / Documentary / Monograph*

- **Photoshop Recipe:** Black & White Adjustment (`Reds 42`, `Yellows 68`, `Greens 46`, `Cyans 28`, `Blues 18`, `Magentas 34`); Curves gentle silver-gelatin toe `(0,10)` → `(64,56)` → `(192,202)` → `(255,246)`; optional Split Tone neutral warm selenium `+3`.
- **Deterministic Code:**
```html
<filter id="fx-ilford-hp5-monochrome" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.34  0.52  0.14  0  0.008
    0.34  0.52  0.14  0  0.006
    0.34  0.52  0.14  0  0.003
    0     0     0     1  0" result="bw"/>
  <feComponentTransfer in="bw">
    <feFuncR type="table" tableValues="0.038 0.220 0.515 0.790 0.965"/>
    <feFuncG type="table" tableValues="0.036 0.218 0.512 0.786 0.960"/>
    <feFuncB type="table" tableValues="0.035 0.214 0.506 0.778 0.950"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Safe across all skin tones (red/yellow weights keep faces luminous instead of muddy). Reserve pure `#FFFFFF` or razor-accent spot ink (`#D64526`) for foreground typography so headlines pop effortlessly off the monochrome tonal bed.

---

### `kodak-tri-x-gritty` — *High-Contrast Punk / Zine / Street Reportage*

- **Photoshop Recipe:** Black & White Adjustment (`Reds 58`, `Yellows 52`, `Greens 34`, `Blues 8`, `Magentas 40` for dark dramatic skies); Levels Black Point `26`, White Point `234`, Gamma `0.94`; Curves hard S-curve `(64,34)` → `(192,222)`.
- **Deterministic Code:**
```html
<filter id="fx-kodak-tri-x-gritty" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.44  0.46  0.10  0 -0.025
    0.44  0.46  0.10  0 -0.025
    0.44  0.46  0.10  0 -0.025
    0     0     0     1  0" result="bw-hard"/>
  <feComponentTransfer in="bw-hard">
    <feFuncR type="table" tableValues="0.000 0.130 0.495 0.870 1.000"/>
    <feFuncG type="table" tableValues="0.000 0.130 0.495 0.870 1.000"/>
    <feFuncB type="table" tableValues="0.000 0.130 0.495 0.870 1.000"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Deep shadow crush loses fine hair/dark-fabric detail—never stack with heavy dark vignettes. Pair with `aged-newsprint-warm` or `film-grain-16mm-heavy` at `≤ 0.09` opacity. Place body copy inside solid label bands or high-key paper margins, never directly over crushed textured photography.

---

## Editorial & Graphic Grades (8)

### `duotone-gradient-map` — *Bold Graphic / Indie Album / Poster Series*

- **Photoshop Recipe:** Gradient Map Adjustment Layer (`0%` deep indigo `#10183A` → `100%` warm cream `#F7E8D0` or electric coral `#FF5A36`); **Normal** at `100%` (or `85%` over original plate to keep faint skin warmth). Optional Levels before map (`14 / 1.0 / 242`) to anchor blacks and whites.
- **Deterministic Code:**
```html
<!-- Example pair: Deep Indigo (#10183A) shadows → Warm Cream (#F7E8D0) highlights -->
<filter id="fx-duotone-gradient-map" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.299 0.587 0.114 0 0
    0.299 0.587 0.114 0 0
    0.299 0.587 0.114 0 0
    0     0     0     1 0" result="luma"/>
  <feComponentTransfer in="luma">
    <feFuncR type="table" tableValues="0.063 0.969"/>
    <feFuncG type="table" tableValues="0.094 0.910"/>
    <feFuncB type="table" tableValues="0.227 0.816"/>
  </feComponentTransfer>
</filter>
```
  *Swap recipe:* Convert hex endpoints to `0..1` (`hex / 255`) for `tableValues="shadow highlight"`.
- **Guardrails:** Maintain at least `0.55` relative luminance delta between shadow and highlight stops so portraits remain instantly recognizable. Keep typography in the highlight stop, shadow stop, or one razor signal accent—never a random fourth hue.

---

### `tritone-spot-ink` — *Risograph / Museum Print / Cultural Festival*

- **Photoshop Recipe:** Gradient Map Adjustment Layer with 3 stops (`0%` Forest Obsidian `#0B221D`, `50%` Signal Vermilion `#D64526`, `100%` Warm Alabaster `#F5EAD8`); **Normal** at `100%`. Subtle Levels input tighten (`10 / 0.98 / 246`) for punchy midtone separation.
- **Deterministic Code:**
```html
<filter id="fx-tritone-spot-ink" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.299 0.587 0.114 0 0
    0.299 0.587 0.114 0 0
    0.299 0.587 0.114 0 0
    0     0     0     1 0" result="luma"/>
  <feComponentTransfer in="luma">
    <feFuncR type="table" tableValues="0.043 0.839 0.961"/>
    <feFuncG type="table" tableValues="0.133 0.271 0.918"/>
    <feFuncB type="table" tableValues="0.114 0.149 0.847"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Ensure the midtone stop does not invert luminance relative to shadow/highlight (`L(shadow) < L(mid) < L(highlight)`), or faces turn solarized/uncanny. Always verify body copy placed on midtone regions meets `≥ 4.5:1` contrast (use light alabaster or deep obsidian ink).

---

### `split-tone-teal-amber` — *Cinematic Blockbuster / Flash Editorial / Night Auto*

- **Photoshop Recipe:** Camera Raw Color Grading (`Shadows H:192 S:28`, `Highlights H:38 S:24`, `Blending 55`, `Balance +5`); Curves slight S-curve with dark teal shadow toe `(0,8)` and warm cream highlight ceiling `(255,248)`; Hue/Saturation Blues `-8 Hue` (shift toward cyan), Oranges `+6 Sat`.
- **Deterministic Code:**
```html
<filter id="fx-split-tone-teal-amber" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    1.04  0.00 -0.02  0 -0.005
    0.00  1.01  0.01  0  0.006
   -0.02  0.04  1.02  0  0.012
    0     0     0     1  0" result="base"/>
  <feComponentTransfer in="base">
    <feFuncR type="table" tableValues="0.020 0.215 0.515 0.810 0.995"/>
    <feFuncG type="table" tableValues="0.055 0.250 0.510 0.775 0.955"/>
    <feFuncB type="table" tableValues="0.088 0.285 0.495 0.715 0.880"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Protects skin tones well because orange-amber sits in the upper midtones/highlights while teal stays locked to shadows. Avoid over-driving shadow cyan on dark-skinned portraits (keep `feFuncB` low stop `≤ 0.09`). Never apply to UI panels or text blocks.

---

### `bleach-bypass-cinema` — *Brutalist Architecture / Thriller / Steel Editorial*

- **Photoshop Recipe:** Duplicate base layer → **Image > Adjustments > Desaturate** → **Overlay** (or **Hard Light**) at `60%` opacity; top Hue/Saturation Adjustment Layer (`Saturation -32`); Curves crisp steel contrast `(64,48)` → `(192,208)`.
- **Deterministic Code:**
```html
<filter id="fx-bleach-bypass-cinema" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix in="SourceGraphic" type="saturate" values="0" result="gray"/>
  <feComponentTransfer in="gray" result="gray-hi">
    <feFuncR type="table" tableValues="0.00 0.16 0.50 0.84 1.00"/>
    <feFuncG type="table" tableValues="0.00 0.16 0.50 0.84 1.00"/>
    <feFuncB type="table" tableValues="0.00 0.16 0.50 0.84 1.00"/>
    <feFuncA type="linear" slope="0.60"/>
  </feComponentTransfer>
  <feBlend in="SourceGraphic" in2="gray-hi" mode="overlay" result="silver"/>
  <feColorMatrix in="silver" type="saturate" values="0.64"/>
</filter>
```
- **Guardrails:** Reduces skin warmth sharply—if using on a portrait, dial `gray-hi` `feFuncA` slope down to `0.42` and final `saturate` up to `0.78`. High specular contrast makes white body copy fragile over metallic highlights; anchor text on solid dark/paper bands.

---

### `infrared-aerochrome` — *Surreal Botanical / Sci-Fi / Experimental Music*

- **Photoshop Recipe:** Channel Mixer Adjustment Layer (`Red: +15% R, +145% G, -60% B`; `Green: +90% R, -15% G, +25% B`; `Blue: +10% R, 0% G, +90% B`); Hue/Saturation Reds `+12 Sat / -6 Hue` (vivid Kodak Aerochrome crimson-magenta foliage, deep cyan-cobalt skies, neutral whites).
- **Deterministic Code:**
```html
<filter id="fx-infrared-aerochrome" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.15  1.45 -0.60  0  0
    0.90 -0.15  0.25  0  0
    0.10  0.00  0.90  0  0
    0     0     0     1  0" result="aero"/>
  <feColorMatrix in="aero" type="saturate" values="1.15"/>
</filter>
```
- **Guardrails:** **Row sums equal `1.00`**, preserving clean white/gray neutrality. **Not realistic for human portraits** (turns green backgrounds crimson and shifts skin toward cool cyan/lavender)—reserve for landscapes, foliage, architecture, and surreal collage plates. Pair with crisp monochrome (`#F5F2EC` / `#0D0E11`) typography so crimson/cyan saturation does not clash.

---

### `thermal-heat-map` — *FLIR Sci-Fi / Rave / Data Poster*

- **Photoshop Recipe:** Desaturate / Black & White base → slight Gaussian Blur `0.8px` (optional lens softness) → **Gradient Map** 5-stop Ironbow (`0%` `#0B0628`, `25%` `#6B0F7A`, `50%` `#D92B3A`, `75%` `#FF9F1C`, `100%` `#FFFDE7`); **Normal** at `100%`.
- **Deterministic Code:**
```html
<filter id="fx-thermal-heat-map" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.299 0.587 0.114 0 0
    0.299 0.587 0.114 0 0
    0.299 0.587 0.114 0 0
    0     0     0     1 0" result="luma"/>
  <feComponentTransfer in="luma">
    <feFuncR type="table" tableValues="0.043 0.420 0.851 1.000 1.000"/>
    <feFuncG type="table" tableValues="0.024 0.059 0.169 0.624 0.992"/>
    <feFuncB type="table" tableValues="0.157 0.478 0.227 0.110 0.906"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Intentionally abstracts skin tones—use only for experimental/stylized portraiture or silhouette plates. Strong neon oranges/magentas trigger CMYK gamut advisories; keep all readable copy strictly in crisp `#FFFDE7` or `#0B0628` with a clean scrim or solid container.

---

### `crt-phosphor-emerald` — *Terminal / Hackathon / Cyber Tech*

- **Photoshop Recipe:** Black & White Adjustment → Levels crush blacks (`18 / 1.05 / 238`) → **Gradient Map** (`0%` `#021008`, `33%` `#064E29`, `67%` `#22E57A`, `100%` `#C9FFE0`); optional inner Glow duplicate `4px` at `25%` **Screen**.
- **Deterministic Code:**
```html
<filter id="fx-crt-phosphor-emerald" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="
    0.299 0.587 0.114 0 -0.02
    0.299 0.587 0.114 0 -0.02
    0.299 0.587 0.114 0 -0.02
    0     0     0     1  0" result="luma"/>
  <feComponentTransfer in="luma">
    <feFuncR type="table" tableValues="0.008 0.024 0.133 0.788"/>
    <feFuncG type="table" tableValues="0.063 0.306 0.898 1.000"/>
    <feFuncB type="table" tableValues="0.031 0.161 0.478 0.878"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Pair with `crt-scanline-screenprint` at `≤ 0.08` opacity so phosphor detail remains sharp. Do not apply to photography requiring recognizable skin warmth. Ensure UI/headline text uses `#C9FFE0` or `#FFFFFF` on `#021008` for crisp WCAG contrast.

---

### `matte-black-lift-editorial` — *High-Fashion / Architecture / Quiet Luxury*

- **Photoshop Recipe:** Curves RGB lift black floor `(0,24)` → `(64,68)` → `(192,190)` → `(255,240)` (compressed matte paper blacks + soft white roll-off); Hue/Saturation `Saturation -12`; Color Balance Shadows `+2 Blue` (cool editorial ink).
- **Deterministic Code:**
```html
<filter id="fx-matte-black-lift-editorial" data-fx-role="color-grade" color-interpolation-filters="sRGB">
  <feColorMatrix type="saturate" values="0.88" result="muted"/>
  <feComponentTransfer in="muted">
    <feFuncR type="table" tableValues="0.090 0.266 0.502 0.742 0.940"/>
    <feFuncG type="table" tableValues="0.092 0.268 0.502 0.742 0.940"/>
    <feFuncB type="table" tableValues="0.104 0.278 0.508 0.746 0.942"/>
  </feComponentTransfer>
</filter>
```
- **Guardrails:** Universally portrait- and product-safe; eliminates harsh digital `#000000` clipping. Do not lift the black floor above `0.11` (`tableValues` first entry) or dark typography/shadows turn washed-out gray. Keep primary ink crisp `#141517` so it cuts cleanly against the lifted matte plate.
