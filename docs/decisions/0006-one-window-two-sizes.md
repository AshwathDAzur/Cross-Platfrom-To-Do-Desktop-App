# 0006. One widget window that resizes between face and panel

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
A large transparent window would block clicks on the desktop around the small face.

## Decision
- Collapsed is 104 × 124; expanded is 320 × 440 (panel plus an 8 px glow margin). Sizes are in `SIZES`.
- Expanding grows away from the nearest screen edges and is clamped to the work area. Collapsing returns the face to where it was, or to the panel's anchor corner if the panel was dragged.
- `App.jsx` sequences it: hide the face, then `await setMode(...)`, then animate the panel in. The page never animates while the window is being resized.

## Consequences
- Extra floating UI (like the speech cloud) goes in a separate small window, not a bigger widget window ([ADR 0012](0012-speech-cloud-window.md)).
