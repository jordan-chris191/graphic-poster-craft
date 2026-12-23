# Senior Art Direction, Visual Concept, and 10-Point Jury Critique

Technique alone produces competent decoration; **concept, spatial tension, and disciplined subtraction** produce senior gallery-grade graphic posters. Use this guide *before* writing HTML/CSS and *during* visual QA.

---

## 0. Pre-Design Online Inspiration & Reference Research

Before committing to a layout skeleton, palette, or code, ground every poster in real-world contemporary and archival graphic design craft. Run **1–2 targeted web searches (`search_web`)** for editorial or agency posters in the exact domain and aesthetic of the brief.

### Targeted Search Query Patterns

Pair **subject/domain + poster format + curated design archive** so results return museum- and agency-grade print work rather than generic marketplace templates:

| Formula | Example Query |
| :--- | :--- |
| `<domain> + poster design + Behance` | `"automotive campaign graphic poster design Behance"`, `"specialty coffee food poster design Behance"`, `"indie concert music poster Behance"` |
| `<style> + editorial print campaign typography` | `"Swiss brutalist editorial print campaign typography"`, `"Japanese minimalist exhibition poster typography"` |
| `<niche> + poster layout + Are.na OR Graphis` | `"architecture lecture poster layout Are.na OR Graphis"`, `"botanical gin poster layout Are.na OR Graphis"` |
| `<domain/medium> + curated archive` | `"<domain> poster" site:typographicposters.com OR "It's Nice That" OR "Print Magazine"` |

### 4-Lens Reference Extraction

When scanning results, distill **2–3 concrete art-direction takeaways** across these four lenses instead of hunting for a layout to imitate:

1. **Composition & Eye-Path:** Note asymmetric off-center crops, diagonal tension axes, vertical rotated edge indices, split-frame masking, or unexpected margin ratios.
2. **Typographic Attitude:** Note condensed grotesque vs. editorial serif voice, tight display tracking/leading, aggressive scale contrast, and kinetic or edge-bleeding placement.
3. **Lighting, Mood & Depth:** Note chiaroscuro shadow balance, 3-plane supporting worlds around the hero, optical blur/halation cues, and disciplined color restraint.
4. **Tactile Print/Digital Finish:** Note authentic paper stock, film grain, risograph halftones, glass refraction, metallic foil, or wet-ink overprint cues.

### Synthesis-Over-Cloning Rule

Distill structural, typographic, and lighting **principles** from **2–3 distinct references** and synthesize them into a fresh, original composition tailored to the user's subject, copy, and aspect ratio. Never replicate a single reference poster verbatim (1:1 skeleton, motif stack, or color lift).

### When to Skip

Skip online inspiration research only when:
- The user has already attached explicit inspiration or reference poster image(s) to match.
- The user explicitly requested a matching billboarding variant of an existing poster.
- The environment is offline without web search access.

---

## 0.4. Clarification Gate Templates (Step 1.5 Intake)

Use **one compact, plain-English message** (3–5 short questions, under ~10 lines) so the user can reply in shorthand before any HTML/CSS/SVG, script, or image generation runs. Never ask non-designers for font names, hex codes, grids, blend modes, or SVG filters.

### Example 1 — Event / Hackathon Brief *(missing date/venue/visual hook)*

> Before I build this, quick check so I get it right on the first try:
> 1. **Exact text:** What headline, org name, date, time, venue, and price/registration note should appear? (Anything you skip I'll leave off—no placeholders.)
> 2. **Visual vibe:** **A:** Macro lizard stalking a bug dissolving into terminal text · **B:** Moody overhead coder desk with harsh green spotlight · **C:** Bold giant typography with subtle code-grid grain.
> 3. **Format:** **A:** 3:4 print/feed · **B:** 4:5 IG post · **C:** 9:16 Story/Reel · **D:** 16:9 banner · **E:** full campaign pack.
> 4. **Assets & colors:** Any logo/photo to include, locked colors, or anything to avoid?
> *(Reply shorthand like: `"A, Oct 24 @ CAS AVR, Free, 3:4, no logo, green + black only"`—or say `"you decide"`.)*

### Example 2 — Product / Cafe / Shop Brief *(missing photo/price/format)*

> Quick check before I start designing:
> 1. **Exact copy:** Brand name, main offer/headline, price, hours/location, or social handle to include? (Skip anything you want left off.)
> 2. **Photo or scratch:** Are you sharing a product/food photo or logo, or should I create the hero visual from scratch?
> 3. **Mood:** **A:** Warm sunlit natural craft · **B:** Moody dark studio luxury · **C:** Bright playful pop-up promo.
> 4. **Format:** **A:** 3:4 print/feed · **B:** 4:5 IG post · **C:** 9:16 Story/Reel · **D:** 16:9 banner · **E:** full campaign pack.
> *(Short reply is fine—or `"surprise me"` to skip.)*

### Ambiguity Translator (For Vague Phrases & Revisions)

When a user drops a subjective phrase, ask **one quick either/or plain-English question** instead of guessing blindly:

| Vague User Phrase | Quick 2-Option Plain-English Question |
| :--- | :--- |
| *"make it pop"* | *"More **A:** stronger color/contrast on the headline & main subject, or **B:** bigger dramatic scale & spotlighting?"* |
| *"more complex"* | *"More **A:** richer background/supporting objects in the scene, or **B:** heavier texture, lighting, and optical effects?"* |
| *"minimal / clean"* | *"More **A:** airy light gallery-poster stillness, or **B:** stark dark high-contrast quiet space?"* |
| *"better typography"* | *"Lean **A:** taller, bolder punch-you-in-the-face headline, or **B:** refined editorial/magazine elegance?"* |
| *"retro"* | *"Which era—**A:** worn 70s/80s warm faded film & newsprint, or **B:** bold 90s/Y2K glossy flash & chrome?"* |

---

## 0.5. Senior Art Director Prompt Fine-Tuning (Client-to-Studio Translation)

Assume the user has **zero graphic design training**. Most people know the *feeling* they want or what they are promoting, not how to write a design brief. Your job is to act as their **Senior Art Director** — taking a casual, one-sentence idea and silently upgrading it into a complete, studio-ready creative brief *before* generating any artwork, AI plate, or code.

- **Don't push design decisions back on the client.** Never ask the user to choose fonts, grids, lighting angles, depth planes, color ratios, or print textures. Make the strongest editorial choice yourself using your Step 1 research. (Only ask quick, plain-English questions when real-world *facts* are missing, such as date, price, address, or brand name.)
- **Translate feelings into craft.** Map everyday words (*"cool"*, *"clean"*, *"luxury"*, *"cozy"*, *"edgy"*, *"bold"*) into concrete composition, lighting, color balance, typography voice, and tactile materiality.
- **Tighten the copy.** Rewrite wordy requests or hype clichés into a sharp 2 to 6 word headline, brief supporting context, and one clear detail or action.

### Before → After Prompt Fine-Tuning Table

| Casual Client Prompt | Plain-English Direction | Upgraded Senior Art Director Brief |
| :--- | :--- | :--- |
| *"make me a ramen poster"* | Warm, appetizing, late-night Tokyo craft that makes you crave a bowl immediately. | **Headline:** `MIDNIGHT BROTH` (or brand name) + 1 short line for hours/location. **Visual Hook & 3-Plane World:** Dark charred-cedar tavern mood; blurred warm noren curtain and rising backlit steam behind, razor-sharp ceramic bowl with glistening amber broth, ajitama egg, and lifted noodles in the midground, soft blurred chopsticks edge in the foreground. **Lighting & Finish:** Warm tungsten side-light against deep charcoal shadow (60% warm charcoal, 30% aged cream paper/ink, 10% rich chili-amber accent), fine matte film grain, expressive Japanese editorial serif paired with a clean modern sans. **Mode:** Mode C text-free AI plate + code-rendered type (or Mode A if real food photos are provided). |
| *"gaming pc poster for my fb page"* | Sharp, trustworthy custom-build look that feels like real craftsmanship, not a cheesy neon ad. | **Headline:** `CUSTOM GAMING PCS` + clean supporting line (*"Built to spec · Local warranty"*) and plain contact handle/address (no fake buttons or status dots). **Visual Hook & 3-Plane World:** Low-key studio workshop vibe; dark softly blurred steel-and-glass backdrop with subtle light streak, razor-sharp angled glass tower hero showing clean cable routing flanked by matte anodized heatsink and braided cable detail, soft out-of-focus foreground glass reflection. **Lighting & Finish:** Crisp cool rim-light with controlled single accent hue (60% deep matte graphite, 30% brushed silver/off-white ink, 10% electric copper or ice-blue accent), subtle satin print texture, tight industrial grotesque headline paired with clean tabular-number spec line. **Mode:** Mode A real shop photo or Mode C clean text-free hero plate + crisp code-rendered copy at `4:5` / `3:4` Facebook feed format. |
| *"kanye donda brutalist poster"* | Stark, monumental, quiet, and slightly unsettling — heavy silence that commands attention. | **Headline:** Minimal uppercase `DONDA` + sparse factual date/venue/album line tucked cleanly along an outer margin. **Visual Hook & 3-Plane World:** Chiaroscuro stillness (*Ma*) with 50%+ quiet black-charcoal space; textured concrete/plaster atmospheric wash behind, a stark off-center architectural silhouette or sculptural monolith caught in one harsh overhead shaft of light, faint soft grain/vignette foreground veil pulling the eye inward. **Lighting & Finish:** Near-monochrome matte lift (60% washed obsidian charcoal, 30% raw stone gray, 10% bone-white ink), subtle archival newsprint grain and harsh directional shadow, severe condensed brutalist sans paired with tiny understated editorial caption type. **Mode:** Mode B pure-code sculptural/typographic composition or Mode C text-free monumental chiaroscuro plate + code-rendered type. |

### Plain-English Client Rule

When sharing your planned direction, asking a clarifying question, or presenting the finished poster to the user, **speak like a friendly, confident Senior Art Director talking to a business owner or creator — never like a textbook or developer console.**

- **Talk about:** *mood, main focus, warmth vs. coolness, breathing room, how easy it is to read at a glance, and the paper/print feel* (for example: *"I darkened the background so the glowing bowl pops first, kept the title big and clean in the quiet top corner so it reads in one second on a phone, and gave it a soft matte paper finish instead of a glossy digital look."*).
- **Save for internal execution (unless the user asks):** CSS/HTML/SVG mechanics, `oklch()`, `feColorMatrix`, `background-clip`, CDP export flags, BiRefNet matting, tracking/leading numbers, and `tabular-nums`.

---

## 1. The One-Idea Concept Framework (Before Touching Code)

Every memorable poster starts with **one sharp visual hook** that makes the viewer pause in under one second. Choose one conceptual mechanism before selecting colors or effects:

| Mechanism | How It Works | Example Application |
| :--- | :--- | :--- |
| **Material Interruption** | Slice or refract the subject through an unexpected physical medium. | Brutalist concrete tower refracted through a real 26mm fluted architectural glass column (`02-monolith-architecture-exhibition.html`). |
| **Typographic Physicality** | Treat the headline itself as a window, sculpture, or physical object interacting with the hero. | Giant `KUSINA` display letters photo-masked with golden Kare-Kare while a BiRefNet sizzling cast-iron skillet overlaps in 2.5D (`01-filipino-food-menu.html`). |
| **Scale Inversion** | Blow up one tiny detail (a dial, a single numeral, a citrus slice, a letterform) to monumental architectural scale. | Giant `M3` model numeral counterbalancing a precision-lit 35mm rangefinder (`04-m3-analog-camera-ad.html`). |
| **Chiaroscuro Silence (*Ma*)** | Let 45%+ quiet darkness or warm blank stock frame one razor-sharp focal tension point. | Obsidian sky holding crisp curatorial serif typography at 21:1 contrast above a concrete peak. |
| **Kinetic / Optical Energy** | Imply sound, speed, or heat through directional streaks, rising steam, or iridescent studio reflections. | Three.js liquid-chrome harmonic knot hovering over slit-scan light streaks (`03-pulse-live-tour.html`). |
| **Visual Wit / Juxtaposition** | Pair two contrasting worlds (e.g., analog 1954 brass mechanics vs. Swiss vector tolerance callouts, or classical typography vs. raw hand-torn risograph splits). | Precision Swiss blueprint vectors pinning exact mechanical points on a warm vintage camera. |

---

## 2. Spatial Zone Blueprint & Eye-Path Engineering

Map the `1080 × 1440` canvas into three deliberate weight zones before coding:

1. **Primary Focal Zone (`55%–65%` visual weight):** One unmistakable silhouette, photograph, or 3D sculpture. Never split primary focus across two equal-sized subjects fighting for dominance.
2. **Quiet Counterweight (`25%–35%` visual weight):** Intentional negative space (textured sky, paper stock, or tonal shadow) that gives the eye a landing pad for display typography and curatorial copy.
3. **Anchor & Logistics Margin (`10%–15%` visual weight):** Locked strictly to gridlines (top institutional/index strip, bottom 3-column metadata or CTA bar).

### Four Proven Eye-Path Vectors
- **Diagonal Tension (`↘` or `↙`):** Hero anchored bottom-right or top-right; headline and counterweight lock upper-left/bottom-left. Creates instant kinetic movement.
- **Central Monolith (`↓`):** Towering vertical centerpiece anchored bottom-center with tucked backdrop type behind its apex and balanced quiet flanks.
- **Asymmetric Split (`|` or `/`)**: Organic torn-paper or razor-sharp Swiss diagonal dividing two contrasting color worlds so the eye zig-zags intentionally from Dish/Item 01 -> 02 -> 03.
- **Poster-in-Poster Gallery Frame (`□`):** Generous `72px–96px` matte museum border compressing all visual drama inside a tight central window.

---

## 3. The 10-Point Senior Art Director Jury Scorecard

Before shipping any poster, score the rendered **2× PNG** AND **20% Thumbnail** strictly on all 10 criteria. Any score below **8.5 / 10** requires a targeted polish pass before delivery:

| # | Criterion | Senior Bar (9–10 / 10) | Instant Fail Trigger |
| :--- | :--- | :--- | :--- |
| **1** | **Concept & Hook** | One clear, memorable visual idea registers immediately. | Generic 3-card template, disconnected clipart, or a dry lone centered object between top/bottom horizontal hairlines (instant downgrade `< 8.0 / 10`). |
| **2** | **1-Second Glanceability** | Headline + hero silhouette read cleanly at `20%` thumbnail scale. | Muddy silhouette or illegible title when squinted. |
| **3** | **Scale Contrast & Hierarchy** | Aggressive `3:1` to `6:1` ratio between display, subhead, and metadata. | Equal-weight boxes where everything shouts at once. |
| **4** | **Micro-Typography Craft** | Culturally authentic 2-font pairing, tight display leading, clean rag, zero orphans, `tabular-nums`, zero em dashes (`—`). | System font fallback, awkward 1-word orphan wrap, wrong cultural voice, or em dashes. |
| **5** | **Color Harmony (60-30-10)** | Disciplined 2–3 color system with warm/cool neutral cohesion and WCAG legibility. | Muddy midtones, neon clutter, or low-contrast text over photos. |
| **6** | **Photo Harmonization & Cutouts** | Mismatched photos color-graded into one world; hair/object BiRefNet cutouts have smooth edges and zero background slivers. | Raw ungraded snapshots, jagged polygon edges, or exposed flat bottom/side crop lines floating in mid-air. |
| **7** | **Tactile Materiality & Depth** | Authentic surface texture (woven paper, riso halftones, fluted glass, film grain, 3-layer studio shadows) and 3-plane cinematic depth. | Flat sterile CSS boxes, ungrounded floating cutouts, or a dry lone centered object framed by top/bottom horizontal hairlines (instant downgrade `< 8.0 / 10`). |
| **8** | **Spatial Balance & Subtraction** | Negative space breathes; zero additive clutter creep; zero accidental element collisions. | Crowded corners, 4+ competing 3D toys, or text kissing edges. |
| **9** | **Portrait / Subject Clarity** | Human faces and hero products stay crisp and natural; bloom/glitter strictly masked off skin. | Over-bloomed glowing faces or glitter specks landing on skin. |
| **10** | **Technical & Print Hygiene** | `scripts/audit-poster.mjs` passes with 0 errors; crisp 2× retina export (`2160×2880`); pre-press bleed ready when needed. | Clipped descenders, broken images, or unverified HTML. |

---

## 4. Anti-AI-Slop & Anti-SaaS-Trope Prohibition

Print and social posters must read like **authentic graphic design** (Photoshop / Illustrator / InDesign), NEVER like a dark-mode Tailwind SaaS landing page screenshot or clumsy Photoshop composite. Strictly eliminate these tells before shipping:

- **No Glowing "Live Status Dots":** Never place a glowing cyan/green pulse dot (`●`) next to a city name, date, or kicker on a poster. Use plain typographic alignment and spacing instead.
- **No Web UI Buttons or Boxed Arrow Icons:** Posters are not clickable web pages. Replace web pill buttons (`[ MESSAGE US [->] ]`) with bold typographic closing lockups, editorial rules, or physical print stamps/coupons.
- **No SaaS `01 / 02 / 03` Feature Columns or Corny HUD Pills:** Avoid numbered 3-column landing-page feature rows (`01 ... 02 ... 03 ...`), generic `SYS.QA // 100% VERIFIED` cyber-jargon pills, and glowing circuit-trace node backgrounds. Use clean hairline index strips or pure editorial typography.
- **No Redundant or Lighting-Mismatched Cutouts:** Never slap a flatly lit studio cutout (e.g., a loose GPU shot under white studio softboxes) on top of a moody dark-lit scene that already contains that hardware. Only composite cutouts when their **key-light direction, shadow hardness, color temperature, and narrative role** genuinely belong to the same physical world.
- **No Fake "Archive/Tech" Garnish, Double-Slash Spam (`//`), or Decorative Barcodes:** Never invent random filler letters, numbers, or codes (`FIG.01`, `CAT. DND-010`, `INK 02`, `LP 10`, `ELEV. //`, bogus coordinates), compulsive double slashes (`//`), or decorative fake barcodes to make a layout look "designed." Include catalog numbers, coordinates, or barcodes *only* when they are real, brief-supplied information.
- **No Decorative Corner Micro-Squares (`■`) or Interior Crosshair/Registration Circles (`⊕`):** Stop scattering tiny random red/black squares (`■`) or crosshair/registration symbols (`⊕`) inside the poster canvas as visual filler. Pre-press registration marks and bullseyes belong *exclusively* outside the trim line in `--bleed` exports, never as interior decoration.
- **No Stiff Box-Prison Geometry:** Avoid rigid, overly geometric layouts where every photo, halftone, and text block is trapped inside `2px` bordered rectangular cages. Break boxed monotony with open margins, organic edges, overlapping cutouts, and soft tonal transitions so elements and negative space breathe naturally.
- **Fine Micro-Stipple Halftones Only (Never Chunky Polka Dots):** Never render coarse polka-dot halftones (`10px+` giant dots) or trap halftones inside hard rectangular borders. Authentic print halftones use a fine micro-stipple pitch (`2.5px–4.5px`) fading softly into the paper stock.
- **No Generic AI Copywriting Clichés:** Replace hollow hype headlines (*"Built to Dominate"*, *"Elevate Your Experience"*, *"Unleash the Future"*) with concrete, direct commercial clarity (*"Custom Gaming PCs"*, *"Hand-Pulled Ramen"*, *"Same-Day Fold & Press"*).

---

## 5. Emotional Depth, Multi-Object Worlds, and Breaking the Horizontal-Hairline Cliché

Technical cleanliness without atmosphere produces sterile catalog packshots. Give every poster tactile emotion, lived-in world-building, and distinctive framing:

- **Ban the "Horizontal-Hairline Sandwich" Default:** Never default to *"top horizontal rule -> centered hero -> bottom horizontal rule"*. That skeleton makes posters feel templated and robotic across consecutive outputs. Actively rotate structural framing:
  - Asymmetric off-center hero crops that break one or two edges
  - Edge-bleeding sculptural display typography framing the subject
  - Vertical rotated side indices locked to the left or right spine
  - Diagonal tension splits or tilted horizon axes
  - Split-plane typographic/image masking
  - Quiet floating corner anchors with open opposite margins

- **3-Plane Cinematic Depth (No Dry Lone-Object Voids):** A lone centered 3D object or cutout on a blank flat background feels 1-dimensional, dry, and emotionally empty. Stage every hero subject (3D or photo) inside a physical world built across three deliberate depth planes:
  1. **Background Atmospheric Plane (soft blur / bokeh):** Architectural light gobos, botanical shadow silhouettes, distant blurred supporting forms, or atmospheric color gradients that establish emotional mood and temperature.
  2. **Midground Hero & Supporting World (razor sharp):** The primary hero paired with **2–5 story-relevant supporting elements** (raw ingredients, stone plinths, glass prisms, material fragments, hardware components) that explain the subject's materiality, origin, and story.
  3. **Foreground Depth-of-Field Plane (`filter: blur(8px–14px)`):** Soft out-of-focus foreground framing cues (lens bokeh, edge leaf or glass flare, drifting atmospheric particles) that deliver genuine 85mm `f/1.4` cinema depth.

- **Purposeful Optical & Graphic Effects:** Actively pair composition with expressive optical craft from [references/blur-and-distortion-fx.md](./blur-and-distortion-fx.md) and [references/textures-filters-lighting.md](./textures-filters-lighting.md) — typographic photo/gradient masking (`background-clip: text` / SVG `<mask>`), selective depth-of-field blur, Pro-Mist highlight halation, fluted glass refraction, or shadow gobo lighting. Every effect must deepen the emotional story and tactile realism rather than decorating a flat surface.
