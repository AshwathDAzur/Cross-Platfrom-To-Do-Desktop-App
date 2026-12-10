# 0005. Main moves the window during a drag

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
The face must be both clickable (expand) and draggable. CSS `-webkit-app-region: drag` swallows clicks, and moving the window from page mouse events drifts on mixed-DPI screens.

## Decision
- `useWindowDrag`: a press becomes a drag after moving **4 px**, and the click that ends a drag is swallowed. The page then sends `DRAG_START` / `DRAG_END`.
- `drag.js` reads `screen.getCursorScreenPoint()` about every 16 ms and calls `setBounds` with a fixed width and height (avoiding a Windows growth bug).
- The position is saved on drag end. Other windows follow through `widget.on('move')` (the speech cloud does).

## Consequences
- Any new draggable element uses `useWindowDrag`, with `ignore: 'button'` so its child buttons still click.
