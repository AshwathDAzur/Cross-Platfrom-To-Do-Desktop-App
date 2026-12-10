# ASH To-Do

A small to-do widget that lives on your desktop, with two looks:

- **Explorer** (the default): Mango, a cheerful cartoon monkey holding a banana, opens into an old paper map with your task list.
- **HUD**: an armoured helmet that unfolds into a glowing heads-up display.

Both show three live status badges and a clock. A small button under the face switches between them.

Every so often the face also nudges you to look after yourself: drink water, rest your eyes, stretch, take a walk. It shows the reminder in a small speech cloud.

Built with Electron and React for Windows, macOS and Linux.

<p align="center">
  <img src="docs/screenshots/helmet.png" alt="Collapsed widget: helmet with Not started, In progress and Completed badges" height="180" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/task-list.png" alt="Expanded HUD panel showing the clock and task list" height="360" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/add-task.png" alt="Add-task form inside the HUD panel" height="360" />
</p>

## Download

Get the latest version from the [Releases page](https://github.com/AshwathDAzur/Cross-Platfrom-To-Do-Desktop-App/releases/latest):

| OS | File |
|---|---|
| Windows 10/11 | `ASH-To-Do-Setup-<version>.exe` |
| macOS (Apple Silicon) | `ASH-To-Do-<version>-mac-arm64.dmg` |
| macOS (Intel) | `ASH-To-Do-<version>-mac-x64.dmg` |
| Linux (any distro) | `ASH-To-Do-<version>-linux-x86_64.AppImage` |
| Debian / Ubuntu | `ASH-To-Do-<version>-linux-amd64.deb` |

The app updates itself (Windows and AppImage): it checks GitHub shortly after starting and every few hours, downloads new versions in the background, and installs them when you quit or choose **Restart to update** from the menu.

> **The builds are not code-signed yet**, so your OS will warn you the first time:
> - **Windows:** "Windows protected your PC" → **More info** → **Run anyway**.
> - **macOS:** if it won't open, go to **System Settings → Privacy & Security** → **Open Anyway**. Auto-update doesn't work on macOS until the app is signed; download new versions manually.
> - **Linux AppImage:** make it executable first (`chmod +x ASH-To-Do-*.AppImage`).

## Features

- **Desktop widget.** Frameless and transparent, so only the face shows. Drag it anywhere; it remembers where you left it.
- **Two themes.** *Explorer*: Mango the monkey (blinks, twitches his ears and wiggles his banana) and an old-paper map panel with hills, a river, a dotted trail and a compass rose. *HUD*: a steel helmet and a glowing panel with corner brackets and scan lines. Switch with the small button at the bottom-right of the widget, or from the menu. Every launch starts in Explorer.
- **Wellness reminders.** Every so often the face hops, "speaks" for a moment and shows a short tip in a small speech cloud beside it (a paper cloud for Mango, a HUD box for the helmet). There are six reminders: rest your eyes (every 30 min), posture (45 min), water (1 h), stretch (1.5 h), walk (2 h) and breathe (2.5 h). Reminders come one at a time, at least 5 minutes apart, and pause while you're away from the computer. Click **Done**, or **Later** to be asked again in 10 minutes. A reminder closes by itself after 30 seconds and stays open while your mouse is over it. It never takes keyboard focus. Turn reminders on or off, or pause them for an hour, from the menu.
- **Status at a glance.** Three badges above the face count tasks that are *not started*, *in progress* and *completed*.
- **Expandable panel.** Click the face to expand: live time and date and your task list, in the same size and layout for both themes. Press <kbd>Esc</kbd> or the mini face to collapse.
- **Tasks.** Click a status circle to cycle *Not started → In progress → Completed*. Add and edit tasks in the same panel (no popups), delete with a 5-second undo, and clear completed tasks in one click. Completed tasks sink to the bottom.
- **Saved locally.** Tasks, position and settings are stored on your machine and survive restarts. Nothing is sent anywhere.
- **Tray menu.** Show or hide the widget, switch theme, toggle *Always on top*, *Launch at login* (installed app), *Reset position*, *Wellness reminders*, *Check for updates*, *What's new*, and *Quit*. The same menu opens when you right-click the widget.
- **Auto-update.** New versions download in the background and install on quit (installed app).
- **Accessible.** Full keyboard support, status shown by shape as well as colour, and animations respect the OS "reduce motion" setting.

## Getting started

**Requirements:** [Node.js](https://nodejs.org/) 20.19+ or 22.12+ (developed on Node 24).

```bash
git clone https://github.com/AshwathDAzur/Cross-Platfrom-To-Do-Desktop-App.git
cd Cross-Platfrom-To-Do-Desktop-App
npm install
npm run dev
```

The helmet appears near the bottom-right corner of your screen. Quit from the tray icon or by right-clicking the widget.

> **`Error: Electron uninstall`?** Some npm setups skip Electron's download step. Run `npm run setup:electron` once, then `npm run dev` again.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Run with hot reload |
| `npm run build` | Build the app into `out/` |
| `npm start` | Run the built app |
| `npm run setup:electron` | Download the Electron binary if `npm install` skipped it |
| `npm run dist:win` | Build the Windows installer into `dist/` (also `dist:mac`, `dist:linux`) |
| `npm run pack` | Build the unpacked app only (faster, for testing) |

Local builds never publish anything; releases are built by GitHub Actions (below).

## Releasing

Every push to `main` runs the **Build** workflow: it builds the installers on Windows, macOS and Linux and keeps them for 5 days as artifacts on the run's page. Nothing is published.

To ship a new version:

1. Bump `version` in `package.json` (for example `npm version 0.2.0 --no-git-tag-version`), commit and push to `main`.
2. Wait for the **Build** run on that commit to pass.
3. Tag it and push the tag: `git tag v0.2.0 && git push origin v0.2.0`. The tag must match the `package.json` version.
4. The **Release** workflow creates a draft release and uploads every installer plus the `latest*.yml` files the auto-updater reads.
5. On the Releases page, edit the draft, check the files and press **Publish release**. Installed apps pick it up from then on.

Releases are immutable once published: if something is wrong, ship a new version instead.

## How it works

An Electron app runs as separate processes. This one keeps each part small and focused:

```
Main process (Node.js)        Preload (bridge)              Renderer (React)
- window, tray, menus   <-->  window.widget.* (a small,  <-->  helmet, HUD panel,
- tasks + saving to disk      safe API; no raw Node            task list and form
- drag, resize, position      access for the page)
```

- **Main is the source of truth.** The renderer asks for changes (`widget.tasks.apply(...)`); main validates them, applies a pure reducer shared by both processes, saves to disk and replies with the updated list.
- **Secure by default.** `contextIsolation`, `sandbox` and no `nodeIntegration`; the page can only call the functions the preload exposes.
- **One window, two sizes.** Expanding resizes the window away from the nearest screen edges and keeps it on-screen; collapsing puts the face back where it was.
- **Themes are a skin, not a second app.** Main holds the current theme in memory and tells the page when it changes. Both faces are drawn on the same 72 x 84 grid, and the map look lives in `styles/explorer.css`, which only changes colours, fonts and textures under `[data-theme='explorer']`, so the layout is identical in both themes.

### Project structure

```
src/
  main/       window, drag, tasks (storage + IPC), tray, settings, launch at login, updater
  preload/    the window.widget API exposed to the page
  renderer/   React UI: helmet, HUD panel, task list/form, hooks, styles
  shared/     constants and task logic used by both processes
resources/    app and tray icons shipped inside the app (icon.svg is the source)
build/        installer-only files (1024 px icon.png for .ico/.icns)
.github/      CI: build.yml (every push) and release.yml (version tags)
electron-builder.yml   installer settings for all three OSes
```

### Where your data lives

| OS | File |
|---|---|
| Windows | `%APPDATA%\hud-todo-widget\widget-data.json` |
| macOS | `~/Library/Application Support/hud-todo-widget/widget-data.json` |
| Linux | `~/.config/hud-todo-widget/widget-data.json` |

It's plain JSON. Delete it to start fresh.

## Contributing

Start with [CLAUDE.md](CLAUDE.md): the project rules, commands and working style in one page. Then:

- [docs/architecture.md](docs/architecture.md): processes, modules, IPC channels, data shape, windows
- [docs/workflow.md](docs/workflow.md): how features are planned, built in phases, verified and released
- [docs/history.md](docs/history.md): every feature and release so far, with lessons learned
- [docs/decisions/](docs/decisions/README.md): why things are the way they are (ADRs)
- [.claude/skills/](.claude/skills/): step-by-step guides for recurring jobs (phased features, testing in the real app, releases, IPC, reminders, theming). Claude Code loads them automatically.

## Platform notes

- **Windows:** the tray icon may start hidden under the **^** overflow arrow; drag it onto the taskbar to keep it visible.
- **macOS:** the widget has no Dock icon (use the menu-bar icon) and stays visible across Spaces.
- **Linux:** the app runs through X11/XWayland, because Wayland doesn't let apps position their own windows. GNOME hides tray icons unless the AppIndicator extension is installed; right-click the widget for the menu instead. Transparency needs a compositing desktop.

## Roadmap

- [x] Frameless, transparent, draggable widget
- [x] Helmet with live status badges
- [x] Expandable HUD panel with clock
- [x] Task list, status changes, add/edit/delete with undo
- [x] Local persistence and remembered position
- [x] Tray icon, always on top, launch at login
- [x] Installers for Windows (`.exe`), macOS (`.dmg`) and Linux (`.AppImage` / `.deb`)
- [x] Auto-updates via GitHub Releases
- [x] Automated builds and releases with GitHub Actions
- [x] Explorer theme: Mango the monkey and an old-paper map panel
- [x] Wellness reminders in a speech cloud
- [ ] Code signing (Windows) and signing + notarization (macOS)

## Tech stack

[Electron](https://www.electronjs.org/) · [React](https://react.dev/) · [electron-vite](https://electron-vite.org/) · [electron-store](https://github.com/sindresorhus/electron-store) · fonts [Orbitron](https://fonts.google.com/specimen/Orbitron), [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono) and [Rajdhani](https://fonts.google.com/specimen/Rajdhani) (SIL Open Font License, bundled via [Fontsource](https://fontsource.org/))
