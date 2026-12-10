# ASH To-Do: project guide

A cross-platform desktop to-do **widget** (Electron + React). It's a small face on the desktop, either **Mango** the explorer monkey (default) or a HUD helmet, with three status badges. It expands into a task panel (an old-paper map or a HUD) and nudges the user with silent **wellness reminders** in a speech cloud.

- Repo: https://github.com/AshwathDAzur/Cross-Platfrom-To-Do-Desktop-App (public). Latest release: see `version` in `package.json`.
- Read first: [docs/architecture.md](docs/architecture.md) (what lives where), [docs/workflow.md](docs/workflow.md) (how we build features), [docs/history.md](docs/history.md) (what was built and what we learned), [docs/decisions/](docs/decisions/README.md) (why).

## Commands

```bash
npm install                 # if Electron's binary is missing: npm run setup:electron
npm run dev                 # hot reload for pages; main-process edits need a restart
npm run build               # build into out/ (the main "does it compile" check)
npm start                   # run the BUILT app (same page loading as the installer)
npm run dist:win            # local installer into dist/ (never publishes)
ASH_WELLNESS_SPEED=60 npm run dev   # dev only: 1 hour of reminders = 1 minute
```

There is no test runner or linter. Verify with `npm run build` plus the real app over CDP (skill `test-in-app`).

## Layout

```
src/main/      main process: index (wiring), window, drag, tasks, store, settings, autoLaunch,
               tray, theme, updater, wellness (scheduler), bubble (speech-cloud window)
src/preload/   window.widget.* API (the only bridge)
src/renderer/  index.html -> widget (App, components/helmet|hud|tasks, hooks, styles)
               bubble.html -> speech cloud (src/bubble/)
src/shared/    constants (IPC names, enums, sizes), tasks reducer, reminders (pure)
.github/       build.yml (every push), release.yml (v*.*.* tags)
```

## Rules that must not break

1. **Main owns state** (tasks, settings, theme, reminders). Pages request changes; main validates every value, applies them, saves, and broadcasts. Shared logic in `src/shared/` stays pure (pass `now` in). (ADR 0002)
2. **Pages are sandboxed**: contextIsolation, sandbox, no nodeIntegration, strict CSP. New capabilities go through a named preload function plus a validated `ipcMain` handler; channel names live in `IPC` in constants. (ADR 0003, skill `add-ipc-channel`)
3. **Themes are a skin**: both faces use the **72 × 84** grid; theme CSS is scoped to `[data-theme='…']` and changes colours, fonts and textures only, never layout. Layout must be identical across themes. (ADR 0009, skill `theming`)
4. **Original art only.** Never recreate a copyrighted character, even renamed. (ADR 0010)
5. **Never change** `appId` / `APP_ID` (`com.ashwathdazur.ashtodo`) or the pinned `userData` folder (`hud-todo-widget`): installs and saved tasks depend on them. (ADR 0004, 0007)
6. **Only `electron-updater` is a runtime dependency**; everything else is bundled, so it goes in `devDependencies`.
7. **Reminders are silent**; no audio. Keep new UI compact and calm: it sits on someone's desktop all day. (ADR 0013)
8. Dev-only helpers are gated by `!app.isPackaged`.

## How we work (summary of docs/workflow.md)

- **Plan first:** restate the requirements, split into 2–4 testable phases (logic → UI → polish → release), list decisions with recommended defaults. For visuals, render 2–3 drafts and let the requester pick. Skill: `feature-phases`.
- **Explain as you go**, in plain language. Code comments explain *why*, file by file.
- **Verify in the real app** (skill `test-in-app`) and look at the screenshots. Test both themes, both screen sides, collapsed and expanded, and the longest strings.
- **Checkpoint after each phase**: what changed, what was verified, exact steps to try. Then stop and wait for the go-ahead.
- **Commit locally, once per phase**: `Feature (phase N): summary`, a short body about user-visible behaviour, and the repo's co-author trailer. On Windows PowerShell use `git commit -F <file>`.
- **Ask before any push or tag.** They are outward-facing.
- **Release** (skill `release`): tag only after Build is green; publish only when **all 4** Release jobs are green (releases are immutable). (ADR 0008)
- **Never kill a running copy of the app you didn't start** (the installed app or someone's dev session). Ask them to quit it.
- **Keep the docs current:** add to `docs/history.md` per feature or release, add an ADR for real decisions, and update `docs/architecture.md` when modules, IPC, windows or data change.

## Gotchas

- electron-vite dev reloads pages but **not** `src/main/*`; restart after main edits.
- Dev loads pages from `ELECTRON_RENDERER_URL`, while production uses `loadFile` from `out/renderer/`. Check new pages with `npm start` too.
- Only one copy can run (single-instance lock); a second launch just focuses the first.
- Linux is forced to X11 (`ozone-platform=x11`) so windows can position themselves.
- The tray icon comes from `resources/` (unpacked from asar); import assets with `?asset&asarUnpack`.
- `gh` may not be installed. CI status is readable from the public GitHub API (see the `release` skill).
