import { useEffect, useState } from 'react'

// Returns the current Date, re-rendering once per second.
// Each tick is scheduled for the START of the next second (not just "1000ms
// later"), so the display never drifts or skips a second.
export function useClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(new Date())
        schedule()
      }, 1000 - (Date.now() % 1000))
    }
    schedule()
    return () => clearTimeout(timer) // stop ticking when the panel closes
  }, [])

  return now
}
