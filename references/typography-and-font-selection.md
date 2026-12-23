# Evidence-Based Poster Typography & Font Pairing System

Typography carries 50% of a poster's emotional signal. Ground every font decision in **empirical vision science, neuroscience, and real-world design network data**—never guesswork or trends.

---

## 1. Five Research-Backed Hard Rules (Check Before Picking Any Font)

1. **The 2-Font / "One Diva Per Page" Cap (*Nature Scientific Reports*, 2024; *Fonts In Use*):**
   - Default to **2 font families** (matching the empirical 2.05-font real-world average): **1 expressive display face** that carries the emotional voice + **1 calm, neutral grotesk, serif, or monospace** that organizes facts.
   - Never pair two loud display fonts or two nearly identical sans-serifs.
   - Only allow a **3rd font** if it is a dedicated `monospace` for technical metadata (dates, codes, specs) or part of a unified superfamily (e.g., `IBM Plex`, `Source`, `Special Gothic`).

2. **Distance Legibility Rule (*Applied Ergonomics*, Beier et al., 2021):**
   - High stroke-contrast bold fonts significantly impair letter recognition at poster-reading distances (2–3.5 m, *p* < .001) because thin hairlines visually fragment.
   - **Hard rule:** Restrict extreme high-contrast serifs (e.g., `Bodoni Moda`, `Gloock`, `Playfair Display`, `Cormorant Garamond`, Didone faces) to **massive display headlines (`>= 64px`) only**. Never set dates, venues, schedules, or subtitles (`< 28–32px`) in high-contrast hairline fonts—always use low-to-medium stroke contrast for secondary copy.

3. **Geometric Pairing Harmony:**
   - **X-Height Match (`0.90–1.10` ratio):** Match lowercase x-heights between primary and secondary faces; if a display serif has a smaller x-height than its sans partner, compensate with size.
   - **Avoid the Stroke-Contrast Uncanny Valley:** Commit either to **Harmonic Pairing** (similar stroke contrast, differential `< 0.3`, e.g., Swiss grotesk + mono) OR **High-Contrast Editorial Pairing** (differential `> 1.7`, e.g., high-contrast serif + neutral grotesk). Avoid muddy middle-ground clashes.
   - **Aggressive Scale Hierarchy:** Maintain a minimum `3.0x–6.0x` size ratio between display headline and body/metadata.

4. **Emotional Voice Alignment (Monotype / Neurons Neuroscience Research):**
   - Typeface choice shifts positive audience response by up to **13%** and confidence by up to **12%**. Match voice intentionally:
     - **Dynamic / Classic Serifs** → honesty, heritage, craft, editorial authority
     - **Humanist Sans-Serifs** (calligraphic double-story `a`/`g`) → warmth, trust, sincerity, innovation
     - **Geometric Sans-Serifs (Bold)** → clarity, reliability, architectural precision
     - **Monospace** → terminal/code authenticity, technical specs (always enforce `font-variant-numeric: tabular-nums`)

5. **Micro-Typography Hygiene:**
   - Lock to an **8px baseline grid**, apply `text-wrap: balance` on multi-line headlines to prevent orphan words, tighten tracking on large display type (`-0.02em` to `-0.04em`), and widen tracking on small uppercase metadata (`+0.08em` to `+0.18em`).
   - Always apply `font-variant-numeric: tabular-nums` on prices, hours, and dates, and avoid em dashes (`—`) in poster copy (use middots `·`, slashes `/`, or clean spacing).

---

## 2. Curated Commercial-Free Poster Pairing Table (Google Fonts + Fontshare)

Production-ready pairings mapping real agency archetypes (Helvetica / Futura / Druk) to 100% free commercial-use web/print fonts:

| Poster Domain / Style | Display (Hero) | Support / Metadata | Pairing Logic |
| :--- | :--- | :--- | :--- |
| **Swiss / Museum / Brutalist** | `Clash Grotesk` or `Archivo Black` | `Inter` or `IBM Plex Mono` | Low stroke-contrast harmony; razor-sharp distance legibility. |
| **Editorial / Luxury / Gallery** | `Gloock` or `Bodoni Moda` | `Clash Grotesk` or `Inter` | High-contrast serif voice + neutral grotesk facts ("one diva"). |
| **Tech / Hackathon / Terminal** | `Clash Display` or `Space Grotesk` | `JetBrains Mono` or `Space Mono` | Geometric precision + true monospaced `tabular-nums` specs. |
| **Music / Tour / Streetwear** | `Special Gothic Expanded One` or `Bebas Neue` | `Satoshi` or `Special Gothic` | Extreme width/scale tension (mirrors the `Druk Wide + Condensed` triplet). |
| **Food / Cafe / Warm Craft** | `Fraunces` or `Cormorant Garamond` | `Proza Libre` or `Work Sans` | Calligraphic humanist warmth + effortless menu/price scanning. |
| **Zine / Indie / Experimental** | `Bricolage Grotesque` or `Cabinet Grotesk` | `Platypi` or `IBM Plex Mono` | High personality anchored by a disciplined structural support face. |
| **Zero-Risk Editorial Classic** | `DM Serif Display` or `Libre Baskerville` | `Space Grotesk` or `Libre Franklin` | Matched optical proportions across print and digital. |

*(For bilingual CJK + Latin posters such as Japanese ramen/izakaya/editorial, match stroke character: e.g., `Shippori Mincho` or `Zen Old Mincho` with `Cormorant Garamond` / `Zen Kaku Gothic New` / `DM Sans`.)*

---

## 3. Anti-Pairings & Common Font Mistakes (Reject Immediately)

- **Two Competing Geometric Sans-Serifs:** Never pair two nearly identical sans-serifs (e.g., `Inter` + `Roboto` or `Space Grotesk` + `DM Sans`) or two loud display fonts (`Syne` + `Fraunces`).
- **Quirky Soft Serifs on Serious/Industrial Subjects:** Never use `Fraunces`, `Fredoka`, or bubbly indie serifs on industrial, hardware, cybersecurity, Japanese fine dining, or architectural posters.
- **Hairline Didone Serifs for Small Schedules/Facts:** Never set dates, times, venues, addresses, or body copy (`< 28px`) in `Bodoni Moda`, `Gloock`, `Playfair Display`, or `Cormorant Garamond`.
- **Gratuitous Developer Monospace:** Do **not** slap `IBM Plex Mono` or `JetBrains Mono` onto restaurants, weddings, cafes, or luxury fashion unless the brief explicitly warrants a receipt, spec sheet, or tech/terminal theme.
- **Default System Fallbacks:** Never ship unstyled `Arial`, `Times New Roman`, or `Roboto` on a finished poster.

---

## 4. Senior Micro-Typography Polish

- **Modular Scale (`8px` Grid):** Monumental display (`160px–290px`), section/subhead (`38px–74px`), subtitle (`24px–40px`), utility metadata (`11px–16px`, tracked `+0.08em` to `+0.18em`, `tabular-nums`).
- **Optical Margin Alignment (Hanging Edges):** Nudge oversized curved/diagonal capitals (`O`, `C`, `G`, `A`, `V`, `M`, `T`) `-0.03em` to `-0.05em` left so their *optical* left edge aligns razor-straight with body text below.
- **Manual Optical Tuning Above `96px`:** Tighten `line-height` to `0.85–0.98`, apply `font-kerning: normal; font-feature-settings: "kern" 1;`, and tune `letter-spacing` by eye (`-0.02em` to `-0.04em` on bold grotesks; `+0.04em` to `+0.12em` on refined all-caps serifs).
- **Typographic Physicality:** Use `background-clip: text` / SVG `<clipPath>` masking or curved `<textPath>` (reversing bottom-arc `sweep-flag="0"` so text reads upright).
