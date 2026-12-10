# 0003. Sandboxed pages, narrow preload API, strict CSP

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
A page with Node access turns any injected script into full access to the machine.

## Decision
- Every `BrowserWindow`: `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, the same preload.
- The preload exposes only named functions as `window.widget.*`, never `ipcRenderer`. Subscriptions pass only the value (never the event) and return an unsubscribe function.
- Each HTML page has a CSP that allows only `'self'` for scripts (styles may be inline).
- Main validates every argument: enums against constants, ids as non-empty strings, unknown values rejected. A channel meant for one window checks `event.sender` (see `bubble:action`).

## Consequences
- New capabilities need three edits: a constant, a preload function, and a validated handler in main ([add-ipc-channel skill](../../.claude/skills/add-ipc-channel/SKILL.md)).
- No remote content, no `eval`, no inline scripts.
