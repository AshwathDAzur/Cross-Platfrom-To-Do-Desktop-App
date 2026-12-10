// User preferences, saved in the same widget-data.json under "settings".
// (Launch-at-login is NOT stored here: the OS itself is the source of truth
// for that, so we always read it back from the OS. See autoLaunch.js.)
import { getStore } from './store.js'

const DEFAULTS = {
  alwaysOnTop: true, // float above other windows (toggle in the tray menu)
  wellnessEnabled: true, // wellness reminders on/off (tray > Wellness reminders)
  wellnessOff: [] // ids of individual reminders the user switched off
}

export function getSetting(key) {
  return getStore().get(`settings.${key}`, DEFAULTS[key])
}

export function setSetting(key, value) {
  getStore().set(`settings.${key}`, value)
}
