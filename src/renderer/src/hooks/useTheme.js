import { useEffect, useState } from 'react'
import { THEME } from '../../../shared/constants.js'

// The current theme, kept in sync with main (which owns it).
//   - reads it once on mount (always THEME.HUD right after launch)
//   - listens for switches, including ones made from the tray menu
//   - toggle() asks main to switch; the change comes back via onChange
// It also sets <html data-theme="…">, so CSS can restyle everything with
// selectors like  [data-theme='explorer'] .hud { … }
export function useTheme() {
  const [theme, setTheme] = useState(THEME.HUD)

  useEffect(() => {
    window.widget.theme.get().then(setTheme)
    return window.widget.theme.onChange(setTheme) // unsubscribes on unmount
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const toggle = () =>
    window.widget.theme.set(theme === THEME.HUD ? THEME.EXPLORER : THEME.HUD)

  return { theme, isExplorer: theme === THEME.EXPLORER, toggle }
}
