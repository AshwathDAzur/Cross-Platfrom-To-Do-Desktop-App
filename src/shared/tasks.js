// Task logic shared by BOTH processes:
//   - main uses it to apply changes and save them (the source of truth)
//   - the renderer uses the read-only helpers (sorting, next status)
//
// tasksReducer is PURE: (oldTasks, action) -> newTasks, with no clock,
// randomness or I/O inside. Callers pass `now` and pre-built tasks in.
import { STATUS, STATUS_ORDER, TITLE_MAX } from './constants.js'

// Collapse whitespace/newlines, trim, and cap the length.
export function cleanTitle(title) {
  return String(title ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, TITLE_MAX)
}

export const isStatus = (s) => STATUS_ORDER.includes(s)

export function makeTask(title, status = STATUS.NOT_STARTED, now = Date.now()) {
  const st = isStatus(status) ? status : STATUS.NOT_STARTED
  return {
    id: crypto.randomUUID(),
    title: cleanTitle(title),
    status: st,
    createdAt: now,
    updatedAt: now,
    completedAt: st === STATUS.COMPLETED ? now : null
  }
}

// Data from disk (or from the renderer, for undo) is never trusted blindly:
// returns a clean task, or null if it can't be repaired.
export function sanitizeTask(t) {
  if (!t || typeof t !== 'object') return null
  const title = cleanTitle(t.title)
  if (!title || typeof t.id !== 'string' || !t.id) return null
  const num = (v, fallback) => (Number.isFinite(v) ? v : fallback)
  const status = isStatus(t.status) ? t.status : STATUS.NOT_STARTED
  const createdAt = num(t.createdAt, Date.now())
  return {
    id: t.id,
    title,
    status,
    createdAt,
    updatedAt: num(t.updatedAt, createdAt),
    completedAt: status === STATUS.COMPLETED ? num(t.completedAt, createdAt) : null
  }
}

export function nextStatus(status) {
  const i = STATUS_ORDER.indexOf(status)
  return STATUS_ORDER[(i + 1) % STATUS_ORDER.length]
}

function withStatus(task, status, now) {
  if (task.status === status) return task
  return {
    ...task,
    status,
    updatedAt: now,
    completedAt: status === STATUS.COMPLETED ? now : null
  }
}

export function tasksReducer(tasks, action) {
  switch (action.type) {
    case 'add':
      return [...tasks, action.task]

    case 'update':
      return tasks.map((t) => {
        if (t.id !== action.id) return t
        const title = cleanTitle(action.title) || t.title // never blank a title
        return withStatus({ ...t, title, updatedAt: action.now }, action.status ?? t.status, action.now)
      })

    case 'cycle':
      return tasks.map((t) => (t.id === action.id ? withStatus(t, nextStatus(t.status), action.now) : t))

    case 'remove': {
      const ids = new Set(action.ids)
      return tasks.filter((t) => !ids.has(t.id))
    }

    case 'restore': {
      // Undo: put removed tasks back (skipping any that somehow still exist).
      const existing = new Set(tasks.map((t) => t.id))
      return [...tasks, ...action.tasks.filter((t) => !existing.has(t.id))]
    }

    default:
      throw new Error(`Unknown task action: ${action.type}`)
  }
}

// Display order: active tasks oldest-first (a stable order that doesn't jump
// around while you work), then completed tasks, most recently finished first.
export function sortForDisplay(tasks) {
  const active = tasks
    .filter((t) => t.status !== STATUS.COMPLETED)
    .sort((a, b) => a.createdAt - b.createdAt)
  const done = tasks
    .filter((t) => t.status === STATUS.COMPLETED)
    .sort((a, b) => b.completedAt - a.completedAt)
  return [...active, ...done]
}
