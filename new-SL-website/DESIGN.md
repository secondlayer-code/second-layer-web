# Second Layer design system

Direction: **violet and lime, bold and playful**. The references were a purple and neon NFT-marketplace concept and Lavender's colour-block layout. From them we take:
- a purple base
- neon lime actions
- black outlines
- a black starburst behind one headline word
- a pink badge
- crossing marquee bands
- a wavy text ribbon
- colour-block panels
- a giant footer wordmark

The Second Layer twist: **every object has a second layer.** Cards, buttons and the logo sit on a hard black offset shadow, so the brand name is visible in every component.

Never invent reviews, client logos or numbers. Sample work is always labelled as a sample and never names a real business.

## Colour

| Token | Value | Role |
|---|---|---|
| `--violet` | `#6A4CE0` | Header, hero, page heads, purple sections, CTA band |
| `--lime` | `#E4FF3A` | Primary buttons (black text), tags, ticks, current nav item |
| `--ink` | `#111111` | Text on light colours, every outline and hard shadow, footer |
| `--sky` | `#5CC8FA` | Panel colour: Websites |
| `--pink` | `#FFA6C9` | Panel colour: Booking; starburst badges |
| `--lav` | `#C9B8FF` | Panel colour: Google profile |
| `--tint` | `#F3EFFF` | Light alternate sections |
| `--on-violet` | `#ECE7FF` | Body text on violet |

Automation uses lime as its panel colour. White text on violet passes AA contrast. Never put lime text on white.

## Type

- Headings: **Bricolage Grotesque** 800, letter spacing -0.035em.
- Body: **Manrope** 500–800.
- Wordmark: Archivo Black (logo text and the outlined footer word).

## Accents (use sparingly)

- `.burst`: a black starburst behind one word, at most once per page, in the h1.
- `.mark`: a lime underline highlight in h2s; on violet it becomes lime text.
- `.tag`: a lime `#HASHTAG` label, slightly rotated, above section headings.
- `.badge`: a pink starburst sticker, one per view.

## Shape and depth

- Outline: 2px ink (3px on large cards).
- Shadow: always hard and never blurred: buttons `0 4px 0`, cards `6px 6px 0`, hero card `10px 10px 0`.
- Radius: buttons 12px, cards 24px, panels 32px.

## Logo

Two stacked tiles: a lime "S" on top of a violet "L", each with a black outline and hard shadow. Files:
- `assets/img/logo-light.svg` (the full mark)
- `favicon.svg` (the S tile only)
- PNG icons, plus `favicon.ico` with 16, 32 and 48 px images.

## Phones: one thing per screen

Services, pricing plans and sample projects use the swipe deck (`[data-deck]`). On phones each card fills exactly one screen, together with its arrows, dots and counter. Keep each card to about 6 short lines; the page checks were done at 375×812.

## Motion

Marquee bands, the ribbon, the starburst pop-in, the badge wobble and fade-ups all stop when the visitor has reduced motion turned on.
