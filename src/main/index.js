// MAIN PROCESS: a Node.js program. It owns windows, the tray and the disk.
// There is exactly one main process per app. This file only wires things up:
//   window.js  the widget window (create, expand/collapse, position, on-top)
//   drag.js    dragging
//   tasks.js   task storage (the source of truth) + its IPC
//   tray.js    tray icon + menu (also the right-click menu)
//   updater.js auto-update from GitHub Releases (installed app only)
//   theme.js   helmet/HUD vs monkey/explorer look (in memory, resets at launch)
//   wellness.js wellness reminder scheduler (water, walk, eyes, ...)
//   bubble.js  the speech cloud that shows a reminder next to the widget
import { app, BrowserWindow } from 'electron'
import path from 'node:path'
import { APP_ID } from '../shared/constants.js'
import { createWidgetWindow, registerWindowHandlers, savePosition, showWidget } from './window.js'
import { registerDragHandlers } from './drag.js'
import { onTasksChanged, registerTaskHandlers } from './tasks.js'
import { createTray, refreshTrayMenu, registerMenuHandlers, updateTrayTooltip } from './tray.js'
import { initUpdater, onUpdateStateChange } from './updater.js'
import { onThemeChange, registerThemeHandlers } from './theme.js'
import { initWellness, onReminder, onWellnessChange } from './wellness.js'
import { initBubble, isBubbleOpen, showBubble } from './bubble.js'

const isLinux = process.platform === 'linux'

// Keep the data folder where it has always been. Electron names this folder
// after productName ("ASH To-Do") but our tasks have lived in "hud-todo-widget"
// since Phase 5. Must run before anything touches userData: the store, and the
// single-instance lock below, which keeps its lock file there.
app.setPath('userData', path.join(app.getPath('appData'), 'hud-todo-widget'))

// Windows ties taskbar entries, notifications and the installer's shortcuts
// together through this ID. It must equal "appId" in electron-builder.yml.
if (process.platform === 'win32') app.setAppUserModelId(APP_ID)

// Linux + Wayland: apps may not read the cursor position or move their own
// windows, so dragging and "remember position" would silently break. Running
// through XWayland (X11) restores both. Must be set BEFORE the app is ready.
if (isLinux) app.commandLine.appendSwitch('ozone-platform', 'x11')

// Only ONE copy of the widget may run. Two copies would each hold their own
// in-memory tasks and overwrite each other's saves. A second launch just
// brings the existing widget forward and then exits.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', showWidget)

  app.whenReady().then(() => {
    // macOS: a widget should not have a Dock icon (the tray replaces it).
    app.dock?.hide()

    // IPC listeners must exist before the page can send anything.
    registerTaskHandlers()
    registerDragHandlers({ onDragEnd: savePosition })
    registerWindowHandlers()
    registerMenuHandlers()
    registerThemeHandlers()

    const start = () => {
      const win = createWidgetWindow()
      createTray()
      onTasksChanged(updateTrayTooltip)
      // Keep the tray's "Show/Hide widget" label in sync.
      win.on('show', refreshTrayMenu)
      win.on('hide', refreshTrayMenu)
      // Auto-update (installed app only): keep the menu's update item current.
      onUpdateStateChange(refreshTrayMenu)
      // The tray's "Switch to …" label follows the theme.
      onThemeChange(refreshTrayMenu)
      initUpdater()
      // Wellness reminders: start the timers; show each one in the speech
      // cloud next to the widget; keep the tray submenu current.
      initBubble(win)
      onReminder(showBubble)
      onWellnessChange(refreshTrayMenu)
      initWellness({ busy: isBubbleOpen })
    }
    // Linux: some compositors draw a black box instead of transparency if the
    // window is created immediately at startup; a short delay avoids it.
    if (isLinux) setTimeout(start, 300)
    else start()

    // macOS: re-create the window when the app is re-opened and none exist.
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWidgetWindow()
    })
  })

  // Save the position one last time on the way out (e.g. quit while expanded).
  app.on('before-quit', savePosition)

  // A widget has a single window: when it closes, the app quits (on all OSes).
  app.on('window-all-closed', () => app.quit())
}
