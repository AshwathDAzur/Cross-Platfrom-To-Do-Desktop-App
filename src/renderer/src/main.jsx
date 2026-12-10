// RENDERER: a normal React web app running inside Chromium.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
// Fonts are bundled from npm (@fontsource), so the app works offline and never
// contacts Google's servers. Latin subset only, to keep the bundle small.
import '@fontsource/orbitron/latin-700.css' // badges, labels, "+"
import '@fontsource/share-tech-mono/latin-400.css' // clock, date, data
import '@fontsource/rajdhani/latin-500.css' // task titles
import '@fontsource/rajdhani/latin-600.css'
// Explorer theme (old-paper map): old-print headings + a book serif for text.
import '@fontsource/im-fell-english/latin-400.css' // clock, headings
import '@fontsource/crimson-pro/latin-500.css' // task titles, labels
import '@fontsource/crimson-pro/latin-600.css'
import '@fontsource/crimson-pro/latin-400-italic.css' // date, hints
import './styles/tokens.css'
import './styles/global.css'
// Loaded last so its [data-theme='explorer'] rules win over the HUD styles.
import './styles/explorer.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
