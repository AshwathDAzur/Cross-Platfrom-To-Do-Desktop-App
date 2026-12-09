import { useEffect, useMemo, useState } from 'react'
import { sortForDisplay } from '../../../shared/tasks.js'
import { countByStatus } from '../lib/taskStats.js'

// The task store for the renderer. Since Phase 5 the real data lives in the
// MAIN process (and on disk); this hook is a thin client for it:
//
//   load:   tasks = await widget.tasks.list()
//   change: { tasks } = await widget.tasks.apply({ type: 'cycle', id })
//
// Main replies with the full, saved list, so the UI always shows exactly what
// is on disk. (Local IPC takes well under a millisecond, so it feels instant.)
// Components use the same API as in Phase 4: none of them had to change.
export function useTasks() {
  const [tasks, setTasks] = useState(null) // null = not loaded yet

  useEffect(() => {
    window.widget.tasks.list().then(setTasks)
  }, [])

  const actions = useMemo(() => {
    async function apply(request) {
      try {
        const result = await window.widget.tasks.apply(request)
        setTasks(result.tasks)
        return result
      } catch (err) {
        console.error('Task change rejected by main:', err)
        return { id: null }
      }
    }
    return {
      // Resolves to the new task's id (used to scroll to it and flash it).
      add: async (title, status) => (await apply({ type: 'add', title, status })).id,
      update: (id, { title, status }) => apply({ type: 'update', id, title, status }),
      cycle: (id) => apply({ type: 'cycle', id }),
      remove: (ids) => apply({ type: 'remove', ids }),
      restore: (removedTasks) => apply({ type: 'restore', tasks: removedTasks })
    }
  }, [])

  const list = tasks ?? []
  const sorted = useMemo(() => sortForDisplay(list), [tasks])
  const counts = useMemo(() => countByStatus(list), [tasks])

  return { ready: tasks !== null, tasks: list, sorted, counts, ...actions }
}
