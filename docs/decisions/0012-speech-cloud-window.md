# 0012. The speech cloud is its own window

- **Status:** Accepted
- **Date:** 2026-12-10

## Context
A reminder has to appear beside Mango as a speech bubble. The widget window is exactly face-sized ([ADR 0006](0006-one-window-two-sizes.md)).

## Decision
- `src/main/bubble.js` creates a 204 × 104 transparent, frameless, `focusable: false` window per reminder at `alwaysOnTop 'pop-up-menu'`, and destroys it on close.
- Placement: beside the widget on the side facing the screen centre (if there's room), **never overlapping** the widget, with the tail aimed at the mouth (or at the panel header when expanded). It follows `move`/`resize`, sends `bubble:side` to flip the tail, and closes when the widget hides.
- Page: `src/renderer/bubble.html` + `src/bubble/`. Data comes in the URL query. A 30 s countdown pauses on hover. The page fades out, then sends `bubble:action`. Main has a 5-minute safety close.
- Main sends `wellness:speaking` to the widget so the face animates.

## Alternatives considered
- Grow the widget window to fit the cloud: breaks drag, expand and the saved position.
- OS notifications: they don't look like Mango speaking, and look different on every OS.

## Consequences
- The renderer build has two inputs (`electron.vite.config.mjs`). Dev loads `ELECTRON_RENDERER_URL/bubble.html`; production uses `loadFile(.../bubble.html, { query })`. Test both.
