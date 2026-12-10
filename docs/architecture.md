# Architecture

How ASH To-Do is put together, and where each kind of change belongs. Read this before touching code; the "why" behind each rule is in [decisions/](decisions/).

## Processes

Electron runs the app as separate processes. Each has one job:

```
 Main process (Node.js)               Preload (bridge)            Renderer pages (React, sandboxed)
 src/main/*                           src/preload/index.js        src/renderer/*
 - windows, tray, menus        <-->   window.widget.*      <-->   index.html  -> the widget (face + panel)
 - tasks, settings, disk              (small, named API;          bubble.html -> the wellness speech cloud
 - drag, resize, position              no ipcRenderer, no Node)
 - theme, wellness scheduler, updater
```

- **Main is the source of truth** for tasks, settings, theme and the reminder schedule. Pages ask; main validates, decides, saves and replies or broadcasts. ([ADR 0002](decisions/0002-main-is-source-of-truth.md))
- **Pages are untrusted.** `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, a strict CSP, and only the functions in the preload. Main checks every value a page sends. ([ADR 0003](decisions/0003-secure-renderer.md))
- **`src/shared/`** holds code both sides import: constants (IPC channel names, enums, sizes) and pure logic (`tasksReducer`, reminder `pickDue`). No Electron, no I/O, no timers there.

## Main process modules (`src/main/`)

| File | Owns |
|---|---|
| `index.js` | Startup wiring only: `userData` path, AppUserModelID, Linux X11 switch, single-instance lock, registering handlers, creating the window and tray, starting updater and wellness. |
| `window.js` | The one widget window: create, collapsed/expanded sizes, expand away from screen edges, clamp to work area, saved position, show/hide, always-on-top, reset position. |
| `drag.js` | Window dragging. Main follows the OS cursor at ~60 fps between `DRAG_START` and `DRAG_END`. ([ADR 0005](decisions/0005-main-driven-drag.md)) |
| `tasks.js` | Task service: loads, sanitizes, applies `tasksReducer`, saves on every change, notifies listeners (tray tooltip). Seeds 3 welcome tasks on first launch. |
| `store.js` | The single `electron-store` file `widget-data.json`. |
| `settings.js` | Preferences under `settings.*` with `DEFAULTS`. |
| `autoLaunch.js` | Launch at login. The OS is the source of truth; installed app only. |
| `tray.js` | Tray icon, tooltip and the menu (the same menu opens on right-click of the widget). |
| `theme.js` | Current theme (`hud` / `explorer`), in memory only; broadcasts `THEME_CHANGED`. |
| `updater.js` | electron-updater state machine (idle → checking → downloading → ready), installed app only. |
| `wellness.js` | Reminder scheduler: one 30 s tick, gap, away detection, pause/snooze. Emits `onReminder`. |
| `bubble.js` | The speech-cloud window: placement beside the widget, follow on move, actions, `SPEAKING` signal. |

**Pattern for main modules:** module-level state + exported functions + `onXChange(fn)` listener sets + a `registerXHandlers()` that adds `ipcMain` handlers. `index.js` connects modules with listeners (for example `onThemeChange(refreshTrayMenu)`) so modules don't import each other in cycles. When two modules would import each other, pass a callback instead (example: `initWellness({ busy: isBubbleOpen })`).

## Renderer (`src/renderer/`)

Two pages, built as two inputs in `electron.vite.config.mjs`:

- **`index.html` → `src/main.jsx` → `App.jsx`**, the widget. `App` is a small state machine: `collapsed → expanding → expanded → collapsing`. The page never animates while main resizes the window.
  - `components/helmet/`: collapsed view. `Helmet.jsx` holds the face button, three status badges and the theme toggle. `Face.jsx` picks `HelmetSvg` or `MonkeySvg` (both on the same **72 × 84** grid).
  - `components/hud/`: expanded panel. `HudPanel.jsx` renders `HudFrame` (HUD) or `MapFrame` (explorer) behind the same content, plus `Clock`.
  - `components/tasks/`: list, item, status chip, in-panel form, undo toast.
  - `hooks/`: `useTasks` (thin client over main), `useTheme` (sets `<html data-theme>`), `useSpeaking`, `useWindowDrag` (click vs drag, 4 px threshold), `useUndo` (5 s), `useClock`.
  - `styles/`: `tokens.css` (HUD palette), `global.css`, `explorer.css` (loaded **last**; every rule scoped to `[data-theme='explorer']`).
- **`bubble.html` → `src/bubble/main.jsx` → `Bubble.jsx`**, the speech cloud. It reads `?id&text&side&theme` from the URL and reports how it ended with `widget.bubble.act(action)`.

## IPC channels (`IPC` in `src/shared/constants.js`)

| Channel | Direction | Kind | Payload / reply |
|---|---|---|---|
| `widget:drag-start` / `widget:drag-end` | page → main | send | none |
| `widget:set-mode` | page → main | invoke | `'collapsed' \| 'expanded'` → resolves after the resize |
| `widget:show-menu` | page → main | send | opens the tray menu at the cursor |
| `tasks:list` | page → main | invoke | → `Task[]` |
| `tasks:apply` | page → main | invoke | `{type:'add'\|'update'\|'cycle'\|'remove'\|'restore', ...}` → `{tasks, id}` |
| `theme:get` / `theme:set` | page → main | invoke | theme string |
| `theme:changed` | main → pages | send | theme string (widget and open cloud) |
| `bubble:action` | cloud → main | send | `'done'\|'later'\|'dismiss'\|'timeout'`; accepted only from the cloud window |
| `bubble:side` | main → cloud | send | `'left'\|'right'` (flip the tail) |
| `wellness:speaking` | main → widget | send | `true` when a cloud appears, `false` when it closes |

The preload exposes these as `window.widget.{dragStart, dragEnd, showMenu, setMode, tasks.*, theme.*, onSpeaking, bubble.*}`. Subscriptions return an unsubscribe function and pass only the value, never the raw IPC event. How to add one: [`.claude/skills/add-ipc-channel`](../.claude/skills/add-ipc-channel/SKILL.md).

## Data on disk

One JSON file, `widget-data.json`, in `userData`. That folder is pinned to `<appData>/hud-todo-widget` in `index.js`, whatever the product name ([ADR 0004](decisions/0004-persistence.md)):

```js
{
  schemaVersion: 1,
  tasks: Task[],               // absent = very first launch (seed welcome tasks)
  window: { x, y } | null,     // collapsed face position
  settings: { alwaysOnTop: true, wellnessEnabled: true, wellnessOff: [] }
}
Task = { id, title (<=140 chars), status: 'not_started'|'in_progress'|'completed',
         createdAt, updatedAt, completedAt|null }
```

**Not saved on purpose:** the theme (every launch starts with `DEFAULT_THEME`), the reminder schedule and the pause, and launch-at-login (the OS stores that).

## Windows

| Window | Size | Notes |
|---|---|---|
| Widget, collapsed | 104 × 124 | Face at left 16 / top 26, 72 × 84. Frameless, transparent, skipTaskbar, `alwaysOnTop 'floating'`. |
| Widget, expanded | 320 × 440 | 304 × 424 panel plus an 8 px glow margin. Grows away from the nearest screen edges. |
| Speech cloud | 204 × 104 | `focusable: false`, `alwaysOnTop 'pop-up-menu'` (above the widget). Placed beside the widget, never overlapping it. Created per reminder and destroyed on close. |

## Wellness reminders

`shared/reminders.js` holds the data and pure logic: `REMINDERS` (id, label, everyMin, messages of at most ~49 chars), `freshSchedule` and `pickDue`. `main/wellness.js` holds time and state: one tick every 30 s that compares timestamps (so it stays correct through sleep), one reminder at a time with a 5-minute gap that starts after the cloud closes, an away check (idle ≥ 5 min, lock or suspend, then a fresh schedule on return), Pause 1 h, and Later = 10 min. Dev only: `ASH_WELLNESS_SPEED=60` makes 1 hour last 1 minute. See [ADR 0011](decisions/0011-wellness-scheduler.md), [0012](decisions/0012-speech-cloud-window.md), [0013](decisions/0013-silent-reminders.md).

## Build and release

- `electron.vite.config.mjs` builds three bundles into `out/`: main, preload, renderer with two pages. Only `dependencies` (just `electron-updater`) ship as node_modules; everything else is bundled, so it lives in `devDependencies`.
- `electron-builder.yml`: appId `com.ashwathdazur.ashtodo` (**never change it**), NSIS one-click per-user, dmg+zip (x64/arm64), AppImage+deb, `asarUnpack: resources/**`, publish to GitHub as a draft.
- CI: `.github/workflows/build.yml` runs on every push to main or PR (no publish; `**.md` and `docs/**` changes are ignored). `release.yml` runs on a `v*.*.*` tag: a draft job, then builds on 3 OSes that upload into the draft. Process: [`.claude/skills/release`](../.claude/skills/release/SKILL.md).

## Not in the project (yet)

- No unit test runner or linter. Verification is by `npm run build` plus driving the real app over the Chrome DevTools Protocol ([`.claude/skills/test-in-app`](../.claude/skills/test-in-app/SKILL.md)).
- No TypeScript ([ADR 0001](decisions/0001-stack.md)).
- No code signing yet ([ADR 0007](decisions/0007-packaging-and-updates.md)).
