// System tray icon + the app's menu.
//
// The widget has no taskbar button, no dock icon and no title bar, so the
// tray is how users quit, hide or configure it. The SAME menu also opens when
// right-clicking the widget, because some Linux desktops (e.g. GNOME) hide tray
// icons unless an extension is installed: users must never get stuck.
import { app, BrowserWindow, ipcMain, Menu, shell, Tray } from 'electron'
// `?asset` = electron-vite gives us a real file path that works both in dev
// and in the packaged app. `&asarUnpack` makes that path point at the copy in
// app.asar.unpacked/ (see asarUnpack in electron-builder.yml): the OS tray
// code reads the PNG itself and cannot see inside the app.asar archive.
// Electron picks tray@2x.png automatically on HiDPI.
import trayIcon from '../../resources/tray.png?asset&asarUnpack'
import { APP_NAME, IPC, REPO_URL, STATUS, THEME } from '../shared/constants.js'
import { getTheme, toggleTheme } from './theme.js'
import { REMINDERS } from '../shared/reminders.js'
import {
  getWellnessState,
  pauseWellness,
  resumeWellness,
  setReminderOn,
  setWellnessEnabled,
  showReminderNow
} from './wellness.js'
import { getSetting, setSetting } from './settings.js'
import { canAutoLaunch, isAutoLaunchOn, setAutoLaunch } from './autoLaunch.js'
import { applyAlwaysOnTop, getWindow, resetPosition, toggleVisible } from './window.js'
import { canUpdate, checkForUpdates, getUpdateState, installNow } from './updater.js'

let tray = null

// One menu item whose label follows the updater's state (see updater.js).
function updateItem() {
  if (!canUpdate()) return { label: 'Check for updates (installed app only)', enabled: false }
  const s = getUpdateState()
  switch (s.phase) {
    case 'checking':
      return { label: 'Checking for updates…', enabled: false }
    case 'downloading':
      return { label: `Downloading v${s.version}… ${s.percent}%`, enabled: false }
    case 'ready':
      return { label: `Restart to update to v${s.version}`, click: installNow }
    default:
      return { label: 'Check for updates', click: () => checkForUpdates({ manual: true }) }
  }
}

// "every 30 min", "every 1 h", "every 1.5 h"
const everyLabel = (min) => (min < 60 ? `every ${min} min` : `every ${min / 60} h`)

// Wellness reminders submenu: master switch, one tick box per reminder,
// pause/resume, and (dev only) a button to show one immediately.
function wellnessItem() {
  const s = getWellnessState()
  const paused = s.pausedUntil > Date.now()
  const until = new Date(s.pausedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return {
    label: 'Wellness reminders',
    submenu: [
      {
        label: 'Reminders on',
        type: 'checkbox',
        checked: s.enabled,
        click: (item) => setWellnessEnabled(item.checked)
      },
      { type: 'separator' },
      ...REMINDERS.map((r) => ({
        label: `${r.label} (${everyLabel(r.everyMin)})`,
        type: 'checkbox',
        enabled: s.enabled,
        checked: !s.off.includes(r.id),
        click: (item) => setReminderOn(r.id, item.checked)
      })),
      { type: 'separator' },
      paused
        ? { label: `Paused until ${until}: resume now`, click: resumeWellness }
        : { label: 'Pause for 1 hour', enabled: s.enabled, click: () => pauseWellness(60) },
      ...(app.isPackaged ? [] : [{ label: 'Show a reminder now (dev)', click: () => showReminderNow() }])
    ]
  }
}

// Built fresh each time it opens, so checkmarks and labels are always current.
function buildMenu() {
  const visible = getWindow()?.isVisible() ?? false
  const autoOk = canAutoLaunch()

  return Menu.buildFromTemplate([
    { label: visible ? 'Hide widget' : 'Show widget', click: toggleVisible },
    {
      label: getTheme() === THEME.HUD ? 'Switch to explorer monkey' : 'Switch to helmet',
      click: toggleTheme
    },
    { type: 'separator' },
    {
      label: 'Always on top',
      type: 'checkbox',
      checked: getSetting('alwaysOnTop'),
      click: (item) => {
        setSetting('alwaysOnTop', item.checked)
        applyAlwaysOnTop(item.checked)
      }
    },
    {
      label: autoOk ? 'Launch at login' : 'Launch at login (installed app only)',
      type: 'checkbox',
      enabled: autoOk,
      checked: isAutoLaunchOn(),
      click: (item) => setAutoLaunch(item.checked)
    },
    { label: 'Reset position', click: resetPosition },
    wellnessItem(),
    { type: 'separator' },
    updateItem(),
    {
      // Opens this version's release notes in the default browser. The URL is
      // built from fixed constants only, never from anything the page sends.
      label: "What's new",
      click: () => shell.openExternal(`${REPO_URL}/releases/tag/v${app.getVersion()}`)
    },
    { label: `Version ${app.getVersion()}`, enabled: false },
    { type: 'separator' },
    { label: `Quit ${APP_NAME}`, click: () => app.quit() }
  ])
}

export function refreshTrayMenu() {
  tray?.setContextMenu(buildMenu())
}

export function createTray() {
  tray = new Tray(trayIcon)
  tray.setToolTip(APP_NAME)
  refreshTrayMenu()
  // Windows/Linux: left-click toggles the widget (macOS opens the menu instead).
  tray.on('click', toggleVisible)
}

// Hovering the tray icon shows a quick summary.
export function updateTrayTooltip(tasks) {
  if (!tray) return
  const n = (s) => tasks.filter((t) => t.status === s).length
  tray.setToolTip(
    `${APP_NAME}\n${n(STATUS.NOT_STARTED)} not started · ${n(STATUS.IN_PROGRESS)} in progress · ${n(STATUS.COMPLETED)} done`
  )
}

// Right-click on the widget -> the same menu, at the cursor.
export function registerMenuHandlers() {
  ipcMain.on(IPC.SHOW_MENU, (event) => {
    buildMenu().popup({ window: BrowserWindow.fromWebContents(event.sender) })
  })
}
