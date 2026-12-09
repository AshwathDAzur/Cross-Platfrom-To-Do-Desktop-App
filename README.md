# ASH To-Do

A small HUD-style to-do widget that lives on your desktop. It sits as an armoured helmet with three live status badges; click it and it unfolds into a glowing heads-up display with a clock and your task list.

Built with Electron and React for Windows, macOS and Linux.

<p align="center">
  <img src="docs/screenshots/helmet.png" alt="Collapsed widget: helmet with Not started, In progress and Completed badges" height="180" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/task-list.png" alt="Expanded HUD panel showing the clock and task list" height="360" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/add-task.png" alt="Add-task form inside the HUD panel" height="360" />
</p>

## Features

- **Desktop widget.** Frameless and transparent, so only the helmet shows. Drag it anywhere; it remembers where you left it.
- **Status at a glance.** Three badges on the helmet count tasks that are *not started*, *in progress* and *completed*.
- **HUD panel.** Click the helmet to expand: live time and date, corner brackets, scan lines and a subtle glow. Press <kbd>Esc</kbd> or the mini helmet to collapse.
- **Tasks.** Click a status circle to cycle *Not started → In progress → Completed*. Add and edit tasks in the same panel (no popups), delete with a 5-second undo, and clear completed tasks in one click. Completed tasks sink to the bottom.
- **Saved locally.** Tasks, position and settings are stored on your machine and survive restarts. Nothing is sent anywhere.
- **Tray menu.** Show or hide the widget, toggle *Always on top*, *Launch at login* (installed app), *Reset position*, and *Quit*. The same menu opens when you right-click the widget.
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
- **One window, two sizes.** Expanding resizes the window away from the nearest screen edges and keeps it on-screen; collapsing puts the helmet back where it was.

### Project structure

```
src/
  main/       window, drag, tasks (storage + IPC), tray, settings, launch at login
  preload/    the window.widget API exposed to the page
  renderer/   React UI: helmet, HUD panel, task list/form, hooks, styles
  shared/     constants and task logic used by both processes
resources/    app and tray icons (icon.svg is the source)
```

### Where your data lives

| OS | File |
|---|---|
| Windows | `%APPDATA%\hud-todo-widget\widget-data.json` |
| macOS | `~/Library/Application Support/hud-todo-widget/widget-data.json` |
| Linux | `~/.config/hud-todo-widget/widget-data.json` |

It's plain JSON. Delete it to start fresh.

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
- [ ] Installers for Windows (`.exe`), macOS (`.dmg`) and Linux (`.AppImage` / `.deb`)
- [ ] Auto-updates via GitHub Releases
- [ ] Automated builds with GitHub Actions

## Tech stack

[Electron](https://www.electronjs.org/) · [React](https://react.dev/) · [electron-vite](https://electron-vite.org/) · [electron-store](https://github.com/sindresorhus/electron-store) · fonts [Orbitron](https://fonts.google.com/specimen/Orbitron), [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono) and [Rajdhani](https://fonts.google.com/specimen/Rajdhani) (SIL Open Font License, bundled via [Fontsource](https://fontsource.org/))
