import { useEffect, useState } from 'react'

// True while a wellness reminder is on screen (main tells us). The widget
// root gets a "speaking" class, and CSS makes the face talk for a moment.
export function useSpeaking() {
  const [speaking, setSpeaking] = useState(false)
  useEffect(() => window.widget.onSpeaking(setSpeaking), [])
  return speaking
}
