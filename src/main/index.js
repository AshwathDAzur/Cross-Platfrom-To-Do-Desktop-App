// MAIN PROCESS: a Node.js program. It owns windows, the tray and the disk.
// There is exactly one main process per app. This file only wires things up:
//   window.js  the widget window (create, expand/collapse, position, on-top)
//   drag.js    dragging
//   tasks.js   task storage (the source of truth) + its IPC
//   tray.js    tray icon + menu (also the right-click menu)
import { app, BrowserWindow } from 'electron'
import { createWidgetWindow, registerWindowHandlers, savePosition, showWidget } from './window.js'
import { registerDragHandlers } from './drag.js'
import { onTasksChanged, registerTaskHandlers } from './tasks.js'
import { createTray, refreshTrayMenu, registerMenuHandlers, updateTrayTooltip } from './tray.js'

const isLinux = process.platform === 'linux'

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

    const start = () => {
      const win = createWidgetWindow()
      createTray()
      onTasksChanged(updateTrayTooltip)
      // Keep the tray's "Show/Hide widget" label in sync.
      win.on('show', refreshTrayMenu)
      win.on('hide', refreshTrayMenu)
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
