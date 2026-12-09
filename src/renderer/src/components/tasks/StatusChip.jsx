import { STATUS, STATUS_LABEL } from '../../../../shared/constants.js'
import { nextStatus } from '../../../../shared/tasks.js'

// 'not_started' -> 'not-started' (used in CSS class names)
export const statusVariant = (status) => status.replace('_', '-')

// Status is shown by SHAPE as well as color (empty / half / full circle),
// so it still reads for color-blind users.
export function StatusIcon({ status }) {
  return (
    <svg className="status-icon" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      {status === STATUS.COMPLETED ? (
        <>
          <circle cx="9" cy="9" r="7" fill="currentColor" />
          <path d="M5.6 9.2 L8 11.5 L12.4 6.6" fill="none" stroke="#0A0F14" strokeWidth="1.8" />
        </>
      ) : (
        <>
          <circle cx="9" cy="9" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          {status === STATUS.IN_PROGRESS && <path d="M9 2.5 A6.5 6.5 0 0 1 9 15.5 Z" fill="currentColor" />}
        </>
      )}
    </svg>
  )
}

// Clickable chip: Not started -> In progress -> Completed -> Not started.
export default function StatusChip({ status, onClick }) {
  const label = STATUS_LABEL[status]
  const next = STATUS_LABEL[nextStatus(status)]
  return (
    <button
      type="button"
      className={`status-chip status--${statusVariant(status)}`}
      onClick={onClick}
      aria-label={`Status: ${label}. Change to ${next}`}
      title={`${label} → ${next}`}
    >
      <StatusIcon status={status} />
    </button>
  )
}
