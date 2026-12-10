// Explorer theme decoration: the expanded panel as an old hand-drawn map.
// Faint contour lines (hills), a river, a winding dotted trail ending in an X,
// a compass rose, and inked corner marks. Purely decorative, like HudFrame:
// aria-hidden, and pointer-events: none (in explorer.css) so it never blocks
// clicks. It sits BEHIND the content and is kept faint so text stays readable.
//
// Drawn on the panel's own 304 x 424 grid (the 320 x 440 window minus the
// 8 px margin on each side).
export default function MapFrame() {
  return (
    <div className="map-frame" aria-hidden="true">
      <svg className="map-art" viewBox="0 0 304 424" preserveAspectRatio="none">
        {/* Hills: nested contour rings, top right and lower left */}
        <g className="map-contours" fill="none">
          <path d="M214 92 C232 70 280 74 286 102 C292 130 252 146 228 132 C210 122 204 104 214 92 Z" />
          <path d="M226 96 C240 82 272 86 276 104 C280 122 254 132 236 124 C222 118 218 104 226 96 Z" />
          <path d="M238 100 C248 93 264 96 266 106 C268 116 252 120 243 116 C235 112 233 105 238 100 Z" />
          <path d="M18 300 C30 272 84 270 96 296 C108 322 70 344 44 338 C22 332 10 318 18 300 Z" />
          <path d="M32 302 C42 286 76 286 82 302 C88 318 64 328 48 324 C34 320 26 312 32 302 Z" />
        </g>

        {/* A river crossing the map */}
        <path
          className="map-river"
          d="M-4 196 C40 184 70 214 112 204 C150 194 168 168 206 176 C244 184 262 214 308 206"
          fill="none"
        />

        {/* The trail: dotted path to an X */}
        <path
          className="map-trail"
          d="M34 400 C70 372 58 342 104 330 C150 318 168 352 206 336 C236 324 236 290 252 274"
          fill="none"
        />
        <path className="map-x" d="M246 262 L258 274 M258 262 L246 274" />

        {/* Compass rose, bottom right */}
        <g className="map-compass" transform="translate(262 382)">
          <circle r="22" fill="none" />
          <circle r="16" fill="none" />
          <path className="map-compass-star" d="M0 -26 L4 -4 L0 0 L-4 -4 Z M0 26 L-4 4 L0 0 L4 4 Z" />
          <path className="map-compass-star-light" d="M26 0 L4 4 L0 0 L4 -4 Z M-26 0 L-4 -4 L0 0 L-4 4 Z" />
          <text y="-28" textAnchor="middle">N</text>
        </g>
      </svg>

      {/* Inked corner marks, in place of the HUD's glowing brackets */}
      <span className="map-corner map-corner--tl" />
      <span className="map-corner map-corner--tr" />
      <span className="map-corner map-corner--bl" />
      <span className="map-corner map-corner--br" />
    </div>
  )
}
