# 0002. Main process is the source of truth

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
Tasks, settings and the theme can be changed from the page (buttons) and from main (tray menu), and must be saved safely. Two owners would disagree.

## Decision
- Main holds the state, validates every request, applies it, saves it, and replies (invoke) or broadcasts (send).
- Task changes go through `tasks:apply` with a small request object. Main turns it into a reducer action with `toAction` (creating ids and timestamps itself), then runs the **pure** `tasksReducer` from `src/shared/tasks.js`.
- Data read from disk or sent for undo goes through `sanitizeTask`.
- The page keeps no copy that could drift: `useTasks` shows exactly the list main returned.
- The same pattern covers the theme (`theme.js`) and the reminders (`wellness.js`).

## Alternatives considered
- Page owns the state and saves through an IPC "write file": the tray couldn't change anything safely, and the page would need disk access.

## Consequences
- Every new piece of shared state gets a main module with `get`, `set` (validated), `onChange` listeners and an IPC broadcast.
- Pure logic shared by both sides lives in `src/shared/` with no I/O, clock or randomness inside (pass `now` and `random` in).
