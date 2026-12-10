---
name: feature-phases
description: Plan and deliver a new ASH To-Do feature the way this project does it - requirements restated, visual drafts to choose from, 2-4 testable phases, verification in the real app, a checkpoint for the requester after each phase, one local commit per phase, then a release. Use whenever someone asks for a new feature or a notable change.
---

# Deliver a feature in phases

Background: [docs/workflow.md](../../../docs/workflow.md). Architecture: [docs/architecture.md](../../../docs/architecture.md).

## Step 1: Plan (no code yet)

1. Restate the request as numbered requirements. Keep the requester's wording for anything visual ("compact and small", "old paper").
2. Read the files involved. Map each requirement to its home:
   - state, rules, timers, windows → `src/main/<module>.js`
   - names and values shared by both sides → `src/shared/constants.js`
   - pure logic → `src/shared/*.js` (no I/O, pass `now` in)
   - page API → `src/preload/index.js`
   - UI → `src/renderer/src/...` (scoped CSS per theme)
3. Propose phases (usually 3, plus a release):

| Phase | Contains | Visible as |
|---|---|---|
| 1 | logic, main state, IPC, settings, tray items | logs, tray |
| 2 | the UI or window, wired up | the feature works |
| 3 | polish: second theme, animation, reduced motion, edge cases | finished |
| 4 | README, version, release | shipped |

4. List the open decisions with a **recommended default** for each, and ask once. Accept "defaults".
5. Check against the invariants in `CLAUDE.md` and the ADRs in `docs/decisions/`. If the request conflicts with one (for example, a copyrighted character or sound), say so and offer an alternative.

## Step 2: Visual drafts (anything people will see)

- A throwaway HTML page in a scratch folder, using the real fonts from `node_modules/@fontsource/*` and the real SVGs. Show 2–3 options side by side (A/B/C).
- Screenshot it and show the image. Build only the picked option, plus any corrections.

## Step 3: Build the phase

- Follow the module pattern: state + exported functions + `onXChange(fn)` + `registerXHandlers()`, wired in `src/main/index.js`. Avoid import cycles with callbacks.
- New IPC: use the `add-ipc-channel` skill. Theme work: use the `theming` skill.
- Gate dev helpers with `!app.isPackaged`.
- Plain-language comments: a header comment per file explaining *why*.
- `npx electron-vite build` must pass.

## Step 4: Verify

Use the `test-in-app` skill. Never kill a copy you didn't start.

## Step 5: Checkpoint

Report briefly:
- what it does now
- files changed (linked, one line each)
- a table of verification results, including bugs found and fixed
- **exact steps for the requester to try** (commands, clicks)

Stop and wait for their go-ahead. If they report a bug or a change, fix it inside the same phase.

## Step 6: Commit (local)

```
<Feature> (phase N): <what the user gets>

<2-5 lines: behaviour, not file lists>

Co-Authored-By: <the co-author line used in this repo's git history>
```

- PowerShell 5.1: write the message to a file and run `git commit -F <file>`.
- Stage only what you changed. Never stage `dist/`, `out/`, `.env*` or certificates.
- **Do not push or tag without asking.**

## Step 7: Record

- `docs/history.md`: add the phases, commits, decisions and lessons.
- A real choice between alternatives → a new ADR in `docs/decisions/` (template in its README).
- Update `docs/architecture.md` if modules, IPC, windows or the data shape changed.

## Step 8: Release

Use the `release` skill.
