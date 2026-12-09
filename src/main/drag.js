// Window dragging driven by the MAIN process.
//
// Why not move the window from the renderer using mouse events?
// The page only receives mouse coordinates while the pointer is over (or
// captured by) the window, and on mixed-DPI setups those coordinates can be
// off. Main can instead ask the OS directly where the cursor is
// (screen.getCursorScreenPoint) and move the window to follow it, ~60x/sec,
// until the renderer reports that the mouse button was released.
import { BrowserWindow, ipcMain, screen } from 'electron'
import { IPC } from '../shared/constants.js'

const FRAME_MS = 16 // ~60 fps

let active = null // { timer } while a drag is in progress

function stopDrag() {
  if (active) clearInterval(active.timer)
  active = null
}

// onDragEnd: called when the user lets go (used to save the new position).
export function registerDragHandlers({ onDragEnd } = {}) {
  ipcMain.on(IPC.DRAG_START, (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (!win) return
    stopDrag()

    // Remember where inside the window the cursor "grabbed" it, so the window
    // keeps that same offset from the cursor instead of jumping.
    const cursor = screen.getCursorScreenPoint()
    const bounds = win.getBounds()
    const offset = { x: cursor.x - bounds.x, y: cursor.y - bounds.y }

    const timer = setInterval(() => {
      if (win.isDestroyed()) return stopDrag()
      const c = screen.getCursorScreenPoint()
      // setBounds with a fixed width/height (rather than setPosition) avoids a
      // known Windows quirk where the window slowly grows when dragged across
      // monitors with different scaling.
      win.setBounds({
        x: c.x - offset.x,
        y: c.y - offset.y,
        width: bounds.width,
        height: bounds.height
      })
    }, FRAME_MS)

    active = { timer }
  })

  ipcMain.on(IPC.DRAG_END, () => {
    stopDrag()
    onDragEnd?.()
  })
}
