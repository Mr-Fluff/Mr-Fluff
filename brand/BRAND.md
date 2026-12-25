# The Mr. Fluff look

The look of my portfolio and this GitHub profile. Only those two: my other projects keep their own themes.
Values live in [tokens.json](tokens.json). The portfolio's `src/styles/tokens.css` is the original; keep them in step.

## Feel

Warm paper, ink-black type, one strong blue, and hand-made stickers with hard shadows. Friendly and
a bit playful, never glossy. Mr. Fluff (the round blue character with glasses) is the mascot and shows
up once per page, not everywhere.

## Colour

| Role | Light | Dark | Use |
|---|---|---|---|
| Paper | `#f5f2ea` | `#12141c` | Page background, with a dot grid in `dots` |
| Card | `#fffdf8` | `#1a1d28` | Cards, chips, panels |
| Ink | `#1b1e2b` | `#eef0f6` | Text, outlines, hard shadows |
| Mute | `#555a6b` | `#a5aabb` | Secondary text |
| Accent (cobalt) | `#2f43c9` | `#9aa8ff` | The one highlight per view: a key word, links, the main button |
| Tangerine | `#ff7a45` | `#ff8a5c` | Underlines, arrows, small marks |
| Sage, mustard, sky, clay | | | Sticker and card-header fills, one per item |
| Blob | `#dfe3fb` | `#1f2440` | The soft circle behind Mr. Fluff |

Rules: one accent word per heading. Pastels fill shapes; they are never text. No gradients, no purple-blue
glow, no glass.

## Type

- **Bricolage Grotesque** (display): names and headings, heavy (800), tight tracking (about -0.03em).
- **DM Sans** (body): everything else, 400 to 700.
- **Caveat** (hand): one handwritten aside per view ("Hi, I'm", "Mr. Fluff, my sidekick").

Sentence case everywhere. No all-caps labels.

## Not this

The stock "made by AI" look is out: coloured dots in pills (chips get a line icon instead), emoji in
headings, walls of shields.io badges, stats cards and streak graphs, gradient text, purple-blue glows,
glass panels, Inter, and rows of identical cards with an icon on top.

## Shape

Radius 18px for cards, pills for chips. A chip is a line icon (24px grid, 2px stroke, round joins, in the accent colour) plus a few words. 2 to 2.5px ink outlines. Hard shadow `5px 5px 0` in ink (3px for
chips). Stickers: a small chart card, a burst, a plus, a hand-drawn arrow.

## Assets

`assets/` holds the rendered images: the banner, project cards (light and dark) and `avatar.png` for
the GitHub profile picture (`avatar-white.png` and `avatar-black.png`). `fluff.png` is Mr. Fluff with a transparent background.

- `npm run fluff`: captures Mr. Fluff from the live portfolio again (after he changes there).
- `npm run render`: redraws the banner, cards and avatar from `tokens.json` and the text in `render.mjs`.

Both need `npm install` and Playwright's Chromium (`npx playwright install chromium`) once.
