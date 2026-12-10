// RENDERER (speech cloud window): shows one wellness reminder, then asks main
// to close it. Main passes the reminder in the URL: ?id=water&text=...&side=left
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/crimson-pro/latin-600.css'
import { BUBBLE_SIDE } from '../../../shared/constants.js'
import { getReminder } from '../../../shared/reminders.js'
import Bubble from './Bubble.jsx'
import './bubble.css'

const params = new URLSearchParams(window.location.search)
const reminder = getReminder(params.get('id'))
const text = params.get('text') || reminder?.messages[0] || ''
const side = params.get('side') === BUBBLE_SIDE.RIGHT ? BUBBLE_SIDE.RIGHT : BUBBLE_SIDE.LEFT

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Bubble id={reminder?.id} label={reminder?.label ?? 'Reminder'} text={text} initialSide={side} />
  </StrictMode>
)
