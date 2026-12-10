// One small ink-drawn icon per reminder (20 x 20). Unknown ids get a leaf.
// Lines use currentColor: brown ink in the cloud, cyan in the HUD box.
const INK = 'currentColor'
const line = { fill: 'none', stroke: INK, strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' }

const ICONS = {
  // An open eye.
  eyes: (
    <>
      <path d="M2 10 Q10 3 18 10 Q10 17 2 10 Z" fill="#fffaf0" {...line} />
      <circle cx="10" cy="10" r="3.2" fill="#5b8fb0" />
      <circle cx="10" cy="10" r="1.4" fill="#2a1709" />
    </>
  ),
  // A figure sitting up straight, with an "up" arrow.
  posture: (
    <>
      <circle cx="8" cy="4" r="2.2" fill={INK} />
      <path d="M8 7.5 V13 H13 V18 M5 18 H15" {...line} />
      <path d="M16 9 V3 M14 5 L16 3 L18 5" {...line} stroke="#3f7a3a" />
    </>
  ),
  // A glass of water.
  water: (
    <>
      <path d="M4 3 H16 L14.3 18 H5.7 Z" fill="#dbeef8" {...line} stroke="#2f5d7c" strokeWidth="1.2" />
      <path d="M5 8.5 H15 L14.3 18 H5.7 Z" fill="#7fb6d8" />
      <path d="M8 11 Q8.7 13 8 15" stroke="#fff" strokeWidth="1" fill="none" strokeLinecap="round" />
    </>
  ),
  // A figure stretching its arms up.
  stretch: (
    <>
      <circle cx="10" cy="5.5" r="2" fill={INK} />
      <path d="M10 8 V13 M10 13 L7 18 M10 13 L13 18 M10 9.5 L5 3 M10 9.5 L15 3" {...line} />
    </>
  ),
  // Two footprints.
  walk: (
    <>
      <ellipse cx="7" cy="12" rx="2.6" ry="4" fill={INK} transform="rotate(-12 7 12)" />
      <circle cx="6.2" cy="17.6" r="1.6" fill={INK} />
      <ellipse cx="13.5" cy="6" rx="2.6" ry="4" fill={INK} transform="rotate(12 13.5 6)" opacity="0.7" />
      <circle cx="14.4" cy="11.6" r="1.6" fill={INK} opacity="0.7" />
    </>
  ),
  // Swirls of air.
  breathe: (
    <>
      <path d="M2 8 H11 A2.8 2.8 0 1 0 8.2 5.2" {...line} />
      <path d="M2 12 H14 A2.8 2.8 0 1 1 11.2 14.8" {...line} />
      <path d="M2 16 H7" {...line} opacity="0.6" />
    </>
  )
}

const LEAF = <path d="M4 16 Q4 4 16 4 Q16 16 4 16 Z M4 16 L11 9" fill="#cfe3b8" {...line} />

export function ReminderIcon({ id, label }) {
  return (
    <svg className="bubble-icon" viewBox="0 0 20 20" width="20" height="20" role="img" aria-label={label}>
      {ICONS[id] ?? LEAF}
    </svg>
  )
}
