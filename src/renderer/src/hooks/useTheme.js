import { useEffect, useState } from 'react'
import { DEFAULT_THEME, THEME } from '../../../shared/constants.js'

// The current theme, kept in sync with main (which owns it).
//   - starts at DEFAULT_THEME, so the very first frame already shows the
//     right face (no flash of the other one while main is being asked)
//   - reads main's value once on mount (DEFAULT_THEME right after launch)
//   - listens for switches, including ones made from the tray menu
//   - toggle() asks main to switch; the change comes back via onChange
// It also sets <html data-theme="…">, so CSS can restyle everything with
// selectors like  [data-theme='explorer'] .hud { … }
export function useTheme() {
  const [theme, setTheme] = useState(DEFAULT_THEME)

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
