// Purely decorative HUD overlay: four glowing corner brackets, fine scan
// lines, and a soft light band that drifts down the panel. aria-hidden and
// pointer-events: none keep it invisible to screen readers and the mouse.
export default function HudFrame() {
  return (
    <div className="hud-frame" aria-hidden="true">
      <span className="hud-bracket hud-bracket--tl" />
      <span className="hud-bracket hud-bracket--tr" />
      <span className="hud-bracket hud-bracket--bl" />
      <span className="hud-bracket hud-bracket--br" />
      <span className="hud-sweep" />
    </div>
  )
}
