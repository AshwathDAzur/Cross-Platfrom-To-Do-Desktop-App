import { useClock } from '../../hooks/useClock.js'

// `undefined` locale = the user's OS locale, so 12h/24h and day/month order
// follow their own settings. Created once, outside the component (cheap reuse).
const timeFmt = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit'
})
const dateFmt = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric'
})

export default function Clock() {
  const now = useClock()
  return (
    <div className="hud-clock">
      <time className="hud-time" dateTime={now.toISOString()}>
        {timeFmt.format(now)}
      </time>
      <span className="hud-date">{dateFmt.format(now).replace(/,/g, '').toUpperCase()}</span>
    </div>
  )
}
