// Owns the single widget window: creating it, and resizing it between the
// collapsed helmet and the expanded HUD panel.
import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'node:path'
import { IPC, MODE, SIZES } from '../shared/constants.js'
import { getStore } from './store.js'
import { getSetting } from './settings.js'

const isMac = process.platform === 'darwin'

const EDGE_MARGIN = 24
const TOLERANCE = 2 // px; DPI rounding can make bounds differ by a pixel

let win = null
// While expanded: where the helmet was, where the panel went, and which
// corner they share. Used to put the helmet back in the right place.
let expandState = null

// Where the helmet should appear at launch: the saved spot if it is still on a
// connected screen (monitors get unplugged!), otherwise bottom-right.
function initialBounds() {
  const { width, height } = SIZES[MODE.COLLAPSED]
  const saved = getStore().get('window')
  if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) {
    const b = { x: Math.round(saved.x), y: Math.round(saved.y), width, height }
    const onSomeScreen = screen.getAllDisplays().some(({ workArea: wa }) =>
      b.x < wa.x + wa.width && b.x + width > wa.x && b.y < wa.y + wa.height && b.y + height > wa.y
    )
    if (onSomeScreen) return clampToWorkArea(b)
  }
  return defaultBounds()
}

// Bottom-right corner of the primary screen.
function defaultBounds() {
  const { width, height } = SIZES[MODE.COLLAPSED]
  const { workArea } = screen.getPrimaryDisplay() // excludes taskbar / dock
  return {
    x: workArea.x + workArea.width - width - EDGE_MARGIN,
    y: workArea.y + workArea.height - height - EDGE_MARGIN,
    width,
    height
  }
}

export function createWidgetWindow() {
  win = new BrowserWindow({
    ...initialBounds(),

    // --- The settings that turn a window into a widget ---
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true, // no taskbar button (Windows/Linux; macOS dock is hidden in index.js)
    show: false,

    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })

  applyAlwaysOnTop(getSetting('alwaysOnTop'))
  if (isMac) {
    // Follow the user across Spaces (virtual desktops), even over full-screen apps.
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  }

  win.once('ready-to-show', () => win.showInactive()) // don't steal focus at login
  win.on('closed', () => {
    win = null
    expandState = null
  })

  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    win.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }
  return win
}

// Keep a rectangle fully inside the work area of whichever display it is on.
function clampToWorkArea(b) {
  const { workArea: wa } = screen.getDisplayMatching(b)
  return {
    ...b,
    x: Math.min(Math.max(b.x, wa.x), wa.x + wa.width - b.width),
    y: Math.min(Math.max(b.y, wa.y), wa.y + wa.height - b.height)
  }
}

function expand() {
  if (expandState) return // already expanded
  const helmet = win.getBounds()
  const { workArea: wa } = screen.getDisplayMatching(helmet)
  const { width, height } = SIZES[MODE.EXPANDED]

  // Grow AWAY from the nearest screen edges: a helmet in the bottom-right
  // quarter opens up-and-left, one in the top-left opens down-and-right.
  const alignRight = helmet.x + helmet.width / 2 > wa.x + wa.width / 2
  const alignBottom = helmet.y + helmet.height / 2 > wa.y + wa.height / 2

  const panel = clampToWorkArea({
    x: alignRight ? helmet.x + helmet.width - width : helmet.x,
    y: alignBottom ? helmet.y + helmet.height - height : helmet.y,
    width,
    height
  })

  expandState = { helmet, panel, alignRight, alignBottom }
  win.setBounds(panel)
}

// Where the helmet is (collapsed) or WILL be once the panel collapses.
function helmetBounds() {
  if (!expandState) return win.getBounds()
  const { helmet, panel, alignRight, alignBottom } = expandState
  const now = win.getBounds()
  const { width, height } = SIZES[MODE.COLLAPSED]

  const moved =
    Math.abs(now.x - panel.x) > TOLERANCE || Math.abs(now.y - panel.y) > TOLERANCE

  // Not dragged: return the helmet exactly where it was.
  // Dragged: put the helmet in the panel's anchor corner, wherever it is now.
  return moved
    ? clampToWorkArea({
        x: alignRight ? now.x + now.width - width : now.x,
        y: alignBottom ? now.y + now.height - height : now.y,
        width,
        height
      })
    : helmet
}

function collapse() {
  if (!expandState) return // already collapsed
  const target = helmetBounds()
  expandState = null
  win.setBounds(target)
  savePosition()
}

// Remember the helmet's position for the next launch. Called after a drag
// ends and after collapsing. Works mid-expand too (saves where the helmet
// will land), so quitting while expanded keeps the right spot.
export function savePosition() {
  if (!win || win.isDestroyed()) return
  const { x, y } = helmetBounds()
  getStore().set('window', { x, y })
}

export const getWindow = () => (win && !win.isDestroyed() ? win : null)

// Used when a second copy of the app is launched: surface the existing one.
export function showWidget() {
  if (!getWindow()) return
  win.showInactive()
  win.moveTop()
}

export function toggleVisible() {
  if (!getWindow()) return
  if (win.isVisible()) win.hide()
  else showWidget()
}

// 'floating' keeps it above normal windows but below system UI on macOS
// (menus, notifications). Windows/Linux treat the level as plain "on top".
export function applyAlwaysOnTop(enabled) {
  getWindow()?.setAlwaysOnTop(enabled, 'floating')
}

// Tray -> "Reset position": back to the bottom-right corner (handy if the
// widget ends up somewhere awkward, e.g. after changing monitors).
export function resetPosition() {
  if (!getWindow()) return
  const wasExpanded = Boolean(expandState)
  expandState = null
  win.setBounds(defaultBounds())
  if (wasExpanded) expand() // re-open the panel, anchored to the new spot
  savePosition()
  showWidget()
}

export function registerWindowHandlers() {
  // ipcMain.handle pairs with ipcRenderer.invoke: the renderer gets a Promise
  // that resolves AFTER the resize, so it can time its animations around it.
  ipcMain.handle(IPC.SET_MODE, (_event, mode) => {
    if (!win || win.isDestroyed()) return null
    if (mode === MODE.EXPANDED) expand()
    else if (mode === MODE.COLLAPSED) collapse()
    else throw new Error(`Unknown mode: ${mode}`) // never trust renderer input
    return mode
  })
}
