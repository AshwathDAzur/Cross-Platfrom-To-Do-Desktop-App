// "Mango": an original cartoon monkey for the explorer theme.
//   Golden fur with a curl on top, a cream heart-shaped face, big glossy eyes
//   with sparkles, rosy cheeks, and a banana held at the bottom right.
//
// Drawn on the SAME 72 x 84 grid as the helmet (HelmetSvg.jsx), so switching
// faces never moves the badges or changes the window size. The top of the head
// is kept plain because the three status badges sit over it.
//
// Animation (CSS classes in helmet.css, all off for "reduce motion"):
//   mango-eyes     blink every few seconds
//   mango-sparkle  the highlights in the eyes twinkle
//   mango-banana   the banana gives a little wiggle
//   mango-ear-l/r  ears twitch now and then
//   mango-mouth    talks for a moment when a wellness reminder appears
// Gradient ids are prefixed "mg-" to stay unique in the page.

const FACE =
  'M36 32 C30 26 15 28 15 42 C15 50 19 54 22 56 C20 66 28 73 36 73 ' +
  'C44 73 52 66 50 56 C53 54 57 50 57 42 C57 28 42 26 36 32 Z'
const BANANA = 'M47 77 C58 76 67 66 67 53 C66 52 64.5 52 64 53 C63 63 57 70 47 72 Z'

export default function MonkeySvg() {
  return (
    <svg className="monkey-svg" viewBox="0 0 72 84" width="72" height="84" aria-hidden="true">
      <defs>
        <radialGradient id="mg-fur" cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FBD27A" />
          <stop offset="0.55" stopColor="#E9A23B" />
          <stop offset="1" stopColor="#B86A1C" />
        </radialGradient>
        <radialGradient id="mg-face" cx="0.5" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#FFF4DF" />
          <stop offset="1" stopColor="#F6D7A8" />
        </radialGradient>
        <linearGradient id="mg-banana" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF08A" />
          <stop offset="0.5" stopColor="#FFD43B" />
          <stop offset="1" stopColor="#E9A800" />
        </linearGradient>
      </defs>

      {/* Ears (behind the head) */}
      <g className="mango-ear-l">
        <circle cx="8" cy="44" r="8.5" fill="url(#mg-fur)" />
        <circle cx="8.5" cy="44" r="5" fill="#FFCF9E" />
      </g>
      <g className="mango-ear-r">
        <circle cx="64" cy="44" r="8.5" fill="url(#mg-fur)" />
        <circle cx="63.5" cy="44" r="5" fill="#FFCF9E" />
      </g>

      {/* Head, curl, face */}
      <ellipse cx="36" cy="46" rx="27" ry="29" fill="url(#mg-fur)" />
      <path
        d="M33 18 C30 12 34 8 38 10 C35 11 35 14 38 16"
        fill="none"
        stroke="#B86A1C"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path d={FACE} fill="url(#mg-face)" />

      {/* Eyes: pupils blink; the sparkles twinkle on top */}
      <g className="mango-eyes">
        <ellipse cx="27" cy="43" rx="5" ry="6.2" fill="#2A1709" />
        <ellipse cx="45" cy="43" rx="5" ry="6.2" fill="#2A1709" />
        <g className="mango-sparkle">
          <circle cx="29" cy="40.5" r="2" fill="#FFFFFF" />
          <circle cx="25.6" cy="45.5" r="1" fill="#FFFFFF" />
          <circle cx="47" cy="40.5" r="2" fill="#FFFFFF" />
          <circle cx="43.6" cy="45.5" r="1" fill="#FFFFFF" />
        </g>
      </g>

      {/* Cheeks, nose, smile */}
      <ellipse cx="19.5" cy="54" rx="3.6" ry="2.2" fill="#FF8FA0" opacity="0.65" />
      <ellipse cx="52.5" cy="54" rx="3.6" ry="2.2" fill="#FF8FA0" opacity="0.65" />
      <ellipse cx="33.5" cy="53" rx="1.1" ry="0.8" fill="#6A3A17" />
      <ellipse cx="38.5" cy="53" rx="1.1" ry="0.8" fill="#6A3A17" />
      <g className="mango-mouth">
        <path d="M30 58.5 Q36 66 42 58.5 Q36 61 30 58.5 Z" fill="#C2453A" />
        <path
          d="M30 58.5 Q36 61 42 58.5"
          fill="none"
          stroke="#6A3A17"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </g>

      {/* Banana in a little paw, bottom right */}
      <g className="mango-banana">
        <path d={BANANA} fill="url(#mg-banana)" stroke="#B07D00" strokeWidth="0.7" />
        <path d="M64 53 L65.5 49.5 L67.3 50.2 L67 53" fill="#6B4A12" />
        <path
          d="M50 73.5 C57 71.5 62.5 65 64.5 56"
          fill="none"
          stroke="#FFF7C2"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>
      <ellipse cx="51" cy="74.5" rx="4.2" ry="3.4" fill="url(#mg-fur)" />
    </svg>
  )
}
