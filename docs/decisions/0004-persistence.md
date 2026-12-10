# 0004. One electron-store JSON file in a pinned userData folder

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
The app needs to save tasks, position and settings across restarts, survive crashes, and keep working after the product was renamed from `hud-todo-widget` to "ASH To-Do".

## Decision
- `electron-store` (atomic writes) with one file, `widget-data.json`. Shape: `{ schemaVersion, tasks, window, settings }`.
- `app.setPath('userData', <appData>/hud-todo-widget)` runs first in `index.js`, so the folder never moves with the product name.
- Every change is saved immediately.
- Launch-at-login is not stored; the OS is asked each time.
- The theme and the reminder schedule are deliberately **not** saved.
- `electron-store` is ESM-only and is bundled (`externalizeDeps.exclude`).

## Consequences
- Changing the shape means bumping `schemaVersion` and migrating in `store.js`.
- Users can reset everything by deleting one file (documented in the README).
