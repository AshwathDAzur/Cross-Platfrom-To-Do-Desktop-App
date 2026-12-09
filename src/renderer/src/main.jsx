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
import './styles/tokens.css'
import './styles/global.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
