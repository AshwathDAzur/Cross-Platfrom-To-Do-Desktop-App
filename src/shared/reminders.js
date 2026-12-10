// Wellness reminders: what they are, how often, and the pure "what's due?" logic.
// No timers or Electron here (that is main/wellness.js), so this is easy to
// reason about and to test.
//
// Messages are short on purpose: they appear in a small speech cloud next to
// the widget. Each reminder has a few wordings, picked at random, so it
// doesn't feel like the same nag every time.

export const REMINDERS = [
  {
    id: 'eyes',
    label: 'Rest your eyes',
    everyMin: 30,
    messages: [
      'Look at something far away for 20 seconds.',
      'Eyes off the screen! Gaze out a window for a bit.',
      'Blink a few times and rest your eyes.'
    ]
  },
  {
    id: 'posture',
    label: 'Posture check',
    everyMin: 45,
    messages: [
      'Posture check: sit tall, shoulders back.',
      'Feet flat, back straight. Nice!',
      'Unclench your jaw and drop your shoulders.'
    ]
  },
  {
    id: 'water',
    label: 'Drink water',
    everyMin: 60,
    messages: [
      "It's been an hour. Time for some water!",
      'Sip sip! Grab a glass of water.',
      'Stay hydrated: drink some water.'
    ]
  },
  {
    id: 'stretch',
    label: 'Stretch',
    everyMin: 90,
    messages: [
      'Roll your shoulders and stretch your neck.',
      'Stretch your arms up high. Feels good!',
      'Stand up and stretch for a moment.'
    ]
  },
  {
    id: 'walk',
    label: 'Take a walk',
    everyMin: 120,
    messages: [
      'Two hours sitting! Take a quick walk.',
      'Time to stand up and walk around.',
      'Go for a short walk, I will wait here!'
    ]
  },
  {
    id: 'breathe',
    label: 'Breathe',
    everyMin: 150,
    messages: [
      'Pause and take 3 slow, deep breaths.',
      'Breathe in... and out. Slowly, three times.'
    ]
  }
]

export const REMINDER_IDS = REMINDERS.map((r) => r.id)
export const getReminder = (id) => REMINDERS.find((r) => r.id === id)

// A fresh schedule: each reminder is first due one full interval from `now`.
//   minuteMs lets dev mode shrink time (see main/wellness.js).
export function freshSchedule(now, minuteMs) {
  return Object.fromEntries(REMINDERS.map((r) => [r.id, now + r.everyMin * minuteMs]))
}

// Which reminder should be shown now, if any?
//   schedule: { [id]: dueAtMs }    off: ids the user switched off
// Returns the most overdue enabled reminder, or null. Showing only ONE at a
// time (and spacing them out) is the caller's job.
export function pickDue(schedule, off, now) {
  let best = null
  for (const r of REMINDERS) {
    if (off.includes(r.id)) continue
    const due = schedule[r.id]
    if (due <= now && (best === null || due < schedule[best.id])) best = r
  }
  return best
}

export function randomMessage(reminder, random = Math.random) {
  return reminder.messages[Math.floor(random() * reminder.messages.length)]
}
