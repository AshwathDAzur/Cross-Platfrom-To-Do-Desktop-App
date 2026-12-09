import { useEffect, useRef } from 'react'
import StatusChip from './StatusChip.jsx'
import { STATUS } from '../../../../shared/constants.js'

function PencilIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M3 13 L3.6 10.2 L10.6 3.2 L12.8 5.4 L5.8 12.4 Z M9.6 4.2 L11.8 6.4" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  )
}
function CrossIcon() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M4 4 L12 12 M12 4 L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export default function TaskItem({ task, highlighted, onCycle, onEdit, onDelete }) {
  const ref = useRef(null)

  // A just-added or just-edited task scrolls into view and flashes once.
  useEffect(() => {
    if (highlighted) ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [highlighted])

  const done = task.status === STATUS.COMPLETED

  return (
    <li ref={ref} className={`task ${done ? 'task--done' : ''} ${highlighted ? 'task--flash' : ''}`}>
      <StatusChip status={task.status} onClick={() => onCycle(task.id)} />

      {/* Long titles wrap to 2 lines then end with "…"; full text on hover. */}
      <span className="task-title" title={task.title}>
        {task.title}
      </span>

      <div className="task-actions">
        <button type="button" className="task-act" onClick={() => onEdit(task)} aria-label={`Edit: ${task.title}`} title="Edit">
          <PencilIcon />
        </button>
        <button
          type="button"
          className="task-act task-act--danger"
          onClick={() => onDelete(task)}
          aria-label={`Delete: ${task.title}`}
          title="Delete"
        >
          <CrossIcon />
        </button>
      </div>
    </li>
  )
}
