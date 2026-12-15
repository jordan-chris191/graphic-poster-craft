# Typography Selection, Cultural Fit, and Anti-Slop Pairing Guide

Typography is 50% of a poster's emotional signal. A single wrong font choice—even on a great layout—immediately makes a poster look amateur or AI-generated.

---

## 1. The Four Non-Negotiable Rules

1. **Maximum Two Typefaces (One Voice + One Workhorse):** One expressive headline/display voice paired with one quiet, neutral utility font for dates, addresses, and details. (For bilingual posters such as Japanese + English, pick a matched CJK + Latin pair that shares stroke contrast and mood.)
2. **Cultural & Domain Alignment First:** Never pick a font just because it looks "trendy." Its historical and cultural voice must belong to the subject matter.
3. **Optical Size & Contrast Discipline:** Use display cuts (`Playfair Display`, `Bodoni Moda`, `Shippori Mincho`, `Anton`) at monumental scale only. Never shrink high-contrast display serifs into 14px body text—they fracture and lose legibility.
4. **Manual Optical Tuning at Poster Scale:** Auto-spacing breaks down above `96px`. Always tune `letter-spacing`, `line-height` (`0.84–0.96` for display), and optical kerning (`font-kerning: normal; font-feature-settings: "kern" 1;`).

---

## 2. Domain-to-Font Selection Matrix

Choose fonts by **subject matter and cultural voice**, not by generic templates:

| Domain / Subject | Primary Display Voice | Supporting Utility Voice | Why It Works |
| :--- | :--- | :--- | :--- |
| **Japanese Culinary / Ramen / Izakaya / Tea** | `Shippori Mincho` (700–800) or `Zen Old Mincho` (700–900) for Kanji + `Cormorant Garamond` / `Cinzel` / `Shippori Mincho` for Latin | `Zen Kaku Gothic New` or `DM Sans` (400–500) | Refined calligraphic Mincho strokes harmonize Kanji and Latin without Western bakery quirkiness. |
| **Modern Tokyo / Minimalist MUJI-Style Editorial** | `Zen Kaku Gothic New` (700–900) or `Noto Sans JP` (900) | `Inter` or `DM Sans` (400–500) | Clean, rational, architectural restraint (*Kanso* + *Ma*). |
| **Fine Dining / Wine / Luxury / Fashion** | `Cormorant Garamond` (600–700) or `Bodoni Moda` (700–900) | `Plus Jakarta Sans` or `Inter` (400) | High-contrast Didone/editorial serifs evoke elegance and restraint. |
| **Artisanal Bakery / Indie Cafe / Farmers Market** | `Fraunces` (700–900) or `Playfair Display` | `Plus Jakarta Sans` or `DM Sans` | Warm, soft-serif human craft—*only* for Western artisanal/warm indie brands. |
| **Hardware / Architecture / Developer Conf** | `Space Grotesk` (700) or `Archivo` (800) | `JetBrains Mono` or `IBM Plex Mono` | Engineered precision; monospace is justified by technical specs and serial numbers. |
| **Cinema / Nightlife / Concert / Club** | `Bebas Neue`, `Anton`, or `Oswald` (700) | `Inter` or `DM Sans` (500–600) | Tall, urgent condensed letterforms command attention from 10 feet away. |
| **Streetwear / Punk Zine / Skate** | `Syne` (800) or `Archivo Black` | `Space Mono` | Raw, loud, unapologetic tension. |
| **Art Gallery / Contemporary Exhibition** | `Instrument Serif` or `Neue Haas` / `Inter` (600–700 tight) | `Inter` (400–500) | Swiss museum neutrality lets the artwork breathe. |

---

## 3. Common Font Mistakes (Anti-Slop Blacklist)

Reject your font choice immediately if it hits any of these traps:

- **Quirky Soft Serif on Serious/Cultural Subjects:** Never use `Fraunces`, `Fredoka`, or bubbly display fonts on Japanese restaurants, luxury goods, fine dining, or architectural posters.
- **Gratuitous Developer Monospace:** Do **not** slap `IBM Plex Mono` or `JetBrains Mono` onto restaurants, cafes, galleries, or fashion posters unless the concept is explicitly a receipt, industrial spec sheet, or tech event. Use a clean humanist/grotesk sans (`DM Sans`, `Inter`, `Zen Kaku Gothic New`) instead.
- **Two Competing Display Fonts:** Never pair an expressive serif with a stylized geometric display sans (e.g., `Syne` + `Fraunces`). One font speaks loudly; the other stays invisible.
- **Unmatched CJK + Latin Weights:** When combining Japanese (`Noto Serif JP` / `Shippori Mincho`) with English, match the serif-to-serif or sans-to-sans stroke character. Mixing a brush/Mincho kanji with a chunky rounded Latin font creates instant visual friction.
- **Default System / Generic Fallbacks:** Never ship `Arial`, `Times New Roman`, or unstyled `Roboto` on a graphic poster.

---

## 4. Micro-Typography Polish Checklist

- **All-Caps Small Labels (`12px–16px`):** Open tracking to `0.14em–0.22em` and use medium weight (`500–600`) so small uppercase stays crisp.
- **Display Headlines (`96px+`):** Tighten `line-height` to `0.85–0.98`; use slight negative tracking (`-0.02em` to `-0.04em`) on grotesks, or slight positive tracking (`0.04em` to `0.12em`) on refined all-caps serifs (`Shippori Mincho`, `Cormorant Garamond`).
- **Flush-Left Alignment:** Default to flush-left ragged-right anchored to a strict vertical gridline (Swiss Style) rather than centering every block by habit.
- **Tabular Numerals:** Always apply `font-variant-numeric: tabular-nums` on prices (`¥1,180`), hours (`18:00–02:00`), and dates.
