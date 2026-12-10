# 0009. Themes are a skin: main-owned, same grid, scoped CSS

- **Status:** Accepted
- **Date:** 2026-12-10

## Context
The requirement for the explorer theme: switch the face to a monkey and the panel to an old-paper map, while size, layout and features stay exactly the same.

## Decision
- `THEME = { HUD: 'hud', EXPLORER: 'explorer' }`. `theme.js` in main owns it in memory, with `DEFAULT_THEME = EXPLORER` (Mango) at every launch. Pages get `theme:get/set/changed`, and `useTheme` sets `<html data-theme>`.
- Faces: `Face.jsx` picks `HelmetSvg` or `MonkeySvg`. **Both are drawn on the 72 × 84 grid** and keep the top of the head plain for the badges. SVG ids are prefixed per face (`mg-` for Mango).
- Panel: `HudPanel` renders `HudFrame` or `MapFrame` behind the **same** content.
- `styles/explorer.css` loads last, scopes every rule to `[data-theme='explorer']`, and changes **only colours, fonts, textures and fills**, never sizes, spacing or layout.
- New windows follow the theme too (the speech cloud gets `theme` in its URL and listens for `theme:changed`).

## Consequences
- Adding a theme means: a face on the same grid, a frame component, a scoped stylesheet, and a value in `THEME`. See the [theming skill](../../.claude/skills/theming/SKILL.md).
- Check layout geometry in both themes; a 1 px difference counts as a bug.
