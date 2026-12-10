// The speech cloud: a small icon, the message, and two buttons.
//   Done ✓  -> close        Later -> ask again in 10 min (main does that)
//   Click the cloud itself -> close
//   After 30 s -> close by itself. The countdown pauses while the mouse is
//   over the cloud, so it never vanishes while you are reading it.
// Two looks, following the widget's theme: a paper cloud (Mango) or a small
// HUD box (helmet). Same size, same layout, only the shape and colours change.
import { useCallback, useEffect, useRef, useState } from 'react'
import { BUBBLE_ACTION, BUBBLE_SHOW_MS, BUBBLE_SIDE, THEME } from '../../../shared/constants.js'
import { ReminderIcon } from './icons.jsx'

const FADE_MS = 160 // matches .bubble.leaving in bubble.css
const MIN_AFTER_HOVER_MS = 4000 // after you move away, stay at least this long

// Scalloped cloud with its tail on the RIGHT, pointing at (201, 66).
// Mirrored with CSS when the cloud sits to the right of the widget.
const CLOUD_PATH =
  'M14 14 A16 16 0 0 1 42 14 A16 16 0 0 1 70 14 A16 16 0 0 1 98 14 A16 16 0 0 1 126 14 ' +
  'A16 16 0 0 1 154 14 A15 15 0 0 1 180 14 A15 15 0 0 1 180 40 A9 9 0 0 1 180 54 ' +
  'L201 66 L180 74 A10 10 0 0 1 180 90 A16 16 0 0 1 152 90 A16 16 0 0 1 124 90 ' +
  'A16 16 0 0 1 96 90 A16 16 0 0 1 68 90 A16 16 0 0 1 40 90 A15 15 0 0 1 14 90 ' +
  'A15 15 0 0 1 14 64 A15 15 0 0 1 14 38 A14 14 0 0 1 14 14 Z'

// HUD box for the helmet: cut corners, angled tail at the same spot.
const HUD_PATH = 'M6 18 L14 10 H182 V56 L201 66 L182 74 V86 L174 94 H6 Z'

export default function Bubble({ id, label, text, initialSide, initialTheme }) {
  const [side, setSide] = useState(initialSide)
  const [theme, setTheme] = useState(initialTheme)
  const [leaving, setLeaving] = useState(false)
  const timer = useRef(null)
  const deadline = useRef(0)
  const remaining = useRef(BUBBLE_SHOW_MS)
  const done = useRef(false)

  // Fade out, then tell main how it ended (main closes the window).
  const finish = useCallback((action) => {
    if (done.current) return
    done.current = true
    clearTimeout(timer.current)
    setLeaving(true)
    setTimeout(() => window.widget.bubble.act(action), FADE_MS)
  }, [])

  const startCountdown = useCallback(() => {
    clearTimeout(timer.current)
    deadline.current = Date.now() + remaining.current
    timer.current = setTimeout(() => finish(BUBBLE_ACTION.TIMEOUT), remaining.current)
  }, [finish])

  const pauseCountdown = () => {
    clearTimeout(timer.current)
    remaining.current = Math.max(MIN_AFTER_HOVER_MS, deadline.current - Date.now())
  }

  useEffect(() => {
    startCountdown()
    return () => clearTimeout(timer.current)
  }, [startCountdown])

  // Main tells us when the widget was dragged past the middle of the screen.
  useEffect(() => window.widget.bubble.onSide(setSide), [])
  // ...and when the theme is switched while this reminder is showing.
  useEffect(() => window.widget.theme.onChange(setTheme), [])

  const button = (action) => (event) => {
    event.stopPropagation() // not also a "click on the cloud"
    finish(action)
  }

  return (
    <div
      className={`bubble${leaving ? ' leaving' : ''}`}
      data-side={side}
      data-theme={theme}
      onMouseEnter={pauseCountdown}
      onMouseLeave={() => !done.current && startCountdown()}
    >
      <svg
        className={`bubble-cloud${side === BUBBLE_SIDE.RIGHT ? ' flipped' : ''}`}
        viewBox="0 0 204 104"
        width="204"
        height="104"
        aria-hidden="true"
      >
        <path
          d={theme === THEME.HUD ? HUD_PATH : CLOUD_PATH}
          onClick={() => finish(BUBBLE_ACTION.DISMISS)}
        />
      </svg>

      <div
        className="bubble-body"
        role="status"
        title="Click to close"
        onClick={() => finish(BUBBLE_ACTION.DISMISS)}
      >
        <div className="bubble-msg">
          <ReminderIcon id={id} label={label} />
          <p>{text}</p>
        </div>
        <div className="bubble-actions">
          <button type="button" className="bubble-btn done" onClick={button(BUBBLE_ACTION.DONE)}>
            Done ✓
          </button>
          <button
            type="button"
            className="bubble-btn later"
            title="Remind me again in 10 minutes"
            onClick={button(BUBBLE_ACTION.LATER)}
          >
            Later
          </button>
        </div>
      </div>
    </div>
  )
}
