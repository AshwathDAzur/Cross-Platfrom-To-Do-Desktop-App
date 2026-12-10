// The widget's look: THEME.HUD (helmet + digital panel) or THEME.EXPLORER
// (monkey + old-paper map panel).
//
// Main owns it, like the tasks: the toggle button (in the page) and the tray
// menu (in main) both ask main to switch, and main tells the page. So the two
// can never disagree. It lives in memory only, which is why every launch
// starts with the helmet.
import { ipcMain } from 'electron'
import { IPC, THEME } from '../shared/constants.js'
import { getWindow } from './window.js'

let current = THEME.HUD
const listeners = new Set()

export const getTheme = () => current

export function onThemeChange(fn) {
  listeners.add(fn)
}

export function setTheme(theme) {
  // Validate: the request may come from the page, and main trusts nothing.
  if (!Object.values(THEME).includes(theme)) throw new Error(`Unknown theme: ${theme}`)
  if (theme === current) return
  current = theme
  getWindow()?.webContents.send(IPC.THEME_CHANGED, current)
  for (const fn of listeners) fn(current)
}

export const toggleTheme = () =>
  setTheme(current === THEME.HUD ? THEME.EXPLORER : THEME.HUD)

export function registerThemeHandlers() {
  ipcMain.handle(IPC.THEME_GET, () => current)
  ipcMain.handle(IPC.THEME_SET, (_event, theme) => {
    setTheme(theme)
    return current
  })
}
