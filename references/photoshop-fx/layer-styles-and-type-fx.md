# Layer Styles & Expressive Type FX

9 deterministic presets translating Photoshop Layer Styles, metallic bevels, foil stamps, debossing, ink bleed, CRT bloom, knockout masks, and brutalist offsets into headless-Chromium-safe HTML/CSS/SVG. Use at most **1 primary hero Layer/Type Style per poster**.

---

## Presets (9)

### `liquid-chrome-bevel` — *Y2K / Editorial Fashion & Cyber Metal*

- **Photoshop Recipe:** Apply **Layer Style > Bevel & Emboss** (`Style: Inner Bevel`, `Technique: Chisel Hard` or `Smooth`, `Depth: 320%`, `Direction: Up`, `Size: 10–18 px`, `Soften: 1–2 px`, `Angle: 120°`, `Altitude: 38°`, **Gloss Contour:** `Ring – Double`, `Highlight Mode: Screen #fff 92%`, `Shadow Mode: Multiply #0a0c12 85%`). Add **Gradient Overlay** (`Style: Reflected`, `Angle: 90°`, stops: `#1a1d26 0% → #e8eef5 30% → #2b303c 48% → #ffffff 52% → #5a6375 74% → #d4dde8 100%`). Finish with **Satin** (`Multiply #000`, `Opacity: 28%`, `Angle: 19°`, `Distance: 8 px`, `Size: 14 px`).
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute">
  <defs>
    <filter id="liquid-chrome" x="-15%" y="-20%" width="130%" height="140%" color-interpolation-filters="sRGB">
      <!-- Height map from source alpha -->
      <feGaussianBlur in="SourceAlpha" stdDeviation="4.5" result="blur" />
      <!-- Chromatic environment reflection bands (Ring-Double feel) -->
      <feComponentTransfer in="blur" result="bevelMap">
        <feFuncA type="table" tableValues="0 0.9 0.25 1 0.35 0.92 0.75" />
      </feComponentTransfer>
      <feSpecularLighting in="bevelMap" surfaceScale="7" specularConstant="1.6" specularExponent="28"
                          lighting-color="#f2f6ff" result="spec">
        <feDistantLight azimuth="225" elevation="42" />
      </feSpecularLighting>
      <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClipped" />
      <feDiffuseLighting in="blur" surfaceScale="5" diffuseConstant="0.95" lighting-color="#cfd8e8" result="diff">
        <feDistantLight azimuth="45" elevation="32" />
      </feDiffuseLighting>
      <feComposite in="diff" in2="SourceAlpha" operator="in" result="diffClipped" />
      <feBlend in="diffClipped" in2="SourceGraphic" mode="multiply" result="shaded" />
      <feComposite in="specClipped" in2="shaded" operator="arithmetic" k1="0" k2="1" k3="0.95" k4="0" result="chrome" />
      <feMerge>
        <feMergeNode in="chrome" />
      </feMerge>
    </filter>
  </defs>
</svg>
<style>
  .type-chrome {
    font-weight: 900; letter-spacing: -0.04em; color: #b8c2d2;
    filter: url(#liquid-chrome) drop-shadow(0 6px 14px rgba(0,0,0,0.45));
  }
</style>
```
- **Guardrails:** Use strictly on heavy display type (`≥ 48 px`, stroke weight `700–900`) or chunky geometric marks; thin serif hairlines break into specular speckles. Keep `specularExponent` between `20–36` so highlights stay liquid rather than blown white flat slabs. On light posters, tint drop shadow cool slate `rgba(14,18,28,0.28)` instead of heavy black.

### `inflated-y2k-gloss` — *Playful 3D / K-Pop Collectible & Pop Drop*

- **Photoshop Recipe:** Apply **Layer Style > Bevel & Emboss** (`Style: Inner Bevel`, `Technique: Smooth`, `Depth: 160%`, `Size: 22–34 px`, `Soften: 6–10 px`, `Angle: 126°`, `Altitude: 54°`, `Highlight Mode: Screen #fff 88%`, `Shadow Mode: Multiply #2a185c 38%`). Add **Inner Shadow** (`Multiply #2a185c`, `Opacity: 24%`, `Angle: -54°`, `Distance: 10 px`, `Size: 22 px`) for plump underside bounce. Top with **Inner Glow** (`Screen #ffffff`, `Opacity: 42%`, `Size: 12 px`, `Source: Center` off) and tiny painted pill specular ticks at top-left curves.
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute">
  <defs>
    <filter id="inflated-gloss" x="-15%" y="-20%" width="130%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="9" result="pillow" />
      <feSpecularLighting in="pillow" surfaceScale="11" specularConstant="1.15" specularExponent="22"
                          lighting-color="#ffffff" result="gloss">
        <fePointLight x="-120" y="-180" z="260" />
      </feSpecularLighting>
      <feComposite in="gloss" in2="SourceAlpha" operator="in" result="glossClip" />
      <feDiffuseLighting in="pillow" surfaceScale="6" diffuseConstant="0.92" lighting-color="#fff4fb" result="bodyLight">
        <feDistantLight azimuth="235" elevation="52" />
      </feDiffuseLighting>
      <feComposite in="bodyLight" in2="SourceAlpha" operator="in" result="bodyClip" />
      <feBlend in="SourceGraphic" in2="bodyClip" mode="multiply" result="plump" />
      <feComposite in="plump" in2="glossClip" operator="arithmetic" k1="0" k2="1" k3="0.88" k4="0" />
    </filter>
  </defs>
</svg>
<style>
  .type-inflated {
    color: #ff5ca8; /* swap for bubble cyan/acid lime/lilac */
    font-weight: 900; letter-spacing: -0.02em;
    filter: url(#inflated-gloss) drop-shadow(0 10px 18px rgba(42, 18, 72, 0.28));
  }
</style>
```
- **Guardrails:** Note that `<fePointLight>` uses absolute filter-space coords; for large artboards scale `x`, `y`, `z` to ~`-0.3×`, `-0.4×`, `+0.6×` of element width or switch to `<feDistantLight>` for predictable uniform lighting. Avoid applying to body copy or narrow condensed sans—rounded geometric display faces (`≥ 64 px`) inflate cleanly without self-collapsing counters.

### `letterpress-deboss` — *Tactile Print / Luxury Monograph & Fine Art*

- **Photoshop Recipe:** Set text color slightly darker than the paper stock (`10%–22%` darker value, **Multiply**, `Opacity: 88%`). Apply **Layer Style > Inner Shadow** (`Multiply #1d1812`, `Opacity: 36%`, `Angle: 120°`, `Distance: 2 px`, `Choke: 0%`, `Size: 3 px`) for recessed top-left trench wall. Add **Drop Shadow** (`Screen` or `Normal #ffffff`, `Opacity: 58%–72%`, `Angle: 120°`, `Distance: 1.5 px`, `Size: 1 px`) for the caught light along the bottom-right lip.
- **Deterministic Code:**
```css
/* Assumes warm cotton ground #f2ede3 — adapt lip highlight to +6% L and ink to -18% L */
.type-deboss {
  color: rgba(48, 40, 32, 0.82);
  font-weight: 700;
  text-shadow:
    0 1.5px 0 rgba(255, 252, 245, 0.78),      /* bottom catch-light lip */
    0 -1px 1.2px rgba(20, 14, 10, 0.34);      /* subtle upper recessed edge */
  mix-blend-mode: multiply;
}
/* Deep blind-deboss (no ink) variant */
.type-blind-deboss {
  color: rgba(235, 228, 214, 0.92);
  text-shadow:
    1px 1.5px 0 rgba(255, 255, 255, 0.85),
    -1px -1.2px 2px rgba(40, 32, 24, 0.24);
}
```
- **Guardrails:** Deboss only reads convincingly on matte light-to-mid substrates (`#d9d2c5`–`#f7f4ee`). **Legibility rule:** never use blind deboss (inkless) for dates, venues, or body copy—reserve blind deboss strictly for oversized background display numerals/monograms, and maintain `≥ 4.5:1` ink contrast on inked debossed captions. Keep offset `≤ 2 px`; larger shifts read like broken drop shadows.

### `gold-silver-foil-stamp` — *Luxury Packaging / Perfume, Gala & Limited Edition*

- **Photoshop Recipe:** Fill type with **Gradient Overlay** (`Angle: 132°`, **Gold:** `#6b4c14 → #c9a14a → #fff1b8 → #a87b28 → #e5c66c → #5c3f0e`; **Silver:** `#434952 → #b8c0cc → #f8fbff → #77808f → #d8dfe8 → #3c424b`). Add crisp **Bevel & Emboss** (`Inner Bevel`, `Chisel Hard`, `Depth: 110%`, `Size: 2 px`, `Soften: 0 px`, `Highlight: Screen 65%`, `Shadow: Multiply 45%`) plus tight **Outer Glow / Shadow** (`Multiply #000`, `Opacity: 28%`, `Distance: 1 px`, `Size: 2 px`) to mimic stamped die impression. Overlay faint micro-noise (`Noise: 3%`, `Overlay`) inside the clipped mask.
- **Deterministic Code:**
```css
.type-foil-gold {
  background: linear-gradient(
    132deg,
    #6b4c14 0%, #c9a14a 18%, #fff1b8 34%, #9c6e1e 50%,
    #e8cb73 66%, #fff5cf 78%, #8d6319 92%, #593b0d 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 1px 0 rgba(255, 248, 220, 0.22))
          drop-shadow(0 1.5px 1.2px rgba(0, 0, 0, 0.38));
}
.type-foil-silver {
  background: linear-gradient(
    132deg,
    #454b54 0%, #b6bec9 20%, #ffffff 36%, #6e7785 54%,
    #dde3ec 74%, #98a1b0 88%, #3c424b 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 1.5px 1.2px rgba(0, 0, 0, 0.35));
}
```
- **Guardrails:** Metallic gradients collapse on bright white stocks—pair foil stamps with deep ink grounds (`#0d0e12`, forest `#122019`, burgundy `#2a1017`, navy `#0e1726`) or high-contrast dark matte shadows. Avoid gradient-clipping tiny body copy (`< 16 px`) where the dark metallic stop disappears into the background. Ensure every line spans across at least one bright foil stop (`#fff1b8` / `#fff`) so no short word reads dead brown/gray.

### `holographic-iridescent-foil` — *Collectible Sticker / Y2K, K-Pop & Festival Pass*

- **Photoshop Recipe:** Create a pastel-prismatic **Gradient Overlay** (`Style: Linear`, `Angle: 118°`, stops: `#c8f7ff → #f6c2ff → #fff3b0 → #b8ffd6 → #b7c8ff → #ffc4e4`). Add **Satin** (`Difference`, `Opacity: 22%`, `Angle: 35°`, `Distance: 12 px`, `Size: 18 px`) to warp chromatic shift across letterforms. Clip a subtle `Noise: 6%` glitter layer (**Screen**, `Opacity: 18%`) and a crisp diagonal white specular sheen stripe (**Overlay**, `Opacity: 40%`, `Feather: 6 px`).
- **Deterministic Code:**
```css
.type-holo-foil {
  background:
    linear-gradient(108deg, transparent 34%, rgba(255,255,255,0.72) 48%, rgba(255,255,255,0) 56%),
    linear-gradient(122deg,
      #8deeff 0%, #f4a8ff 18%, #fff1a8 36%, #98ffd1 54%,
      #9bb8ff 72%, #ffb3df 88%, #8deeff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: saturate(1.12) drop-shadow(0 2px 6px rgba(0, 0, 0, 0.34));
}
```
- **Guardrails:** Never apply holographic gradients behind readable dark-copy overlays or over busy neon photography without an outer dark stroke/backing badge (`rgba(10,10,16,0.65)`). Cap saturation boost at `1.15` so pastel rainbow stops don't clip into harsh sRGB primaries. **Portrait safety:** confine holo foil to stickers, stamps, badges, or display headlines—keep skin untouched.

### `ink-bleed-spread` — *Analog Print / Risograph, Cafe Menu & Editorial Serif*

- **Photoshop Recipe:** Convert type layer to Smart Object. Apply **Filter > Blur > Gaussian Blur: 0.9–1.8 px** to soften vector edges. Add a **Levels** adjustment or **Threshold** (`118–136`, softened with `0.4 px` blur) to swell ink lobes into rounded corners, then stack a clipped `Filter > Distort > Ripple` or **Displacement Map** (`Horizontal: 1–2`, `Vertical: 1–2`, driven by fine paper noise). Set layer blend to **Multiply** at `Opacity: 92%–96%` using warm off-black ink (`#191714`, never pure `#000`).
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute">
  <defs>
    <!-- Organic uncoated-paper feathering + rounded ink trap swelling -->
    <filter id="ink-bleed-spread" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.065 0.085" numOctaves="3" seed="17" result="paperFiber" />
      <feDisplacementMap in="SourceGraphic" in2="paperFiber" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="jitter" />
      <feGaussianBlur in="jitter" stdDeviation="0.55" result="spread" />
      <feComponentTransfer in="spread" result="inkCrisp">
        <!-- Soft re-threshold preserves slight feathered cotton halo while fattening ink slightly -->
        <feFuncA type="linear" slope="1.9" intercept="-0.38" />
      </feComponentTransfer>
    </filter>
  </defs>
</svg>
<style>
  .type-ink-bleed {
    color: #1a1815;
    filter: url(#ink-bleed-spread);
    mix-blend-mode: multiply;
  }
</style>
```
- **Guardrails:** Keep `scale` `≤ 2.6` and `stdDeviation` `≤ 0.7` on posters (`1080–2400 px` wide); higher values turn crisp type into melted mud. Never apply `ink-bleed-spread` to captions or legal copy below `20 px`—keep small informational text vector-sharp. Avoid stacking `ink-bleed-spread` on reversed white-on-black text where alpha expansion fattens strokes incorrectly unless inverted carefully.

### `phosphor-crt-glow` — *Terminal / Cyber Tech, Synth & Sci-Fi*

- **Photoshop Recipe:** Set type color to core phosphor hue (emerald `#b8ffcf`, amber `#ffe3a8`, or cyan `#c2f4ff`). Duplicate twice into a stacked **Linear Dodge (Add)** / **Screen** group:
  1. **Tight Core Glow:** `Outer Glow` (`Screen #2dff7f`, `Opacity: 85%`, `Size: 6 px`, `Spread: 8%`).
  2. **Medium Halation:** Duplicate layer, `Gaussian Blur: 14 px`, `Opacity: 48%`, `#00e864`.
  3. **Wide Screen Bloom:** Duplicate layer, `Gaussian Blur: 32 px`, `Opacity: 22%`, `#009944`.
- **Deterministic Code:**
```css
.type-crt-emerald {
  color: #c8ffda;
  text-shadow:
    0 0 2px rgba(180, 255, 205, 0.92),
    0 0 8px rgba(45, 255, 127, 0.65),
    0 0 20px rgba(0, 210, 88, 0.38),
    0 0 42px rgba(0, 140, 58, 0.22);
}
.type-crt-amber {
  color: #ffe8bd;
  text-shadow:
    0 0 2px rgba(255, 232, 189, 0.92),
    0 0 8px rgba(255, 176, 40, 0.64),
    0 0 20px rgba(255, 128, 0, 0.36),
    0 0 42px rgba(190, 82, 0, 0.20);
}
```
- **Guardrails:** Only effective on near-black grounds (`#050a07`–`#121514`). Always keep the glyph core lighter and slightly desaturated (`#c8ffda` instead of pure `#00ff44`) so letters mimic real blooming phosphors and stay sharp at `20%` thumbnail scale. Avoid stacking more than 3–4 bloom radii or glowing small paragraph text above `0.35` outer alpha—dense blocks collapse into unreadable radioactive fog.

### `knockout-cutout-type` — *Interlocked / Editorial Masking & Swiss Brutalist*

- **Photoshop Recipe:** Place bold display text inside a clipped group over a solid backing slab (or directly above photo). In **Blending Options**, set `Knockout: Shallow` (or `Deep` to punch to background) and `Fill Opacity: 0%` so the letters cleanly reveal the underlying imagery/grain rather than sitting flat on top. Alternate variant: pure `#ffffff` text set to **Blend Mode: Difference** over split black/white or photographic plates.
- **Deterministic Code:**
```html
<!-- Variant A: True SVG cutout plate revealing underlying photo/texture -->
<svg class="knockout-plate" viewBox="0 0 1200 320" width="1200" height="320" style="display:block; width:100%; height:auto;">
  <defs>
    <mask id="type-knockout-mask">
      <rect width="1200" height="320" fill="#fff" />
      <text x="600" y="248" text-anchor="middle" font-family="Inter, Arial, sans-serif"
            font-weight="900" font-size="250" letter-spacing="-10" fill="#000">SIGNAL</text>
    </mask>
  </defs>
  <!-- Solid matte ink band punched straight through by text -->
  <rect width="1200" height="320" fill="#101114" mask="url(#type-knockout-mask)" />
</svg>
<!-- Variant B: Auto-inverting CSS difference knockout -->
<div class="type-difference" style="color:#fff; mix-blend-mode:difference; font-weight:900;">
  AUTO-INVERT
</div>
```
- **Guardrails:** Only use `knockout-cutout-type` with bold grotesque/display weights (`font-weight: 800–900`, `≥ 72 px`); delicate serifs vanish over busy photo backgrounds. Ensure the image region visible through the punched letters carries sufficient tonal contrast against the solid plate (`ΔL ≥ 40%`). Do not set `mix-blend-mode: difference` over saturated skin portraits—it creates bruised cyan/green facial inversions.

### `stroke-offset-brutalist` — *Punk Zine / Streetwear Drop & Poster Punch*

- **Photoshop Recipe:** Set fill to high-contrast solid color (acid lime `#d9ff3f`, cream `#f6f1e6`, or black `#0d0d0d`). Apply **Layer Style > Stroke** (`Size: 3–6 px`, `Position: Outside`, `Color: #0d0d0d`, `Opacity: 100%`). Add **Drop Shadow** (`Blend Mode: Normal`, `Color: #0d0d0d` or accent spot hex, `Opacity: 100%`, `Angle: 135°`, `Distance: 8–14 px`, `Spread: 100%`, `Size: 0 px` — zero blur for razor hard block offset). Optional stacked stepped duplicate every `+4 px`.
- **Deterministic Code:**
```css
/* Zero-blur hard brutalist stroke + stacked solid offset block */
.type-brutalist-block {
  color: #f6f1e6;
  font-weight: 900;
  paint-order: stroke fill;
  -webkit-text-stroke: 6px #0d0d0d;
  text-shadow:
    3px 3px 0 #0d0d0d,
    6px 6px 0 #0d0d0d,
    9px 9px 0 #ff3b1f; /* single high-voltage spot offset */
}
/* Clean SVG equivalent when crisp miter joins matter */
.svg-brutalist-text {
  fill: #f6f1e6;
  stroke: #0d0d0d;
  stroke-width: 8px;
  stroke-linejoin: round;
  paint-order: stroke fill;
}
```
- **Guardrails:** Always declare `paint-order: stroke fill` (or duplicate the stroke behind the fill) so thick outlines never chew into interior letter counters. Use `stroke-linejoin: round` or `stroke-miterlimit: 2` on sharp glyphs (`A`, `M`, `V`, `W`) to eliminate exploding spike artifacts. Keep hard offsets strictly to 1 hero headline (`≤ 3` lines)—never decorate body copy, dates, or small badges with hard drop-shadow stacks.
