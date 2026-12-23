# Lighting, Blend Modes & Compositing

Blend-mode reference and 7 deterministic shadow/relighting presets translating Photoshop compositing stacks into headless-Chromium-safe CSS, SVG, and Canvas 2D. Apply inside an `isolation: isolate` container so blends never leak past the poster artboard.

---

## Blend-Mode Cookbook

| Mode | Exact Photoshop Intent | CSS Use Case | Failure Mode |
| :--- | :--- | :--- | :--- |
| `multiply` | Multiplies base × blend (0–1); white (`#fff`) is neutral, black darkens linearly. Subtractive ink and shadow math. | Paper/substrate overlays, cast shadows, ink-on-stock overprints, darkening gobos. | Crushes dark photography and shadow-side skin tones to pure `#000` when stacked or above safe opacity. |
| `screen` | Inverse multiply: `1 - (1 - B)(1 - S)`; black (`#000`) is neutral, white lifts linearly. Additive light simulation. | Light leaks, dust/scratch plates, bloom halos, rim lights, specular flares, halftone knockouts on dark grounds. | Washes out blacks into milky gray; flattens headline contrast behind white text. |
| `overlay` | Contrast blend: `multiply` where base < 50% gray, `screen` where base > 50% gray; neutral 50% gray (`#808080`). | Punchy midtone film grain, dramatic gobo contrast, tactile paper relief on midtone plates. | Blows out highlights and clips skin tones past orange/red saturation above `0.25–0.35` opacity. |
| `soft-light` | Gentle quadratic dodge/burn guided by blend luminance; neutral 50% gray (`#808080`). No hard clipping. | Portrait relighting, subtle cotton/grain texture, gentle tonal shaping, warm-cool bounce fill. | Too weak to carve hard shadows on high-key white backgrounds; barely visible below `0.15` on near-black plates. |
| `color-dodge` | Brightens base by decreasing contrast: `B / (1 - S)`; black is neutral. Exponential highlight burn. | Focused practical glows, caustic shafts, chrome specular glints, laser/CRT cores. | Clips instantly to flat `#fff` halos and creates harsh neon color banding on skin or JPEG compression edges. |
| `hard-mix` | Adds RGB channels and thresholds each channel to `0` or `255` (8-color posterize). In Photoshop, driven by **Fill %** rather than Opacity %. | Punk zine posterization, brutalist spot-color xerox, high-impact chromatic splits. | CSS lacks Photoshop's separate `Fill` vs `Opacity` curve—full opacity shreds faces into unrecoverable RGB blocks. Keep opacity `≤ 0.25` or pre-threshold via SVG `feComponentTransfer`. |
| `difference` | Subtracts darker channel from lighter: `|B - S|`; black is neutral, white inverts base exactly. | Swiss/brutalist knockout type auto-inverting over split backgrounds, optical grid intersections. | Produces muddy olive/brown inversions over muted mid-gray photography and breaks brand hex accuracy. |
| `exclusion` | Lower-contrast inverse of `difference`: `B + S - 2BS`; 50% gray stays flat `#808080`. | Lo-fi analog fade, washed shadow tinting (deep indigo/navy screen at low opacity), retro editorial duotone shifts. | Turns skin tones sickly cyan/magenta and kills crisp contrast if pushed above `0.18–0.22` opacity on photo plates. |

---

## Presets (7)

### `three-layer-studio-shadow` — *Grounded Object / Product & Cutout Realism*

- **Photoshop Recipe:** Create 3 separate layers beneath the cutout (`#000` or deeply tinted ambient hue `#14100d` for warm sets), all set to **Multiply**:
  1. **Contact Shadow:** Hard brush / tight shape right along the floor seam; `Gaussian Blur: 2–4 px`, `Opacity: 55%–68%`.
  2. **Ambient Occlusion (AO):** Slightly wider elliptical base footprint; `Gaussian Blur: 14–22 px`, `Opacity: 32%–42%`.
  3. **Soft Cast Shadow:** Directional sheared silhouette matching key-light angle (e.g. `120°`), `Skew X: -28°`, `Scale Y: 38%`; `Gaussian Blur: 36–58 px`, `Opacity: 16%–24%`, linear alpha mask fading 100% → 0% away from base.
- **Deterministic Code:**
```html
<div class="studio-subject-wrap" style="position:relative; isolation:isolate;">
  <!-- 3. Soft directional cast -->
  <div class="shadow-cast"></div>
  <!-- 2. Ambient occlusion pool -->
  <div class="shadow-ao"></div>
  <!-- 1. Razor contact seam -->
  <div class="shadow-contact"></div>
  <img class="studio-subject" src="product.png" alt="Product" style="position:relative; z-index:2;" />
</div>
<style>
  .shadow-contact, .shadow-ao, .shadow-cast {
    position: absolute; left: 50%; bottom: 0; pointer-events: none; z-index: 1;
    border-radius: 50%; mix-blend-mode: multiply;
  }
  .shadow-contact {
    width: 46%; height: 10px;
    transform: translate(-50%, 40%);
    background: radial-gradient(ellipse at center, rgba(16,12,10,0.68) 0%, rgba(16,12,10,0.28) 55%, transparent 100%);
    filter: blur(2.5px);
  }
  .shadow-ao {
    width: 68%; height: 32px;
    transform: translate(-50%, 46%);
    background: radial-gradient(ellipse at center, rgba(20,15,12,0.40) 0%, rgba(20,15,12,0.14) 58%, transparent 100%);
    filter: blur(16px);
  }
  .shadow-cast {
    width: 118%; height: 64px;
    transform: translate(-34%, 52%) skewX(-28deg);
    background: radial-gradient(ellipse at 28% 50%, rgba(24,18,16,0.24) 0%, rgba(24,18,16,0.08) 62%, transparent 100%);
    filter: blur(34px);
    mask-image: linear-gradient(90deg, #000 10%, rgba(0,0,0,0.35) 68%, transparent 100%);
  }
</style>
```
- **Guardrails:** Never use pure `#000` on light pastel sets—tint shadow RGB to match ambient ground hue (cool `#111824` on daylight, warm `#1c1410` on tungsten). Cap combined overlapping opacity at `0.78` on the seam and `0.24` on the cast layer so shadows never look pasted. Keep shadows strictly behind (`z-index < subject`) and clear of floor-level caption lines.

### `gobo-venetian-blinds` — *Noir / Editorial Sunlight Drama*

- **Photoshop Recipe:** New layer above photo plate filled with diagonal stripe mask (slat period `52 px`, lit band `42%`, dark shadow bar `58%`, rotated `-18°`). Apply `Filter > Blur > Gaussian Blur: 6–10 px` (soft window falloff). Set layer blend to **Multiply** at `Opacity: 42%–58%` with dark slate-warm shadow color `#141821` (or invert with **Soft Light** + warm amber `#ffe4b8` highlight bars at `35%`). Add a radial layer mask (`Feather: 180 px`) to drop intensity near edges.
- **Deterministic Code:**
```css
.gobo-blinds {
  position: absolute; inset: 0; pointer-events: none; z-index: 4;
  background: repeating-linear-gradient(
    -18deg,
    rgba(255, 255, 255, 0) 0px,
    rgba(255, 255, 255, 0) 22px,
    rgba(18, 22, 32, 0.56) 27px,
    rgba(18, 22, 32, 0.56) 49px,
    rgba(255, 255, 255, 0) 54px
  );
  mix-blend-mode: multiply;
  filter: blur(5px);
  mask-image: radial-gradient(ellipse 78% 72% at 54% 44%, #000 35%, rgba(0,0,0,0.25) 100%);
  transform: scale(1.06); /* prevents blurred edge bleed */
}
```
- **Guardrails:** Cap dark stripe alpha at `0.58` (`0.42` for darker subjects) so shadow troughs keep visible detail. **Portrait safety:** align a lit gap across the subject's eyes—never bisect both irises with a dark slat. Never cross small body text (`< 18 px`) with high-contrast blind bars; confine the gobo behind the typography layer or lift headline contrast with a clean key plate.

### `gobo-botanical-leaf` — *Organic Dappled Light / Cafe, Perfume & Wellness*

- **Photoshop Recipe:** Place high-contrast silhouette of palm fronds / monstera leaves on a white background above the scene. Apply `Gaussian Blur: 8–14 px` plus subtle `Motion Blur: Angle 22°, Distance 4 px` for gentle sun-drift softness. Set blend mode to **Multiply** at `Opacity: 28%–44%` tinted muted olive-slate `#262b22` (warm midday) or `#2a221d` (golden hour). Optional second pass offset `+16 px` at `12%` opacity with `Gaussian Blur: 24 px` for double-canopy depth.
- **Deterministic Code:**
```html
<svg class="gobo-leaf-layer" viewBox="0 0 1200 1600" preserveAspectRatio="xMidYMid slice"
     style="position:absolute; inset:0; width:100%; height:100%; pointer-events:none; mix-blend-mode:multiply; opacity:0.34; z-index:4;">
  <defs>
    <filter id="gobo-leaf-blur" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="11" />
    </filter>
  </defs>
  <g filter="url(#gobo-leaf-blur)" fill="#242920">
    <!-- Asymmetric corner palm/monstera canopy fronds -->
    <path d="M-60,-40 C160,120 340,180 510,330 C390,310 280,290 190,260 C310,360 400,470 460,590 C310,490 210,390 120,310 C190,440 220,570 230,710 C130,560 40,420 -80,260 Z" />
    <path d="M1260,860 C1050,940 880,1040 730,1210 C860,1150 980,1100 1090,1080 C970,1190 870,1310 810,1450 C960,1350 1090,1250 1260,1150 Z" />
    <ellipse cx="980" cy="180" rx="180" ry="62" transform="rotate(-24 980 180)" opacity="0.72" />
  </g>
</svg>
```
- **Guardrails:** Keep opacity within `0.22–0.44` (lower on moody dark grounds, `0.30–0.42` on cream linen/cotton). Always soften edges with `stdDeviation="8–16"` so silhouettes read as cast light rather than flat clip-art stickers. Keep the center portrait zone and product label uncluttered; anchor fronds in opposing perimeter corners.

### `gobo-brutalist-arch` — *Architectural / Gallery & Exhibition Drama*

- **Photoshop Recipe:** Draw a crisp hard-edged trapezoid or semicircle arch cutout (white opening, deep charcoal surround `#111318`). Apply minimal `Gaussian Blur: 1.8–4 px` (near-collimated architectural sunbeam). Set blend mode to **Multiply** at `Opacity: 50%–66%`. Duplicate the arch shape onto a **Screen** layer tinted `#fff1da` at `Opacity: 10%–16%`, `Gaussian Blur: 18 px` to simulate sun bounce inside the lit aperture.
- **Deterministic Code:**
```html
<div class="gobo-arch-shadow" style="position:absolute; inset:0; pointer-events:none; z-index:4; mix-blend-mode:multiply; opacity:0.60;">
  <svg viewBox="0 0 1200 1600" preserveAspectRatio="none" style="width:100%; height:100%; display:block;">
    <defs>
      <filter id="arch-penumbra" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>
      <mask id="arch-cutout">
        <rect width="1200" height="1600" fill="#fff" />
        <!-- Skewed sunlit arch aperture -->
        <path d="M290,1600 L290,620 A310,310 0 0 1 910,620 L910,1600 Z"
              fill="#000" transform="skewX(-9) translate(95,0)" filter="url(#arch-penumbra)" />
      </mask>
    </defs>
    <rect width="1200" height="1600" fill="#101218" mask="url(#arch-cutout)" />
  </svg>
</div>
<div class="gobo-arch-bounce" style="position:absolute; inset:0; pointer-events:none; z-index:5; mix-blend-mode:screen; opacity:0.14;
  background:radial-gradient(ellipse 46% 58% at 52% 46%, #ffefd2 0%, transparent 72%);"></div>
```
- **Guardrails:** Never crush the shadowed margin to `#000000` (cap multiply opacity at `0.66`, fill `#101218` or warmer concrete `#181614`) so architectural texture survives outside the arch. **Text legibility:** reserve high-contrast white/cream body type strictly inside the shadow zone OR dark ink strictly inside the lit aperture—never let text straddle the arch edge without a color switch or weight boost.

### `ambient-light-wrap` — *Seamless Cutout Integration / Backlit Scenes*

- **Photoshop Recipe:** Ctrl-click cutout silhouette to load selection; copy background plate into a new layer clipped above the cutout (`Alt+Click`). Invert the silhouette mask slightly (`Select > Modify > Contract: 8–14 px`, `Feather: 16–28 px`, invert mask so only the outer perimeter remains). Apply `Gaussian Blur: 22 px` to the sampled background layer. Set blend mode to **Screen** (or **Lighten** for cooler skies) at `Opacity: 26%–42%`.
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute">
  <defs>
    <!-- Uses background flood/ambient hue wrapped strictly inside the subject's outer edge -->
    <filter id="ambient-light-wrap" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <!-- Erode alpha to build an inner-edge ring mask -->
      <feMorphology in="SourceAlpha" operator="erode" radius="6" result="inner" />
      <feGaussianBlur in="inner" stdDeviation="10" result="innerBlur" />
      <feComposite in="SourceAlpha" in2="innerBlur" operator="out" result="edgeRing" />
      <!-- Fill ring with ambient backdrop color (swap #ffd9a8 for scene rim hue) -->
      <feFlood flood-color="#ffd9a8" flood-opacity="0.48" result="ambientColor" />
      <feComposite in="ambientColor" in2="edgeRing" operator="in" result="wrapGlow" />
      <feGaussianBlur in="wrapGlow" stdDeviation="3.5" result="softWrap" />
      <feBlend in="SourceGraphic" in2="softWrap" mode="screen" />
    </filter>
  </defs>
</svg>
<!-- Apply: .cutout-subject { filter: url(#ambient-light-wrap); } -->
```
- **Guardrails:** Match `flood-color` to the brightest background region directly behind the cutout (never default pure `#fff` unless over a blown skylight). Cap `flood-opacity` at `0.30–0.52`—stronger wraps look radioactive and chew away ear/jaw silhouettes. Keep `radius` proportional to subject width (`~1.2%` of cutout width) so thin hair strands don't vanish.

### `chiaroscuro-spotlight` — *High-Drama / Theater, Music & Monograph*

- **Photoshop Recipe:** Add a **Levels** or **Curves** adjustment layer pulling midtones down (`Gamma: 0.58–0.68`) and whites to `238`. Paint a broad soft black brush mask (`Hardness: 0%`) over the focal subject/area so the pool opens up. Add a top **Gradient Fill (Radial)** from transparent `#00000000` (center `0%–28%`) to deep charcoal `#08090c` (`88%–100%`), set to **Multiply** at `Opacity: 72%–84%`. Optional subtle dust falloff using a 1-stop **Soft Light** warm cone (`#ffdfb0`, `14%`).
- **Deterministic Code:**
```css
.chiaroscuro-vignette {
  position: absolute; inset: 0; pointer-events: none; z-index: 4;
  background:
    radial-gradient(ellipse 46% 52% at 50% 38%,
      rgba(0, 0, 0, 0) 0%,
      rgba(10, 11, 15, 0.22) 48%,
      rgba(8, 9, 12, 0.78) 84%,
      rgba(6, 7, 10, 0.88) 100%);
  mix-blend-mode: multiply;
}
.chiaroscuro-key-lift {
  position: absolute; inset: 0; pointer-events: none; z-index: 5;
  background: radial-gradient(ellipse 32% 38% at 50% 36%, rgba(255, 228, 186, 0.16) 0%, transparent 72%);
  mix-blend-mode: screen;
}
```
- **Guardrails:** Never pull perimeter opacity to `1.0` pure `#000`—stop at `0.78–0.88` dark charcoal so poster borders retain spatial depth on OLED/print. **Portrait safety:** position the focal ellipse over the face/upper torso (`34%–44%` Y) and never let warm key-lift blow out forehead highlights above `#f5efe6`. Keep small metadata/credits in the outer dark band rendered in off-white `#ebe6dc` (`≥ 4.5:1` contrast) above the vignette `z-index`.

### `rim-light-separation` — *Dark-on-Dark Separation / Portraits, Bottles & Tech*

- **Photoshop Recipe:** On a clipped layer above the dark subject, add **Layer Style > Inner Glow** (`Blend Mode: Screen`, `Opacity: 55%–70%`, `Choke: 0%`, `Size: 8–16 px`, `Source: Edge`, tinted cool cyan `#8fd8ff`, magenta `#ff6ec7`, or crisp warm tungsten `#ffcf96`). Paint/mask out the front interior and keep only the directional backlight edge (e.g., upper-right shoulder/bottle edge). Duplicate the mask into a `1–2 px` hard stroke pass (`Screen`, `Opacity: 40%`) for razor specular kick.
- **Deterministic Code:**
```html
<svg width="0" height="0" style="position:absolute">
  <defs>
    <!-- Directional dual-rim light: shifts alpha slightly opposite light vector to carve an edge kicker -->
    <filter id="rim-light-sep" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">
      <!-- Right-side directional key rim -->
      <feOffset in="SourceAlpha" dx="-4" dy="2" result="shifted" />
      <feComposite in="SourceAlpha" in2="shifted" operator="out" result="rimHard" />
      <feGaussianBlur in="rimHard" stdDeviation="2.4" result="rimSoft" />
      <feFlood flood-color="#9ad7ff" flood-opacity="0.72" result="rimColor" />
      <feComposite in="rimColor" in2="rimSoft" operator="in" result="rimLight" />
      <!-- Tight 1px specular core -->
      <feComposite in="rimColor" in2="rimHard" operator="in" result="rimCrisp" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rimLight" />
        <feMergeNode in="rimCrisp" />
      </feMerge>
    </filter>
  </defs>
</svg>
<!-- Pair with CSS outer aura on dark posters: filter: url(#rim-light-sep) drop-shadow(3px -1px 8px rgba(154,215,255,0.22)); -->
```
- **Guardrails:** Restrict the directional offset to `2–6 px` (wider offsets create a flat sticker halo). Always derive `flood-color` from a practical light visible in the scene—avoid gratuitous unmotivated cyan/magenta rims on natural skin portraits. On skin edges, cap `flood-opacity` at `0.50–0.65` and keep inner text/eyewear clean by applying the filter solely to the isolated subject cutout, never to surrounding typography.
