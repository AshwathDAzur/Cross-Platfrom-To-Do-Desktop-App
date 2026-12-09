// "Shadow Raptor": an original helmet design.
//   Matte-black angular shell, brushed-steel crest and swept temple fins,
//   cold white eye slits set in a V, chevron-shaped steel jaw plate.
//
// How the "real metal" look is built, layer by layer (back to front):
//   1. Shell lit by a RADIAL gradient (bright top-left, dark bottom-right):
//      that is what makes a flat shape read as a curved, 3-D surface.
//   2. A gradient STROKE on the rim: light along the top, dark at the bottom.
//   3. A faint horizontal line pattern on top: brushed metal.
//   4. A blurred white ellipse: the specular highlight (reflected light).
//   5. Drop shadows under raised steel parts.
//   6. Eyes: a blurred copy behind them (bloom), glass on top, a gloss
//      streak, and a light sweep that crosses them every few seconds.
// Drawn on a 72 x 84 grid. Gradient ids are prefixed "sr-" to stay unique.

const SHELL =
  'M36 2 L52 6 C61 11 66 20 66 32 V48 L60 64 L44 80 H28 L12 64 L6 48 V32 C6 20 11 11 20 6 Z'
const CREST = 'M34 3 H38 L38.5 25 L36 30 L33.5 25 Z'
const FINS = 'M6.5 31 L21 21 L23 25 L9 37 Z M65.5 31 L51 21 L49 25 L63 37 Z'
const SOCKETS = 'M12 33 L33 41 L33 46 L13 39 Z M60 33 L39 41 L39 46 L59 39 Z'
const EYES = 'M14 35 L32 41.8 L31.6 44 L15 38 Z M58 35 L40 41.8 L40.4 44 L57 38 Z'
const JAW = 'M14 51 L36 59 L58 51 L53 63 L36 75 L19 63 Z'

export default function HelmetSvg() {
  return (
    <svg className="helmet-svg" viewBox="0 0 72 84" width="72" height="84" aria-hidden="true">
      <defs>
        <radialGradient id="sr-shell" cx="0.35" cy="0.2" r="0.95">
          <stop offset="0" stopColor="#4A4F58" />
          <stop offset="0.3" stopColor="#22252B" />
          <stop offset="1" stopColor="#060708" />
        </radialGradient>
        <linearGradient id="sr-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#AEB7C2" />
          <stop offset="0.45" stopColor="#30353D" />
          <stop offset="1" stopColor="#030304" />
        </linearGradient>
        <linearGradient id="sr-steel" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#E3E8EE" />
          <stop offset="0.4" stopColor="#8A939F" />
          <stop offset="1" stopColor="#2F343B" />
        </linearGradient>
        <linearGradient id="sr-eye" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#E4F0FF" />
          <stop offset="1" stopColor="#93B8EC" />
        </linearGradient>
        <linearGradient id="sr-scan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <pattern id="sr-brushed" width="72" height="1.2" patternUnits="userSpaceOnUse">
          <rect width="72" height="0.35" fill="#FFFFFF" fillOpacity="0.045" />
        </pattern>
        <clipPath id="sr-eye-clip">
          <path d={EYES} />
        </clipPath>
        <filter id="sr-bloom" x="-60%" y="-150%" width="220%" height="400%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id="sr-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id="sr-drop" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="0.8" stdDeviation="0.6" floodColor="#000" floodOpacity="0.9" />
        </filter>
      </defs>

      {/* Shell, brushed texture, specular highlight */}
      <path d={SHELL} fill="url(#sr-shell)" stroke="url(#sr-rim)" strokeWidth="1.1" />
      <path d={SHELL} fill="url(#sr-brushed)" />
      <ellipse
        cx="23"
        cy="13"
        rx="10"
        ry="4"
        transform="rotate(-28 23 13)"
        fill="#FFFFFF"
        fillOpacity="0.22"
        filter="url(#sr-soft)"
      />

      {/* Raised steel crest + temple fins */}
      <g filter="url(#sr-drop)">
        <path d={CREST} fill="url(#sr-steel)" />
        <path d={FINS} fill="url(#sr-steel)" />
      </g>

      {/* Recessed eye sockets */}
      <path d={SOCKETS} fill="#030304" stroke="#30353D" strokeWidth="0.5" />

      {/* Eyes: bloom + glass (class drives the idle "breathe"), gloss, sweep */}
      <g className="helmet-visor">
        <path d={EYES} fill="#BFD9FF" filter="url(#sr-bloom)" />
        <path d={EYES} fill="url(#sr-eye)" />
      </g>
      <path
        d="M16 35.9 L30 41.2 M56 35.9 L42 41.2"
        stroke="#FFFFFF"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
      <g clipPath="url(#sr-eye-clip)">
        <rect className="helmet-visor-scan" x="-10" y="33" width="9" height="13" fill="url(#sr-scan)" />
      </g>

      {/* Steel jaw plate */}
      <path d={JAW} fill="url(#sr-steel)" stroke="#1A1D22" strokeWidth="0.7" filter="url(#sr-drop)" />
      <path d="M36 59 V75" stroke="#1A1D22" strokeWidth="0.8" />
      <path
        d="M15.5 52 L36 59.6 L56.5 52"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="0.5"
      />
    </svg>
  )
}
