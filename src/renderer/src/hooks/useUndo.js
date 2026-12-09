import { useEffect, useRef, useState } from 'react'

// A single "Undo" offer that disappears on its own after `timeoutMs`.
// Usage: undo.show('Task deleted', removedTasks) ... undo.offer?.payload
export function useUndo(timeoutMs = 5000) {
  const [offer, setOffer] = useState(null) // { message, payload, key }
  const timer = useRef(null)

  function clear() {
    clearTimeout(timer.current)
    setOffer(null)
  }

  function show(message, payload) {
    clearTimeout(timer.current)
    // `key` changes every time, so the toast re-mounts and its countdown bar restarts.
    setOffer({ message, payload, key: Date.now() })
    timer.current = setTimeout(() => setOffer(null), timeoutMs)
  }

  useEffect(() => () => clearTimeout(timer.current), []) // cleanup on unmount

  return { offer, show, clear, timeoutMs }
}
