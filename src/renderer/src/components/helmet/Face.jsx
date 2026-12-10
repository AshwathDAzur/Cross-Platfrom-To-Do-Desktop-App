import HelmetSvg from './HelmetSvg.jsx'
import MonkeySvg from './MonkeySvg.jsx'

// The widget's face for the current theme. Both drawings use the same 72 x 84
// grid, so swapping them never moves the badges or changes the window size.
export default function Face({ explorer }) {
  return explorer ? <MonkeySvg /> : <HelmetSvg />
}
