import HelmetSvg from './HelmetSvg.jsx'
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

// The collapsed widget: drag it anywhere, click (or Enter) to expand.
export default function Helmet({ counts, onActivate }) {
  const dragProps = useWindowDrag({ onClick: onActivate })

  const label =
    `Open tasks: ${counts[STATUS.NOT_STARTED]} not started, ` +
    `${counts[STATUS.IN_PROGRESS]} in progress, ${counts[STATUS.COMPLETED]} completed`

  return (
    <div className="helmet-widget">
      <button type="button" className="helmet-button" aria-label={label} {...dragProps}>
        <HelmetSvg />
      </button>

      {BADGES.map((b) => (
        <Badge key={b.status} count={counts[b.status]} variant={b.variant} x={b.x} y={b.y} />
      ))}
    </div>
  )
}
