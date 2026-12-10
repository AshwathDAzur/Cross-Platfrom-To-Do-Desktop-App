// The wellness speech cloud: a small window of its own, placed next to the
// widget so it looks like Mango is speaking.
//
// Why a separate window instead of drawing inside the widget? The widget
// window is exactly Mango-sized; growing it would disturb dragging, expanding
// and the saved position. A second window leaves all of that untouched.
//
//   - Never steals focus (focusable: false): you keep typing where you were.
//   - Sits beside the widget, on the side with room, without overlapping it
//     (so Mango's own buttons stay clickable).
//   - Follows the widget while it is dragged; closes if the widget is hidden.
//   - The page closes itself after 30 s (paused while hovered) or on a click,
//     and tells main which button was used. A safety net closes it anyway.
//   - Tells the widget when a reminder opens and closes, so Mango (or the
//     helmet) can "say" it. Follows theme switches: cloud <-> HUD box.
import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { join } from 'node:path'
import { BUBBLE_ACTION, BUBBLE_SHOW_MS, BUBBLE_SIDE, BUBBLE_SIZE, IPC, MODE, SIZES } from '../shared/constants.js'
import { getWindow } from './window.js'
import { getTheme, onThemeChange } from './theme.js'
import { snoozeReminder } from './wellness.js'

const isMac = process.platform === 'darwin'

// Where Mango's mouth is inside the collapsed widget (face at top 26 px,
// mouth 61 px down the face), and where the tail tip is inside the cloud.
const MOUTH_Y = 26 + 61
const PANEL_HEADER_Y = 28 // expanded: point at the panel's header instead
const TAIL_TIP_Y = 66
const SAFETY_MS = 5 * 60_000 // if the page never answers, close anyway

let bubble = null // the cloud window, while one is shown
let current = null // { id } of the reminder on screen
let side = null
let safetyTimer = null

// Work out where the cloud goes for a widget at bounds `w`.
function placeBeside(w) {
  const { workArea: wa } = screen.getDisplayMatching(w)
  const { width, height } = BUBBLE_SIZE

  const leftX = w.x - width
  const rightX = w.x + w.width
  const roomLeft = leftX >= wa.x
  const roomRight = rightX + width <= wa.x + wa.width
  // Prefer the side facing the middle of the screen (more room, and it reads
  // naturally), unless only the other side has space.
  const widgetOnRight = w.x + w.width / 2 > wa.x + wa.width / 2
  const s = widgetOnRight
    ? roomLeft || !roomRight
      ? BUBBLE_SIDE.LEFT
      : BUBBLE_SIDE.RIGHT
    : roomRight || !roomLeft
      ? BUBBLE_SIDE.RIGHT
      : BUBBLE_SIDE.LEFT

  const expanded = w.height > SIZES[MODE.COLLAPSED].height
  const anchorY = w.y + (expanded ? PANEL_HEADER_Y : MOUTH_Y)
  const x = s === BUBBLE_SIDE.LEFT ? leftX : rightX
  const y = anchorY - TAIL_TIP_Y
  return {
    side: s,
    bounds: {
      x: Math.min(Math.max(x, wa.x), wa.x + wa.width - width),
      y: Math.min(Math.max(y, wa.y), wa.y + wa.height - height),
      width,
      height
    }
  }
}

const isOpen = () => Boolean(bubble && !bubble.isDestroyed())
export const isBubbleOpen = isOpen

// Let the widget know, so the face can talk while the cloud is open.
const setSpeaking = (on) => getWindow()?.webContents.send(IPC.SPEAKING, on)

export function closeBubble() {
  clearTimeout(safetyTimer)
  const wasOpen = isOpen()
  if (wasOpen) bubble.destroy()
  bubble = null
  current = null
  if (wasOpen) setSpeaking(false)
}

// Show a reminder. Returns false if there is no visible widget to speak from.
export function showBubble({ id, text }) {
  const widget = getWindow()
  if (!widget || !widget.isVisible()) return false
  closeBubble() // a newer reminder replaces an older one

  const place = placeBeside(widget.getBounds())
  side = place.side
  current = { id }

  bubble = new BrowserWindow({
    ...place.bounds,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    focusable: false, // clicks work, but keyboard focus stays where you are
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false
    }
  })
  // 'pop-up-menu' is one level above the widget's 'floating', so the cloud is
  // never hidden behind it.
  bubble.setAlwaysOnTop(true, 'pop-up-menu')
  if (isMac) bubble.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

  const win = bubble
  win.once('ready-to-show', () => {
    if (win.isDestroyed()) return
    win.showInactive()
    setSpeaking(true) // the face starts "saying" it as the cloud appears
  })
  win.on('closed', () => {
    if (bubble === win) {
      bubble = null
      current = null
      setSpeaking(false)
    }
  })

  // The message travels in the URL: it is ours (from shared/reminders.js),
  // and the page needs it before its first paint.
  const query = { id, text, side, theme: getTheme() }
  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    win.loadURL(`${process.env.ELECTRON_RENDERER_URL}/bubble.html?${new URLSearchParams(query)}`)
  } else {
    win.loadFile(join(__dirname, '../renderer/bubble.html'), { query })
  }

  safetyTimer = setTimeout(closeBubble, Math.max(SAFETY_MS, 2 * BUBBLE_SHOW_MS))
  return true
}

// Keep the cloud next to the widget while it is dragged, expanded or collapsed.
function follow() {
  const widget = getWindow()
  if (!isOpen() || !widget) return
  const place = placeBeside(widget.getBounds())
  if (place.side !== side) {
    side = place.side
    bubble.webContents.send(IPC.BUBBLE_SIDE, side) // flip the tail
  }
  bubble.setBounds(place.bounds)
}

// Call once, after the widget window exists.
export function initBubble(widget) {
  widget.on('move', follow)
  widget.on('resize', follow)
  widget.on('hide', closeBubble)
  widget.on('closed', closeBubble)
  // Switched helmet <-> monkey while a reminder is showing: restyle it.
  onThemeChange((theme) => isOpen() && bubble.webContents.send(IPC.THEME_CHANGED, theme))

  const actions = new Set(Object.values(BUBBLE_ACTION))
  ipcMain.on(IPC.BUBBLE_ACTION, (event, action) => {
    // Only the cloud window may send this, and only known actions.
    if (!isOpen() || event.sender !== bubble.webContents || !actions.has(action)) return
    if (action === BUBBLE_ACTION.LATER) snoozeReminder(current.id)
    if (!app.isPackaged) console.log(`[wellness] ${current.id}: ${action}`)
    closeBubble()
  })
}
