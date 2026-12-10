---
name: theming
description: Change or add ASH To-Do visuals per theme (HUD helmet vs explorer Mango, or a new theme) without breaking layout parity - faces on the 72x84 grid, frames behind shared content, CSS scoped by data-theme, original art only. Use for any face, panel-look, colour, font or animation work.
---

# Theming

Rules: [ADR 0009](../../../docs/decisions/0009-themes-are-a-skin.md), [ADR 0010](../../../docs/decisions/0010-original-characters.md), [ADR 0014](../../../docs/decisions/0014-bundled-fonts.md).

## How themes work

- `THEME` and `DEFAULT_THEME` in `src/shared/constants.js`. Main (`theme.js`) owns the current theme in memory. `useTheme()` sets `<html data-theme="hud|explorer">`.
- **Faces:** `components/helmet/Face.jsx` → `HelmetSvg.jsx` / `MonkeySvg.jsx`.
- **Panel frame:** `components/hud/HudPanel.jsx` → `HudFrame.jsx` / `MapFrame.jsx`, drawn behind the same content.
- **Styles:**
  - HUD is the base (`tokens.css`, `global.css`, component CSS).
  - `styles/explorer.css` loads **last** and overrides under `[data-theme='explorer']`.
  - The speech cloud uses `.bubble[data-theme='hud']` in `bubble/bubble.css`.

## Rules

1. **Same geometry in every theme.** Theme CSS changes colours, fonts, textures, fills, shadows and animations only. No width, height, padding, margin, font-size or line-height changes that move layout (we once shipped a 1 px drift from 13 px labels).
2. **Faces use `viewBox="0 0 72 84"`** and keep the top of the head plain (the three status badges sit over it). Prefix gradient and filter ids per face (`mg-` for Mango) so they're unique on the page.
3. **Style the small header face** with `.hud-mini svg`, not a face-specific class.
4. **Name animated parts with classes** (`mango-eyes`, `mango-mouth`, `helmet-visor`) and animate them in `helmet.css`. Add every new animation to the `prefers-reduced-motion: reduce` block.
5. Stacked animations on the same property: list the temporary one **last** so it wins while running, and the idle one resumes after (see `.speaking .helmet-visor`).
6. Fills behind form controls must be opaque in the map theme (the art behind them showed through once).
7. **Original art only.** Draft 2–3 original options as an HTML page with the real fonts, screenshot them, and let the requester pick.
8. New fonts: a `@fontsource/*` package in `devDependencies`, import only the weights used, and credit it in the README.

## Adding a third theme (checklist)

- [ ] A value in `THEME`; the toggle and tray label logic (`Helmet.jsx`, `tray.js`) handle more than two themes
- [ ] A face on the 72 × 84 grid, added to `Face.jsx`
- [ ] A frame component, added to `HudPanel.jsx`
- [ ] `styles/<theme>.css`, fully scoped, imported in `main.jsx` after `explorer.css`
- [ ] A speech-cloud look in `bubble/Bubble.jsx` (path) and `bubble.css`
- [ ] Layout parity check in both views (`test-in-app` skill) and screenshots of each
- [ ] README, `docs/history.md`, an ADR if any rule changes
