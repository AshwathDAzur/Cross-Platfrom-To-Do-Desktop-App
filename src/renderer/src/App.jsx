import { useEffect, useRef, useState } from 'react'
import Helmet from './components/helmet/Helmet.jsx'
import HudPanel from './components/hud/HudPanel.jsx'
import { useTasks } from './hooks/useTasks.js'
import { useTheme } from './hooks/useTheme.js'
import { useSpeaking } from './hooks/useSpeaking.js'
import { MODE } from '../../shared/constants.js'

const EXIT_MS = 180 // must match the .hud--out animation in hud.css

// The view is a tiny state machine. The in-between states exist so the
// window resize (done by main) and the animations (done here) never overlap:
//
//   collapsed --click--> expanding --(main resized)--> expanded
//   expanded --Esc/mini helmet--> collapsing --(exit anim, main resized)--> collapsed
export default function App() {
  const store = useTasks() // tasks are loaded from main (and disk)
  const { isExplorer, toggle: toggleTheme } = useTheme() // helmet vs monkey
  const speaking = useSpeaking() // a wellness reminder is on screen
  const [view, setView] = useState('collapsed')
  const viewRef = useRef(view) // always-current copy, for event handlers
  viewRef.current = view

  async function expand() {
    if (viewRef.current !== 'collapsed') return
    setView('expanding') // hide the helmet BEFORE the window grows (no jump)
    await window.widget.setMode(MODE.EXPANDED)
    setView('expanded') // panel mounts and plays its enter animation
  }

  function collapse() {
    if (viewRef.current !== 'expanded') return
    setView('collapsing') // panel plays its exit animation...
    setTimeout(async () => {
      await window.widget.setMode(MODE.COLLAPSED) // ...THEN the window shrinks
      setView('collapsed')
    }, EXIT_MS)
  }

  // Esc collapses the panel, unless something inside (the form) already
  // handled that Esc and marked it with preventDefault().
  useEffect(() => {
    if (view !== 'expanded') return
    const onKey = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) collapse()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [view])

  // Render nothing for the few milliseconds before tasks arrive, so the badges
  // never flash "0 0 0" on startup.
  if (!store.ready) return null

  // Right-click anywhere opens the app menu (same as the tray), except inside
  // text fields, where the normal copy/paste behaviour is expected.
  function onContextMenu(e) {
    if (e.target.closest('textarea, input')) return
    e.preventDefault()
    window.widget.showMenu()
  }

  return (
    <div className={`widget${speaking ? ' speaking' : ''}`} onContextMenu={onContextMenu}>
      {view === 'collapsed' && (
        <Helmet
          counts={store.counts}
          onActivate={expand}
          explorer={isExplorer}
          onToggleTheme={toggleTheme}
        />
      )}
      {(view === 'expanded' || view === 'collapsing') && (
        <HudPanel
          store={store}
          closing={view === 'collapsing'}
          onCollapse={collapse}
          explorer={isExplorer}
        />
      )}
    </div>
  )
}
