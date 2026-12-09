// "Launch at login", per OS:
//   Windows / macOS: Electron's built-in login-item API.
//   Linux: no built-in API, so we use the freedesktop standard: a .desktop
//          file in ~/.config/autostart/ that the desktop starts at login.
//
// Only offered in the INSTALLED app. In dev, the executable is the generic
// electron.exe from node_modules, so registering it would launch the wrong
// thing at login.
import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { APP_NAME } from '../shared/constants.js'

const linuxFile = () => path.join(app.getPath('appData'), 'autostart', `${app.getName()}.desktop`)

export const canAutoLaunch = () => app.isPackaged

export function isAutoLaunchOn() {
  if (!canAutoLaunch()) return false
  if (process.platform === 'linux') return fs.existsSync(linuxFile())
  return app.getLoginItemSettings().openAtLogin
}

export function setAutoLaunch(enabled) {
  if (!canAutoLaunch()) return
  if (process.platform === 'linux') {
    const file = linuxFile()
    if (enabled) {
      // An AppImage runs from a temp mount; $APPIMAGE is its real file path.
      const exec = process.env.APPIMAGE || process.execPath
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(
        file,
        ['[Desktop Entry]', 'Type=Application', `Name=${APP_NAME}`, `Exec="${exec}"`, 'X-GNOME-Autostart-enabled=true', ''].join('\n')
      )
    } else {
      fs.rmSync(file, { force: true })
    }
    return
  }
  app.setLoginItemSettings({ openAtLogin: enabled })
}
