# Mode C — Hybrid AI-Art + Code-Type

Use **Mode C** when the brief benefits from bespoke editorial photography, surreal architectural lighting, atmospheric still life, or sculptural environments that no existing user photo supplies, while keeping **100% typographic precision, exact brand logos, and print-ready vector sharpness**.

> **Honoring User Constraints:** Always follow the user's explicit asset policy. If the user asks for *"no synthetic/AI images"* or provides real photographs, use **Mode A** (Real Photo) or **Mode B** (Pure Code). Use **Mode C** when bespoke editorial or 3D imagery elevates the concept and AI art generation is permitted.

---

## 1. The Golden Separation Rule

Never ask an image generator to typeset a poster. AI models hallucinate letterforms, garble prices, warp brand marks, and trap text inside raster pixels that cannot reflow across aspect ratios.

| Layer Responsibility | Owned By | Examples |
| :--- | :--- | :--- |
| **Atmosphere, light, subject, environment** | AI Plate (`image-generator`, Imagen, Flux, Midjourney) | Chiaroscuro studio table, brutalist concrete atrium, sculpted liquid glass, botanical macro |
| **Typography, hierarchy, & grid** | HTML / CSS / SVG Code | Headlines, kickers, dates, prices (`tabular-nums`), venue details, baseline grid |
| **Brand identity & print craft** | HTML / CSS / SVG Code | Exact vector logos, QR codes, hairline rules, crop marks, unified paper grain |

---

## 2. Negative-Space-First Prompt Blueprint

Design the composition inside the prompt *before* writing code. Every Mode C plate prompt must contain four structural blocks:

1. **Subject & Narrative Focal Point** — One dominant subject placed deliberately off-center (rule of thirds or lower-right anchor) so it never fights the headline.
2. **Explicit Reserved Negative Space** — Tell the generator exactly where quiet canvas belongs and match it to the poster's ink polarity.
3. **Camera, Lens, Key-Light & Palette Anchors** — Name focal length, lighting direction, shadow quality, and the 2–3 dominant color tones so the plate harmonizes with `--bg`, `--ink`, and `--accent`.
4. **Mandatory Anti-Text Guardrails** — Strip every chance of baked-in typography or UI artifacts.

### Copy-Paste Prompt Template

```text
Editorial studio photograph of [SUBJECT] positioned in the [lower-right / center-right / bottom-third] of the frame.
Reserve clean unobstructed [dark obsidian #0E1014 / warm alabaster cream #F2EEE6 / deep slate #141920] negative space in the [top 30% / left 40%] for editorial typography.
Shot on [medium format Hasselblad, 80mm f/4 / 35mm Leica, natural window light], key light from [upper left / low raking right], soft natural shadow falloff, restrained filmic contrast with matte shadow floor.
Color palette anchored in [dominant surface tone], [secondary neutral], and subtle accents of [single accent hue].
Fine Kodak Portra / Ilford analog grain, realistic material imperfections, gallery monograph aesthetic.
Strictly NO text, NO letters, NO numbers, NO signage, NO logos, NO watermarks, NO UI badges, NO borders, NO frames.
```

### Aspect Ratio Matching

Always generate the AI plate matching (or slightly wider/taller than) your master artboard ratio (`3:4` for feed/print, `9:16` for stories, `16:9` for widescreen hero banners) so `object-fit: cover` never crops off the reserved negative space.

---

## 3. Two Hybrid Compositing Architectures

Both architectures sit inside the standard 6-layer **2.5D Depth Sandwich**.

### Architecture 1 — Full-Bleed Atmospheric Plate + Code Type

Best for editorial launches, culinary mood pieces, luxury fashion, cinema key art, and campaign banners.

```text
z-index: 1  .layer-plate       Full-bleed AI atmospheric plate (object-fit: cover)
z-index: 2  .layer-scrim       Directional optical scrim / chiaroscuro feather
z-index: 5  .layer-foreground  100% vector HTML/CSS typography, exact SVG logo, metadata
z-index: 6  .layer-grain       Shared SVG feTurbulence print grain unifying plate + vectors
```

- **Directional Optical Scrim:** Never slap a flat dark box over a plate. Use a multi-stop directional gradient feathered softly into the plate's natural shadow direction (`linear-gradient(180deg, rgba(10,12,16,0.78) 0%, rgba(10,12,16,0.28) 38%, rgba(10,12,16,0) 65%)`).
- **Unified Print Grain:** A single `feTurbulence` overlay (`opacity: 0.04–0.07`, `mix-blend-mode: overlay` on dark or `multiply` on light) fuses raster AI pixels and razor-sharp vector letterforms into one physical print sheet.

### Architecture 2 — 2.5D Depth-Interlock Hybrid

Best for exhibition posters, product hero launches, music headliners, and high-impact social covers where the subject physically breaks in front of oversized display typography.

```text
z-index: 1  .layer-plate         Full AI plate (unmodified lighting & environment)
z-index: 2  .layer-backdrop-type Oversized display typography (aria-hidden if duplicated)
z-index: 4  .layer-hero          Foreground subject cutout extracted from the SAME AI plate
z-index: 5  .layer-foreground    Secondary headline, exact brand mark, dates, price, CTA
z-index: 6  .layer-grain         Shared SVG feTurbulence print grain
```

- **Same-Plate Extraction Rule:** Always extract the `z-index: 4` cutout with BiRefNet (`rembg i -m birefnet-general plate.png hero-cutout.png`) from the **exact same AI plate** used at `z-index: 1`. Lighting direction, focal blur, white balance, and color temperature match 100% automatically with zero floating-sticker look.
- **Pixel Registration:** Position both `.layer-plate img` and `.layer-hero img` with identical `inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: ...` (or matching transform matrix) so the cutout locks pixel-for-pixel onto its background silhouette while sandwiching the headline between them.

---

## 4. Automated Plate Prep & QA Workflow

1. **Generate the clean, text-free AI plate** using the negative-space blueprint above (save to `assets/<slug>/plate.png`).
2. **Extract exact palette tokens (and optional BiRefNet cutout):**
   ```bash
   # Extract WCAG-balanced --bg, --ink, --accent tokens
   node scripts/analyze-reference.mjs assets/<slug>/plate.png

   # Also extract BiRefNet foreground cutout for Architecture 2 (2.5D Depth-Interlock)
   node scripts/analyze-reference.mjs assets/<slug>/plate.png --cutout
   ```
3. **Inspect the generated plate before compositing.** Reject and regenerate immediately if it contains garbled background signage, phantom letters, melted hands/objects, or crowded ink behind the headline zone.
4. **Compose in HTML/CSS/SVG** using [resources/campaign-template.html](../resources/campaign-template.html) (or `poster-template.html` for single-format posters).
5. **Run automated pixel-contrast & layout QA:**
   ```bash
   node scripts/audit-poster.mjs poster.html
   ```
   `audit-poster.mjs` captures the rendered frame and samples **actual rendered pixels** behind every text node to verify WCAG luminance contrast over the AI plate + optical scrim.
6. **Export & visually inspect** at 2× DPI plus the 20% glanceability thumbnail (or run `export-campaign.mjs --sheet --audit` for multi-format suites).

---

## 5. Hybrid Anti-Slop Guardrails

- **No HDR Plastic Textures:** Avoid hyper-glossy CGI skin, cranked teal-orange saturation, fake volumetric god-rays, and uncanny wax surfaces. Anchor prompts to real film stocks, matte finishes, and directional natural light.
- **No Glowing Neon Halos Behind Text:** Never use heavy `text-shadow` glow blooms to rescue unreadable text over a noisy plate. Deepen or reshape the directional `.layer-scrim` or regenerate the plate with cleaner reserved negative space.
- **No AI-Garbled Background Signage:** Street signs, book spines, coffee cups, and screen monitors in the background often leak gibberish glyphs. Explicitly request blank/unbranded surfaces or shallow depth-of-field bokeh, and check the raw plate at 100% zoom.
- **No Ungraded Floating Cutouts:** Never drop an AI cutout from one scene onto an unrelated AI background with mismatched light angle or color temperature. Use Architecture 2's **same-plate extraction**, or apply matching `<feColorMatrix>` grading + directional contact shadow + subtle ambient light wrap.
- **No Over-Stuffed Hybrid Collages:** Treat the AI plate as an honest editorial photograph. Do not scatter floating procedural rings, sparkles, or random 3D shards across a clean plate.
