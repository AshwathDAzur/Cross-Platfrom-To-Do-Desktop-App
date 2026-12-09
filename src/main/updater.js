// Auto-update, via electron-updater + GitHub Releases.
//
// How it works:
//   1. The installed app contains resources/app-update.yml, written by
//      electron-builder from the `publish` section of electron-builder.yml.
//      It says "releases live in AshwathDAzur/Cross-Platfrom-To-Do-Desktop-App".
//   2. A check downloads latest.yml (Windows), latest-mac.yml or
//      latest-linux.yml from the newest PUBLISHED release. Drafts are invisible.
//   3. If its version is higher than app.getVersion(), the installer is
//      downloaded in the background (only the changed blocks when possible,
//      using the .blockmap files) and its SHA-512 checksum is verified.
//   4. It installs when the app quits, or at once via "Restart to update".
//
// Only the INSTALLED app updates: in dev there is nothing to replace.
// Platform notes: Windows (NSIS) and Linux AppImage update silently. macOS
// refuses to install updates into an unsigned app, so there the check works
// but the install fails until the app is signed (Phase 7, step 4).
import { app, Notification } from 'electron'
import { autoUpdater } from 'electron-updater'
import fs from 'node:fs'
import path from 'node:path'
import { APP_NAME } from '../shared/constants.js'

const FIRST_CHECK_DELAY_MS = 10 * 1000 // let startup finish first
const CHECK_EVERY_MS = 6 * 60 * 60 * 1000 // then every 6 hours

// What the updater is doing right now. The tray menu label is derived from it.
//   idle | checking | downloading {version, percent} | ready {version}
let state = { phase: 'idle' }
const listeners = new Set()
// True when the user clicked "Check for updates": only then do we report
// "you're up to date" or errors. Automatic checks stay silent unless an
// update is actually ready.
let userAsked = false

export const canUpdate = () => app.isPackaged
export const getUpdateState = () => state
export function onUpdateStateChange(fn) {
  listeners.add(fn)
}

function setState(next) {
  state = next
  for (const fn of listeners) fn(state)
}

function notify(body) {
  if (Notification.isSupported()) new Notification({ title: APP_NAME, body }).show()
}

// ------------------------------------------------------------------ log ---
// A small log file, so update problems on an installed copy can be diagnosed:
//   Windows: %APPDATA%\hud-todo-widget\logs\updater.log
function makeLogger() {
  const file = path.join(app.getPath('userData'), 'logs', 'updater.log')
  const write = (level, args) => {
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      // Keep it small: start over once it passes 1 MB.
      if (fs.existsSync(file) && fs.statSync(file).size > 1_000_000) fs.rmSync(file)
      const text = args.map((a) => (a instanceof Error ? a.stack : String(a))).join(' ')
      fs.appendFileSync(file, `${new Date().toISOString()} [${level}] ${text}\n`)
    } catch {
      // Logging must never break the app.
    }
  }
  return {
    info: (...a) => write('info', a),
    warn: (...a) => write('warn', a),
    error: (...a) => write('error', a),
    debug: () => {}
  }
}

// --------------------------------------------------------------- events ---
function wireEvents() {
  autoUpdater.on('checking-for-update', () => setState({ phase: 'checking' }))

  autoUpdater.on('update-available', (info) =>
    setState({ phase: 'downloading', version: info.version, percent: 0 })
  )

  autoUpdater.on('download-progress', (p) => {
    const percent = Math.floor(p.percent)
    // Fires many times a second; only rebuild the menu when the number changes.
    if (state.phase === 'downloading' && percent !== state.percent) {
      setState({ ...state, percent })
    }
  })

  autoUpdater.on('update-not-available', () => {
    setState({ phase: 'idle' })
    if (userAsked) notify(`You're up to date (version ${app.getVersion()}).`)
    userAsked = false
  })

  autoUpdater.on('update-downloaded', (info) => {
    setState({ phase: 'ready', version: info.version })
    notify(`Version ${info.version} is ready. It installs when you quit, or choose "Restart to update" in the menu.`)
    userAsked = false
  })

  autoUpdater.on('error', (err) => {
    // Already written to updater.log by electron-updater's logger.
    setState({ phase: 'idle' })
    if (userAsked) notify(`Couldn't check for updates: ${err?.message ?? err}`)
    userAsked = false
  })
}

// ------------------------------------------------------------ actions ---
export function checkForUpdates({ manual = false } = {}) {
  if (!canUpdate()) return
  // Already busy, or already downloaded: nothing to do.
  if (state.phase !== 'idle') return
  userAsked = manual
  // Failures arrive through the 'error' event above; this catch only stops an
  // "unhandled promise rejection" warning.
  autoUpdater.checkForUpdates().catch(() => {})
}

// Quit now and run the downloaded installer, then start the new version.
// (true, true) = install silently (no installer window), relaunch afterwards.
export function installNow() {
  if (state.phase === 'ready') autoUpdater.quitAndInstall(true, true)
}

export function initUpdater() {
  if (!canUpdate()) return
  autoUpdater.logger = makeLogger()
  autoUpdater.autoDownload = true // download as soon as an update is found
  autoUpdater.autoInstallOnAppQuit = true // ...and install it on the next quit
  wireEvents()
  setTimeout(checkForUpdates, FIRST_CHECK_DELAY_MS)
  setInterval(checkForUpdates, CHECK_EVERY_MS)
}
