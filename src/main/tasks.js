// The task "service" in MAIN: the single source of truth for tasks.
//
//   renderer ──invoke('tasks:apply', { type: 'cycle', id })──▶ main
//   main: validate → tasksReducer → save to disk → reply with the new list
//
// Main never trusts what the renderer sends: every field is checked, and main
// (not the renderer) creates ids and timestamps.
import { ipcMain } from 'electron'
import { IPC, STATUS } from '../shared/constants.js'
import { isStatus, makeTask, sanitizeTask, tasksReducer } from '../shared/tasks.js'
import { getStore } from './store.js'

// Shown on the very first launch only, as a quick how-to.
const WELCOME = [
  ['Click a status circle to change it', STATUS.IN_PROGRESS],
  ['Hover a task to edit or delete it', STATUS.NOT_STARTED],
  ['Press + to add your own task', STATUS.NOT_STARTED]
]

let tasks = null // in-memory copy of what is on disk

function load() {
  const store = getStore()
  if (!store.has('tasks')) {
    const now = Date.now()
    const seeded = WELCOME.map(([title, status], i) => makeTask(title, status, now + i))
    store.set('tasks', seeded)
    return seeded
  }
  const raw = store.get('tasks')
  return (Array.isArray(raw) ? raw : []).map(sanitizeTask).filter(Boolean)
}

const asId = (v) => (typeof v === 'string' && v ? v : null)

// Turn an untrusted request from the renderer into a safe reducer action.
function toAction(req, now) {
  switch (req?.type) {
    case 'add': {
      const task = makeTask(req.title, req.status, now)
      if (!task.title) throw new Error('Title is required')
      return { type: 'add', task }
    }
    case 'update':
      return {
        type: 'update',
        id: asId(req.id),
        title: req.title,
        status: isStatus(req.status) ? req.status : undefined,
        now
      }
    case 'cycle':
      return { type: 'cycle', id: asId(req.id), now }
    case 'remove':
      return { type: 'remove', ids: (Array.isArray(req.ids) ? req.ids : []).filter(asId) }
    case 'restore':
      return {
        type: 'restore',
        tasks: (Array.isArray(req.tasks) ? req.tasks : []).map(sanitizeTask).filter(Boolean)
      }
    default:
      throw new Error(`Unknown task request: ${req?.type}`)
  }
}

// Other parts of main (the tray tooltip) can listen for task changes.
const listeners = new Set()
export function onTasksChanged(fn) {
  listeners.add(fn)
  if (tasks) fn(tasks)
}

export function registerTaskHandlers() {
  tasks = load()

  ipcMain.handle(IPC.TASKS_LIST, () => tasks)

  ipcMain.handle(IPC.TASKS_APPLY, (_event, req) => {
    const action = toAction(req, Date.now())
    tasks = tasksReducer(tasks, action)
    getStore().set('tasks', tasks) // saved immediately, every change
    listeners.forEach((fn) => fn(tasks))
    return { tasks, id: action.task?.id ?? null } // id of a newly added task
  })
}
