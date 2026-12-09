import { useRef } from 'react'

// Lets one element be BOTH clickable and a drag handle for the whole window.
//
//   pointer down  -> remember where it started
//   pointer moves more than `threshold` px -> it's a drag: ask main to follow the cursor
//   pointer up    -> if we were dragging, stop; otherwise let the click happen
//
// Spread the returned props onto the element:  <button {...dragProps}>
// `ignore`: a CSS selector; presses that start on a matching child (e.g. the
// buttons inside a draggable header) are left alone so they click normally.
export function useWindowDrag({ onClick, threshold = 4, ignore } = {}) {
  const press = useRef(null) // { x, y, dragging } while the button is held
  const suppressClick = useRef(false) // swallow the click that ends a drag

  function onPointerDown(e) {
    if (e.button !== 0) return // left button only
    if (ignore && e.target.closest(ignore)) return
    // Pointer capture: keep receiving pointer events for this element even
    // when the cursor leaves it (or the window) mid-drag.
    e.currentTarget.setPointerCapture(e.pointerId)
    press.current = { x: e.screenX, y: e.screenY, dragging: false }
  }

  function onPointerMove(e) {
    const p = press.current
    if (!p || p.dragging) return
    if (Math.hypot(e.screenX - p.x, e.screenY - p.y) > threshold) {
      p.dragging = true
      window.widget.dragStart()
    }
  }

  function endPress() {
    const p = press.current
    press.current = null
    if (p?.dragging) {
      window.widget.dragEnd()
      suppressClick.current = true // the browser still fires 'click' after this
    }
  }

  function handleClick(e) {
    // Fires for mouse clicks AND keyboard (Enter/Space), so the helmet stays
    // usable without a mouse.
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    onClick?.(e)
  }

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endPress,
    onPointerCancel: endPress,
    onLostPointerCapture: endPress, // safety net: never leave a drag running
    onClick: handleClick
  }
}
