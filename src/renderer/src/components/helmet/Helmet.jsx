import Face from './Face.jsx'
import Badge from './Badge.jsx'
import { useWindowDrag } from '../../hooks/useWindowDrag.js'
import { STATUS } from '../../../../shared/constants.js'
import './helmet.css'

// Badge centres in window coordinates, forming a small arc over the crown.
// Order is fixed so users learn it: Not Started, In Progress, Completed.
const BADGES = [
  { status: STATUS.NOT_STARTED, variant: 'not-started', x: 30, y: 32 },
  { status: STATUS.IN_PROGRESS, variant: 'in-progress', x: 52, y: 25 },
  { status: STATUS.COMPLETED, variant: 'completed', x: 74, y: 32 }
]

// Tiny icons for the theme toggle: it shows what you will switch TO.
function BananaIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path d="M3 13 C9 13 13 9 13 3 L11.5 3 C11 7.5 8 10.5 3 11.5 Z" fill="#FFD43B" stroke="#A87400" strokeWidth="0.8" />
      <path d="M11.5 3 L12 1.2 L13.4 1.5 L13 3" fill="#6B4A12" />
    </svg>
  )
}
function VisorIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path d="M8 1.5 L13 3 C14.5 5 14.5 9 13.5 11 L10 14.5 H6 L2.5 11 C1.5 9 1.5 5 3 3 Z" fill="#22252B" stroke="#AEB7C2" strokeWidth="0.8" />
      <path d="M3.5 7 L7 8.5 M12.5 7 L9 8.5" stroke="#E4F0FF" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

// The collapsed widget: drag it anywhere, click (or Enter) to expand.
// The small round button at the bottom-right switches helmet <-> monkey; it is
// a separate button, so pressing it never starts a drag or expands the panel.
export default function Helmet({ counts, onActivate, explorer, onToggleTheme }) {
  const dragProps = useWindowDrag({ onClick: onActivate })

  const label =
    `Open tasks: ${counts[STATUS.NOT_STARTED]} not started, ` +
    `${counts[STATUS.IN_PROGRESS]} in progress, ${counts[STATUS.COMPLETED]} completed`

  return (
    <div className="helmet-widget">
      <button type="button" className="helmet-button" aria-label={label} {...dragProps}>
        <Face explorer={explorer} />
      </button>

      {BADGES.map((b) => (
        <Badge key={b.status} count={counts[b.status]} variant={b.variant} x={b.x} y={b.y} />
      ))}

      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={explorer ? 'Switch to helmet' : 'Switch to explorer monkey'}
        title={explorer ? 'Switch to helmet' : 'Switch to explorer monkey'}
      >
        {explorer ? <VisorIcon /> : <BananaIcon />}
      </button>
    </div>
  )
}
