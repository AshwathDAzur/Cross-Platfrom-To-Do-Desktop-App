# Feature history

What was built, in what order, and what we learned. Newest at the bottom. Add an entry when a feature or release lands.

## v0.1.0: the widget (2026-12-09)

**Phases 1–6** (commit `858986d`): the core app.
1. Frameless, transparent, draggable window; click-vs-drag detection (`useWindowDrag`, drag driven by main).
2. Original "Shadow Raptor" helmet with three live status badges.
3. Expandable HUD panel: corner brackets, scan lines, live clock and date. One window, two sizes, grows away from screen edges.
4. Task list: cycle status, in-panel add/edit form, delete with 5 s undo, completed tasks sink to the bottom, clear completed.
5. Persistence: main became the source of truth (validated IPC, shared pure reducer, `electron-store`); position remembered.
6. Tray and right-click menu: show/hide, always on top, launch at login, reset position, quit. Single-instance lock, no Dock icon on macOS, X11 on Linux.

**Phase 7**: packaging and distribution.
- Steps 1–3 (`a1104da`): product name "ASH To-Do", permanent appId, `userData` pinned to the old folder so tasks survived the rename, AppUserModelID, electron-builder targets for all 3 OSes, a 1024 px icon, runtime deps reduced to `electron-updater`.
- Step 4 (code signing): **skipped on purpose**; builds are unsigned ([ADR 0007](decisions/0007-packaging-and-updates.md)).
- Step 5 (`024532d`): auto-update from GitHub Releases.
- Step 6 (`254f5e2`): GitHub Actions `build.yml` and `release.yml`.

Lessons:
- The tray icon path pointed inside `app.asar`. Fixed by unpacking `resources/**` and importing with `?asset&asarUnpack`.
- Builds and the installer were checked end to end: install, launch at login, uninstall and reinstall keep data, auto-update.

## v0.1.1: "What's new" (2026-12-09, `4e96e2c`)

A tray item that opens the release notes for the running version, plus README Download and Releasing sections.

Lessons:
- **v0.1.1 was published before the macOS job had a runner, so it has no macOS files.** Releases are immutable, so it can never get them. Rule since then: **publish only when all 4 Release jobs are green.**
- Create releases through the tag and workflow, not "Draft a new release" in the GitHub UI. Edit the draft the workflow made.
- macOS runners can sit "Queued" for a long time; that is not a hang, so don't cancel.

## v0.2.0: Explorer theme and Mango (2026-12-10)

Request: a small button that switches the helmet to a cute cartoon monkey with a banana, same size; the expanded panel keeps its layout but looks like an old paper map.

- Phases 1–2 (`95a9cf4`): theme state owned by main (in memory), toggle button and tray item, `Face` switching between `HelmetSvg` and the new **Mango** (`MonkeySvg`) on the same 72 × 84 grid, Mango's idle animations.
- Phase 3 (`90988a4`): `MapFrame` (contours, river, dotted trail, X, compass rose), `explorer.css` scoped to `[data-theme='explorer']` (colours, fonts and textures only), IM Fell English and Crimson Pro fonts. Mango became the default at launch (`DEFAULT_THEME`).

Decisions and lessons:
- The request asked for a known TV character's face. We designed an **original** monkey instead ([ADR 0010](decisions/0010-original-characters.md)). Picked from 3 rendered drafts (A).
- Bug: the small face in the panel header rendered full-size, because the CSS targeted `.helmet-svg` only. Target `.hud-mini svg`.
- The explorer layout was 1 px taller (13 px labels). Theme CSS must not change sizes; an automated geometry comparison caught it.
- Map art showed through form buttons, so explicit paper fills were added.

## v0.3.0: Wellness reminders (2026-12-10)

Request: timed nudges ("It's been an hour, drink water", "walk", and a few more) in a cloud next to Mango, as if he's speaking, auto-closing after about 30 s. Picked design C (cloud with Done/Later), all six reminders, both themes, pause when away, a tray submenu. Correction: "compact and small, not attention-grabbing".

- Phase 1 (`41c204c`): `shared/reminders.js` (6 reminders, pure `pickDue`), `main/wellness.js` (30 s tick, 5-minute gap, away detection, pause, snooze, dev speed), the tray submenu, saved on/off settings.
- Phase 2 (`e668437`): the speech cloud as its **own window** (`main/bubble.js` plus the `bubble.html` page), 204 × 104, never focused, placed beside the widget, follows drags, flips sides, Done / Later / click / 30 s (paused on hover).
- Phase 3 (`f0ac0a6`): the face "speaks" (Mango's mouth or the helmet's visor, plus one hop, for about 2.4 s), a HUD box for helmet mode, live theme restyle, reduced motion.
- Release (`40fda8a`).

Decisions and lessons:
- A fast test speed exposed that a new reminder could replace one still on screen. The scheduler now waits while a cloud is open, and the gap starts after it closes.
- electron-vite dev reloads pages but **not** main-process code; restart dev after editing `src/main`.
- Screenshots taken right after load can catch a fade-in half done. Check computed opacity or wait for the animations to finish.
- Sound was offered and **declined**; reminders stay silent ([ADR 0013](decisions/0013-silent-reminders.md)).
- The tag was pushed before Build finished, and the Release draft job then failed during a GitHub incident. "Re-run all jobs" fixed it. Tag only after Build is green.
