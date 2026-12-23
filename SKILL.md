---
name: graphic-poster-craft
description: Design and produce high-impact graphic posters with intentional design language, emotional resonance, strong visual hierarchy, expressive typography, and tactile surface craft. Use whenever the user asks to design, art-direct, code, or critique any graphic poster, event flyer, brand campaign visual, album poster, menu board, exhibition print, or promotional graphic series.
---

# Graphic Poster Craft

Create graphic posters that register in a single passing glance by uniting one clear message, deliberate emotional tone, disciplined visual hierarchy, culturally authentic typography, and tactile materiality.

## When to Use

- The user wants to design or code a graphic poster, flyer, promotional graphic, or poster series for a brand, event, product, or creative project.
- The user needs art direction on poster style, color emotion, typography pairing, or layout structure before building.
- The user wants to upgrade a flat, cluttered, or generic layout into a print-ready or social-ready poster with authentic craft.

## Core Philosophy

A poster is not a brochure, a webpage, or an AI collage. Its defining constraint is **speed and clarity of communication**: viewers decide whether to look in under one second. Distill the brief down to one dominant visual hook, one primary headline, and one clear action, keeping total readable copy under 50 to 75 words (excluding fine print).

Embrace **restraint (*Kanso*)** and **active negative space (*Ma* — 間)**: reserve 30–45% of the canvas as quiet breathing space. Great posters feel effortless because every non-essential decoration has been ruthlessly deleted.

## Steps

1. **Research Visual Inspirations Online (Before Designing)**

   Before locking layout, colors, or code, consult Section 0 of [references/art-direction-and-critique.md](./references/art-direction-and-critique.md#0-pre-design-online-inspiration--reference-research) and run 1–2 targeted web searches (`search_web`) for real-world editorial or agency posters in the exact target domain and aesthetic (for example: `"<domain> graphic poster design Behance"`, `"<style> editorial print campaign typography"`, `"<niche> poster layout Are.na OR Graphis"`).

   - **Extract 2–3 concrete art-direction takeaways**: **composition archetype**, **typography scale/pairing**, and **lighting/materiality cues**.
   - **Synthesize into an original concept**: Combine principles across multiple references tailored to the brief — never copy a single reference poster 1:1.
   - **Skip condition**: Only skip when the user has already provided explicit inspiration/reference poster images to match, or when working offline without web search access.

2. **Fine-Tune the User's Brief Like a Senior Art Director**

   Right after research, consult Section 0.5 of [references/art-direction-and-critique.md](./references/art-direction-and-critique.md#05-senior-art-director-prompt-fine-tuning-client-to-studio-translation). **Treat the user as a client with zero graphic design experience:** never expect them to specify fonts, grids, lighting, depth planes, color ratios, or print effects, and never overwhelm them with design jargon.

   Upgrade the user's raw prompt into an agency-grade **Creative Brief** before touching code or `image-generator`:

   - **Core Message & Punchy Copy:** Distill vague or wordy requests into a sharp 2 to 6 word headline and clean supporting details (ask only for missing factual details like date, price, or handle—never design specs).
   - **Visual Hook & 3-Plane World:** Invent the concrete visual metaphor (material interruption, typographic photo-masking, scale inversion, chiaroscuro *Ma*, or kinetic 3D sculpture), supporting objects, and depth planes that make the poster unforgettable.
   - **Mood, Color & Typography Translation:** Translate plain feelings (*"cool"*, *"luxury"*, *"edgy"*, *"cozy"*) into a concrete emotional register, authentic 2-font pairing, 60-30-10 palette, and tactile or optical finish.
   - **Plain-English Client Communication:** When explaining the direction or finished poster to the user, speak in clear, everyday visual terms (mood, focus, warmth, readability, print feel)—never dump technical jargon unless they ask.

   Then lock the production specs inside the brief:

   - **Viewing Context**: Distance and format — single poster (`3:4` social/print at `1080x1440`, `4:5` portrait at `1080x1350`, `9:16` story at `1080x1920`, `1:1` square, `16:9` banner, `--bleed` pre-press 300 DPI sheet) or multi-format **Campaign Pack** ([references/campaign-pack-architecture.md](./references/campaign-pack-architecture.md)).
   - **Production Mode**: Choose Mode A (Real Photo), Mode B (Pure Code), or Mode C (Hybrid AI-Art + Code-Type, [references/hybrid-ai-art-mode.md](./references/hybrid-ai-art-mode.md)).
   - **Brand Kit Persistence (Optional)**: For repeat clients or campaign series, extract persistent brand tokens (`brand.json`, `brand-tokens.css`, transparent `logo.png`) via `node scripts/extract-brand.mjs` — see [references/brand-kit-and-batch.md](./references/brand-kit-and-batch.md).
   - **Negative-Space & Focal-Point Saliency (Mode A / Mode C)**: When placing typography over photography or AI plates, run `node scripts/analyze-reference.mjs <image> --zones` to detect the quietest `3×3` zone (`bestTypeZone`), `recommendedInk`, and `focalObjectPosition` before coding layout coordinates.

3. **Route to the Matching Domain Playbook & Style**

   Load the domain playbook that matches the brief (progressive disclosure — read only the one you need):

   - **K-Pop / Y2K Scrapbook / Punk Zine / Multi-Photo Collage:** [references/playbooks/kpop-zine-collage.md](./references/playbooks/kpop-zine-collage.md) + [references/collage-and-zine-fx.md](./references/collage-and-zine-fx.md) (prep multi-photo folders with `node scripts/prepare-collage.mjs <dir>`)
   - **Food, Beverage, Cafe, & Restaurant:** [references/playbooks/food-and-beverage.md](./references/playbooks/food-and-beverage.md)
   - **Commercial Ads, Hardware Launches, & Local Service Shops:** [references/playbooks/commercial-ads-and-product.md](./references/playbooks/commercial-ads-and-product.md)
   - **Music, Concerts, Club Nights, & Cinema:** [references/playbooks/music-events-and-cinema.md](./references/playbooks/music-events-and-cinema.md)
   - **Art Galleries, Museums, & Exhibitions:** [references/playbooks/culture-and-exhibitions.md](./references/playbooks/culture-and-exhibitions.md)

   Also consult [references/styles-and-emotion.md](./references/styles-and-emotion.md) and commit to one cohesive visual direction. Do not mix unrelated trends in the same composition.

4. **Build Visual Hierarchy, Modular Grid, and Active Negative Space**

   Consult [references/composition-and-print.md](./references/composition-and-print.md) and [references/techniques-and-layout.md](./references/techniques-and-layout.md) to pick one of the 8 proven composition archetypes and anchor elements to an explicit Swiss/editorial modular grid (prefer asymmetric off-center crops, edge-bleeding type, vertical indices, or diagonal tension over centered clutter or repetitive top/bottom horizontal hairline sandwiches). Stage the hero using **3-Plane Cinematic Depth** (soft blurred atmospheric background, sharp midground hero + 2–5 story-relevant supporting elements, and soft foreground DOF blur) across three distinct weight tiers:

   - **Primary Entry Point (60% visual weight)**: One dominant focal subject anchored inside a cohesive multi-object supporting world—either a staged photograph, a sculptural oversized letterform, or a grounded 3D hero vignette (never a dry lone object on a flat void).
   - **Secondary Context (25% visual weight)**: Supporting subtitle, date, venue, or price framed with clear spatial separation and generous negative space.
   - **Tertiary Details (15% visual weight)**: Fine print, hours, address, or handles anchored cleanly to grid margins.

5. **Select Culturally Authentic Typography, OKLCH Color, and Photo Grading**

   - **Mandatory Font Audit**: Consult [references/typography-and-font-selection.md](./references/typography-and-font-selection.md) before picking any font. Match the typeface's cultural and domain voice to the subject, lock to an `8px` baseline grid and modular scale, shape clean rags (`text-wrap: balance`, zero orphan words, zero em dashes `—`), and limit to **2 font families max**.
   - **Color Science & Multi-Photo Harmonization**: Consult [references/color-and-grading.md](./references/color-and-grading.md) for `oklch()` perceptual color balance (60-30-10), unified SVG `<feColorMatrix>` film-stock LUTs across multi-photo compositions, matte black lift, and CMYK spot-ink awareness.
   - Consult [references/code-recipes.md](./references/code-recipes.md) for curated palettes and tactile CSS/SVG recipes.

6. **Add Purposeful Materiality (Zero Decorative Filler, Tri-Mode Asset Policy)**

   Counter flat digital sterility with **restraint**:

   - **3-Mode Asset Policy**: Honor explicit user constraints first — use **Mode A** (Real Photo / Reference-Image) or **Mode B** (Pure-Code SVG, Canvas, or Three.js 3D PBR) whenever the user requests *"no synthetic/AI images"* or provides real photographs. Use **Mode C** (**Hybrid AI-Art + Code-Type**) when bespoke editorial or 3D imagery is desired and AI generation is permitted, strictly enforcing **text-free AI plates + 100% code-rendered typography, brand logos, prices, and grids**.
   - Consult [references/pipeline-architecture.md](./references/pipeline-architecture.md) for the Tri-Mode Decision Matrix, and read [references/hybrid-ai-art-mode.md](./references/hybrid-ai-art-mode.md) whenever executing Mode C (negative-space prompt blueprint, optical scrims, same-plate BiRefNet cutout interlock, shared `feTurbulence` print grain).
   - Consult [references/textures-filters-lighting.md](./references/textures-filters-lighting.md) for ink-honest paper stocks, risograph overprint, SVG film grading (`<feColorMatrix>`), 3-layer realistic shadows, ambient light wrap, and chiaroscuro light pools.
   - Consult [references/blur-and-distortion-fx.md](./references/blur-and-distortion-fx.md) for directional motion blur, RGB chromatic aberration, liquify/heat-wave displacement, Pro-Mist highlight bloom/halation, selective foreground/background depth-of-field blur, fluted glass refraction, pixel-stretch smears, and glitch slices. Actively pair depth-of-field blur, typographic masking (`background-clip: text` / SVG `<mask>`), shadow gobos, or refraction when they serve the emotional story.
   - Consult [references/3d-typography-craft.md](./references/3d-typography-craft.md) whenever crafting 3D metallic, liquid-chrome, inflated Y2K, or glass display headlines (always use a high-contrast studio horizon reflection map and per-letter kinetic stagger—never bland uniform gray 3D text).
   - Start from [resources/poster-template.html](./resources/poster-template.html) for a single-format 2.5D Depth Sandwich, or [resources/campaign-template.html](./resources/campaign-template.html) for a **Hybrid-ready, native multi-format Campaign Pack** (`3:4`, `4:5`, `9:16`, `1:1`, `16:9`).
   - Use subtle, authentic materiality (fine paper/film grain, honest hairline rules, quiet tonal vignette) rather than noisy overlays.

7. **Run the Automated Senior QA Linter, 10-Point Jury Audit, and Production Export**

   Run the automated layout & contrast linter first, then export at 2× DPI + 20% thumbnail, print-ready vector PDF, multi-format Campaign Pack, batch series, mockups, or kinetic social reels:

   - **Automated Pre-Flight Audit:** Run `node scripts/audit-poster.mjs poster.html` (add `--format 9:16` for Story/Reel UI safe-zone checks) to verify decoded images, loaded webfonts, word count, display-to-body scale ratio (`>= 3.0×`), `tabular-nums`, zero em dashes, zero edge clipping, zero text collisions, rendered pixel WCAG contrast (including code type over AI plates), CMYK Pantone spot-ink advisories, and **Anti-AI-Slop checks** (font-family cap, glowing header status dots).
   - **2× Retina, Pre-Press & Vector Print PDF Export:** Run `node scripts/export-poster.mjs poster.html` (add `--bleed` for 3mm bleed, crop marks, registration bullseyes, and CMYK calibration swatches; add `--pdf [--paper auto|a4|a3|letter]` for print-ready vector PDF export via `Page.printToPDF`).
   - **Multi-Format Campaign Pack & Batch Poster Factory:** Run `node scripts/export-campaign.mjs poster.html --formats 3:4,4:5,9:16,1:1,16:9 --sheet --audit` (or `--manifest campaign.json`) for native `[data-format]` reflows and a **2400×1400 contact sheet PNG** ([references/campaign-pack-architecture.md](./references/campaign-pack-architecture.md)). For data-driven series from JSON/CSV (`{{key}}` / `{{{key}}}` placeholders), run `node scripts/render-batch.mjs template.html --data items.json --sheet --audit` ([references/brand-kit-and-batch.md](./references/brand-kit-and-batch.md)).
   - **Context Mockups & Kinetic Social Reels:** Preview deliverables in context with `node scripts/export-mockup.mjs poster.png --scene gallery|phone-story|street|all [--safe-zones]` (overlay IG/TikTok Story UI safe zones on `9:16` previews), and export deterministic looping MP4/WebM reels with `node scripts/export-motion.mjs poster.html --duration 3 --fps 30 [--format 9:16] [--webm]` (requires `ffmpeg`; supports CSS animations and `window.__POSTER_SEEK__`). See [references/mockups-and-motion.md](./references/mockups-and-motion.md).
   - **10-Point Senior Jury Visual Review:** Visually inspect BOTH the 2× PNG and `.thumb.png` against the 10-point scorecard in [references/art-direction-and-critique.md](./references/art-direction-and-critique.md) (Concept, 1-Second Glanceability, Scale Contrast, Micro-Typography, Color Harmony, Photo Cohesion, Tactile Craft, Spatial Balance, Portrait Clarity, Print Hygiene). Any criterion under `8.5/10` triggers a focused polish pass.

8. **Continuous Self-Enhancement Loop**

   Whenever a visual audit or user critique reveals a craft flaw in a generated poster (for example: wrong font voice, over-bloomed portraits, colliding text/image zones, flat 3D reflections, or unnecessary clutter):

   - Fix the poster and re-verify the 2× PNG and 20% thumbnail.
   - Immediately distill the root cause into a durable rule inside the matching guide (`references/typography-and-font-selection.md`, `references/blur-and-distortion-fx.md`, `references/3d-typography-craft.md`, `references/playbooks/`, or `SKILL.md` Gotchas) so the skill continuously improves and never repeats the same mistake.

## Examples

Showcase reference implementations live in `examples/`:

- [01-filipino-food-menu.html](./examples/01-filipino-food-menu.html) — Filipino Culinary Risograph & Masking (Photo-Masked Display Type, BiRefNet 2.5D Dish Cutouts, Torn-Paper Split & Woven Paper Textures)
- [02-monolith-architecture-exhibition.html](./examples/02-monolith-architecture-exhibition.html) — Brutalist Architecture & Real Fluted Glass Refraction (BiRefNet 2.5D Interlock, Canvas Cylindrical Glass Lens + Prism Dispersion & Swiss Museum Grid)
- [03-pulse-live-tour.html](./examples/03-pulse-live-tour.html) — Zero-Image 3D Liquid-Chrome Electronic Tour (Three.js PBR Sculpture & 3D Typography, Canvas Slit-Scan Backdrop & Swiss Nightlife Grid)
- [04-m3-analog-camera-ad.html](./examples/04-m3-analog-camera-ad.html) — Swiss Industrial Hardware Launch Ad (BiRefNet Vintage Camera Cutout, 3-Layer Studio Grounding & Technical Blueprint Callouts)
- [05-kuro-ramen-hybrid-campaign.html](./examples/05-kuro-ramen-hybrid-campaign.html) — Hybrid 2.5D Interlock & 4-Format Campaign Pack (`KURO MENYA` — Text-Free AI Plate + Same-Plate BiRefNet Cutout, Code-Rendered `Shippori Mincho` + `Space Grotesk` Type & Native `3:4` / `9:16` / `1:1` / `16:9` Reflow)

## Gotchas

- **Template Cloning (Same Skeleton, Different Colors)**: Unless the user explicitly asks for a matching billboarding series, NEVER reuse the previous poster's layout skeleton, element positions, or motif stack. Change the composition archetype, paper stock, typography voice, and framing devices so every poster feels genuinely original.
- **AI-Slop & SaaS-UI Tropes**: Never build posters that look like dark-mode web landing pages — ban glowing "live status dots" (`●`) beside locations/headers, clickable-looking web CTA buttons with arrow icons, SaaS `01 / 02 / 03` feature rows, corny `SYS.QA //` HUD pills, and vague AI hype slogans (*"Built to Dominate"*). Also never paste a lighting-mismatched or redundant product cutout on top of a photo that already shows that hardware. See the Anti-AI-Slop section in [references/art-direction-and-critique.md](./references/art-direction-and-critique.md).
- **Fake "Design Garnish" & Stiff Boxiness**: Never pad a poster with invented codes (`FIG.01`, `CAT. DND-010`, `INK 02`, `LP 10`, `ELEV. //`, bogus coordinates), compulsive `//` separators, or decorative fake barcodes; never scatter tiny filler squares (`■`) or interior crosshair/registration circles (`⊕`) inside the artwork (registration marks belong only outside the trim line in `--bleed`); avoid trapping every photo, halftone, and text block inside rigid `2px` box cages — let open margins, organic edges, overlapping cutouts, and soft tonal transitions breathe; and never render chunky `10px+` polka-dot halftones — use fine micro-stipple pitch (`2.5px–4.5px`) fading softly into the paper stock. See Section 4 of [references/art-direction-and-critique.md](./references/art-direction-and-critique.md).
- **Horror Vacui (Fear of Empty Space)**: Filling quiet margins with floating 3D rings, particles, dashed circles, tilted stickers, or filler shapes makes a poster look immediately amateur/AI-generated. Protect negative space fiercely.
- **Horizontal-Hairline Sandwich Fatigue**: Never default to identical top-and-bottom horizontal divider lines framing a centered subject. Break symmetry with asymmetric crops, vertical edge indices, masked display typography, or diagonal tension.
- **Dry Lone-Object 3D Void**: Never leave a single Three.js object floating alone on a blank flat background. Build a 3-plane emotional world (blurred atmospheric background + supporting midground props/plinths + soft foreground DOF bokeh + optical blur/masking/halation).
- **Additive Clutter Creep (Prune Before Adding)**: Across multi-turn revisions, never keep piling unrelated micro-stickers, floating rings, or noisy filler on top of old elements. Keep every supporting prop strictly story-relevant inside the 3-plane world and prune lower-value shapes whenever you add a stronger focal element so the layout stays clean, breathable, and intentionally arranged.
- **Gimmicky 3D Over Photography**: Never slap procedural 3D shapes or glowing orbs behind a real photograph. Photography demands honest editorial restraint.
- **Wrong Font Voice**: Putting quirky indie-cafe serifs (`Fraunces`) or tech monospace (`IBM Plex Mono`) on cultural/culinary/luxury subjects ruins credibility instantly. Always check [references/typography-and-font-selection.md](./references/typography-and-font-selection.md).
- **Information Overload**: Cramming paragraphs, multiple competing offers, and extra badges destroys poster impact. Move long details to a link or QR code.
- **AI-Baked Text in Hybrid Mode**: In Mode C, never let an image generator render typography, numbers, prices, watermarks, or brand logos. Generate strictly text-free plates with explicit reserved negative space, and render 100% of typography and logos in crisp HTML/CSS/SVG code.
- **Letterboxed Campaigns**: Never deliver padded or stretched aspect-ratio resizes for multi-format briefs. Always author native `html[data-format="..."]` CSS reflow rules (including `9:16` UI safe zones and `16:9` horizontal asymmetric splits) and verify `NATIVE REFLOW` with `scripts/export-campaign.mjs --audit`.
- **Equal-Weight Hierarchy**: Making the headline, subtitle, and details similar sizes gives the eye nowhere to land. Push scale ratios aggressively (3x to 6x between display and body).
