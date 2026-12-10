// Wellness reminders: the scheduler. Decides WHEN to remind; the speech cloud
// that shows the message is a separate concern (onReminder listeners).
//
// How it works:
//   - Every reminder has a due time. One check runs every 30 s and shows the
//     most overdue reminder. Comparing clock times (instead of one setInterval
//     per reminder) stays correct when the computer sleeps.
//   - One at a time, at least GAP_MIN minutes apart, so reminders never pile up.
//   - Away from the desk (no mouse/keyboard for AWAY_SEC, screen locked, or
//     asleep)? Nothing is shown, and on return every timer starts fresh: you
//     just took a break, so "time for a walk" right away would be silly.
//   - Settings (on/off, which reminders) are saved. "Pause for 1 hour" and the
//     schedule itself live in memory, so every launch starts fresh.
//
// Dev only: ASH_WELLNESS_SPEED=60 makes one hour last one minute, for testing.
import { app, powerMonitor } from 'electron'
import { REMINDERS, freshSchedule, getReminder, pickDue, randomMessage } from '../shared/reminders.js'
import { getSetting, setSetting } from './settings.js'

const SPEED = app.isPackaged ? 1 : Number(process.env.ASH_WELLNESS_SPEED) || 1
const MINUTE = 60_000 / SPEED // one "minute" of reminder time, in ms
const GAP_MIN = 5 // at least 5 minutes between two reminders
const SNOOZE_MIN = 10 // "Later" asks again after 10 minutes
const AWAY_SEC = 5 * 60 // idle this long (real seconds) = away from the desk
const TICK_MS = Math.max(1000, Math.min(30_000, MINUTE / 2))

let schedule = {} // { [reminderId]: dueAtMs }
let lastShownAt = 0
let pausedUntil = 0 // ms timestamp; 0 = not paused
let away = false
let isBusy = () => false // true while a reminder is still on screen
const reminderListeners = new Set()
const changeListeners = new Set()

// ---------------------------------------------------------------- events ---
// fn({ id, label, text }) is called when a reminder should be shown.
export function onReminder(fn) {
  reminderListeners.add(fn)
}
// fn() is called when settings or pause state change (to refresh the tray).
export function onWellnessChange(fn) {
  changeListeners.add(fn)
}
const changed = () => changeListeners.forEach((fn) => fn())

function show(reminder) {
  const payload = { id: reminder.id, label: reminder.label, text: randomMessage(reminder) }
  lastShownAt = Date.now()
  if (!app.isPackaged) console.log(`[wellness] ${new Date().toLocaleTimeString()} ${payload.id}: ${payload.text}`)
  reminderListeners.forEach((fn) => fn(payload))
}

// --------------------------------------------------------------- state ---
const isEnabled = () => getSetting('wellnessEnabled')
const offList = () => getSetting('wellnessOff')

export function getWellnessState() {
  return { enabled: isEnabled(), off: offList(), pausedUntil, minuteMs: MINUTE }
}

// Start every timer over (at launch, on return from being away, on resume).
function restart() {
  schedule = freshSchedule(Date.now(), MINUTE)
  lastShownAt = 0
}

// ------------------------------------------------------------- the check ---
function tick() {
  const now = Date.now()

  // Away from the desk? Wait. Back again? Start fresh.
  if (away || powerMonitor.getSystemIdleTime() >= AWAY_SEC) {
    if (powerMonitor.getSystemIdleTime() < 60) {
      away = false
      restart()
    } else {
      away = true
    }
    return
  }

  // A pause that has run out ends by itself.
  if (pausedUntil && now >= pausedUntil) {
    pausedUntil = 0
    restart()
    changed()
  }
  if (!isEnabled() || pausedUntil) return
  // Never replace a reminder that is still showing; the gap starts after it.
  if (isBusy()) {
    lastShownAt = now
    return
  }
  if (now - lastShownAt < GAP_MIN * MINUTE) return // keep them spaced out

  const due = pickDue(schedule, offList(), now)
  if (!due) return
  schedule[due.id] = now + due.everyMin * MINUTE // next time for this one
  show(due)
}

// ------------------------------------------------------------- actions ---
export function setWellnessEnabled(enabled) {
  setSetting('wellnessEnabled', !!enabled)
  if (enabled) restart()
  changed()
}

export function setReminderOn(id, on) {
  const reminder = getReminder(id)
  if (!reminder) return // ignore unknown ids
  const off = offList().filter((x) => x !== id)
  if (!on) off.push(id)
  setSetting('wellnessOff', off)
  // Switched back on: count its interval from now, don't fire immediately.
  if (on) schedule[id] = Date.now() + reminder.everyMin * MINUTE
  changed()
}

export function pauseWellness(minutes) {
  pausedUntil = Date.now() + minutes * MINUTE
  changed()
}

export function resumeWellness() {
  pausedUntil = 0
  restart()
  changed()
}

// "Later" on the speech cloud: ask about this one again in a few minutes.
export function snoozeReminder(id) {
  if (getReminder(id)) schedule[id] = Date.now() + SNOOZE_MIN * MINUTE
}

// Dev/testing: show a reminder right away (a random one if no id is given).
export function showReminderNow(id) {
  show(getReminder(id) ?? REMINDERS[Math.floor(Math.random() * REMINDERS.length)])
}

// Call once, after the app is ready (powerMonitor needs that).
// busy(): optional, returns true while a reminder is still on screen.
export function initWellness({ busy } = {}) {
  if (busy) isBusy = busy
  restart()
  powerMonitor.on('lock-screen', () => (away = true))
  powerMonitor.on('suspend', () => (away = true))
  setInterval(tick, TICK_MS)
  if (SPEED !== 1) console.log(`[wellness] dev speed x${SPEED}: 1 hour = ${60 / SPEED} min`)
}
