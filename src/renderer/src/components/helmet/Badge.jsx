// A small round count badge. `variant` picks the color (see helmet.css).
export default function Badge({ count, variant, x, y }) {
  const text = count > 99 ? '99+' : String(count)
  return (
    <span
      className={`badge badge--${variant} ${text.length > 2 ? 'badge--small' : ''}`}
      style={{ left: x, top: y }}
      aria-hidden="true" // the helmet button's label already reads out the counts
    >
      {text}
    </span>
  )
}
