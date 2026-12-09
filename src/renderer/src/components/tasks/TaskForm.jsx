import { useEffect, useRef, useState } from 'react'
import { StatusIcon, statusVariant } from './StatusChip.jsx'
import { STATUS, STATUS_LABEL, STATUS_ORDER, TITLE_MAX } from '../../../../shared/constants.js'

// Add OR edit, inside the same panel (no popup). Pass `task` to edit it.
//   Enter = save   ·   Esc = cancel (and does NOT collapse the panel)
export default function TaskForm({ task, onSave, onCancel }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [status, setStatus] = useState(task?.status ?? STATUS.NOT_STARTED)
  const inputRef = useRef(null)

  // Focus the title box with the cursor at the end, ready to type.
  useEffect(() => {
    const el = inputRef.current
    el?.focus()
    el?.setSelectionRange(el.value.length, el.value.length)
  }, [])

  const clean = title.replace(/\s+/g, ' ').trim()

  function submit(e) {
    e?.preventDefault()
    if (clean) onSave({ title: clean, status })
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      // preventDefault marks the event as handled, so App's Esc-to-collapse
      // listener (on window) ignores it.
      e.preventDefault()
      onCancel()
    } else if (e.key === 'Enter' && e.target === inputRef.current) {
      e.preventDefault() // titles are single-line: Enter saves instead of adding a newline
      submit()
    }
  }

  return (
    <form className="task-form" onSubmit={submit} onKeyDown={onKeyDown}>
      <p className="hud-label">{task ? 'Edit task' : 'New task'}</p>

      <label className="task-field">
        <span className="sr-only">Title</span>
        <textarea
          ref={inputRef}
          rows={3}
          maxLength={TITLE_MAX}
          value={title}
          onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))}
          placeholder="What needs doing?"
        />
      </label>
      <div className="task-count">
        {title.length}/{TITLE_MAX}
      </div>

      <fieldset className="task-status-picker">
        <legend className="hud-label">Status</legend>
        {STATUS_ORDER.map((s) => (
          <label key={s} className={`task-seg status--${statusVariant(s)} ${status === s ? 'is-on' : ''}`}>
            <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} />
            <StatusIcon status={s} />
            <span>{STATUS_LABEL[s]}</span>
          </label>
        ))}
      </fieldset>

      <div className="task-form-actions">
        <button type="button" className="task-btn" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="task-btn task-btn--primary" disabled={!clean}>
          {task ? 'Save' : 'Add task'}
        </button>
      </div>
    </form>
  )
}
