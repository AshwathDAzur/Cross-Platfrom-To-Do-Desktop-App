import { useRef, useState } from 'react'
import HudFrame from './HudFrame.jsx'
import MapFrame from './MapFrame.jsx'
import Clock from './Clock.jsx'
import Face from '../helmet/Face.jsx'
import TaskList from '../tasks/TaskList.jsx'
import TaskForm from '../tasks/TaskForm.jsx'
import UndoToast from '../tasks/UndoToast.jsx'
import { useWindowDrag } from '../../hooks/useWindowDrag.js'
import { useUndo } from '../../hooks/useUndo.js'
import { STATUS } from '../../../../shared/constants.js'
import './hud.css'

// The expanded HUD. Inside the SAME fixed rectangle it shows either the task
// list or the add/edit form (no popups, no extra windows).
//   view = { name: 'list' }  |  { name: 'form', task? }   (task => editing)
export default function HudPanel({ store, closing, onCollapse, explorer }) {
  const [view, setView] = useState({ name: 'list' })
  const [highlightId, setHighlightId] = useState(null)
  const flashTimer = useRef(null)
  const undo = useUndo(5000)

  // The header drags the window; presses on its buttons are left alone.
  const headerDrag = useWindowDrag({ ignore: 'button' })
  const inForm = view.name === 'form'

  function flash(id) {
    clearTimeout(flashTimer.current)
    setHighlightId(id)
    flashTimer.current = setTimeout(() => setHighlightId(null), 1200)
  }

  async function handleSave({ title, status }) {
    const editing = view.task
    setView({ name: 'list' })
    if (editing) {
      store.update(editing.id, { title, status })
      flash(editing.id)
    } else {
      flash(await store.add(title, status)) // main creates the id; wait for it
    }
  }

  function handleDelete(task) {
    store.remove([task.id])
    undo.show('Task deleted', [task])
  }

  function handleClearCompleted() {
    const done = store.tasks.filter((t) => t.status === STATUS.COMPLETED)
    store.remove(done.map((t) => t.id))
    undo.show(`${done.length} completed cleared`, done)
  }

  function handleUndo() {
    store.restore(undo.offer.payload)
    undo.clear()
  }

  return (
    <section className={`hud ${closing ? 'hud--out' : 'hud--in'}`} aria-label="Tasks">
      {/* Same panel, same layout: only the decoration and the colours
          (explorer.css) change with the theme. */}
      {explorer ? <MapFrame /> : <HudFrame />}

      <header className="hud-header" {...headerDrag}>
        <button
          type="button"
          className="hud-icon-btn hud-mini"
          onClick={onCollapse}
          aria-label="Collapse"
          title="Collapse (Esc)"
        >
          <Face explorer={explorer} />
        </button>

        <Clock />

        <button
          type="button"
          className="hud-icon-btn hud-add"
          onClick={() => setView({ name: 'form' })}
          disabled={inForm}
          aria-label="Add task"
          title="Add task"
        >
          +
        </button>
      </header>

      <div className={`hud-body ${undo.offer ? 'hud-body--toast' : ''}`}>
        {inForm ? (
          <TaskForm
            key={view.task?.id ?? 'new'}
            task={view.task}
            onSave={handleSave}
            onCancel={() => setView({ name: 'list' })}
          />
        ) : (
          <TaskList
            tasks={store.sorted}
            counts={store.counts}
            highlightId={highlightId}
            onCycle={store.cycle}
            onEdit={(task) => setView({ name: 'form', task })}
            onDelete={handleDelete}
            onClearCompleted={handleClearCompleted}
          />
        )}
      </div>

      {undo.offer && !inForm && (
        <UndoToast
          key={undo.offer.key}
          message={undo.offer.message}
          durationMs={undo.timeoutMs}
          onUndo={handleUndo}
        />
      )}
    </section>
  )
}
