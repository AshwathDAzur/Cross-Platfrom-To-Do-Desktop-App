import TaskItem from './TaskItem.jsx'
import { statusVariant } from './StatusChip.jsx'
import { STATUS, STATUS_LABEL, STATUS_ORDER } from '../../../../shared/constants.js'
import './tasks.css'

export default function TaskList({ tasks, counts, highlightId, onCycle, onEdit, onDelete, onClearCompleted }) {
  return (
    <div className="task-view">
      <div className="task-toolbar">
        <p className="hud-label">Tasks</p>
        {/* Mini legend: the same three counts as the helmet badges */}
        <ul className="task-legend">
          {STATUS_ORDER.map((s) => (
            <li key={s} title={STATUS_LABEL[s]} aria-label={`${counts[s]} ${STATUS_LABEL[s]}`}>
              <span className={`hud-dot hud-dot--${statusVariant(s)}`} />
              {counts[s]}
            </li>
          ))}
        </ul>
      </div>

      {tasks.length === 0 ? (
        <p className="task-empty">
          All clear. Press <b>+</b> to add a task.
        </p>
      ) : (
        <ul className="task-list">
          {tasks.map((t) => (
            <TaskItem
              key={t.id}
              task={t}
              highlighted={t.id === highlightId}
              onCycle={onCycle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}

      {counts[STATUS.COMPLETED] > 0 && (
        <button type="button" className="task-text-btn" onClick={onClearCompleted}>
          Clear completed ({counts[STATUS.COMPLETED]})
        </button>
      )}
    </div>
  )
}
