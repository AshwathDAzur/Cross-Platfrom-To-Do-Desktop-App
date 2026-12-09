// Bottom-of-panel strip: "Task deleted  [UNDO]" with a shrinking countdown bar.
// role="status" makes screen readers announce it without stealing focus.
export default function UndoToast({ message, durationMs, onUndo }) {
  return (
    <div className="undo-toast" role="status">
      <span>{message}</span>
      <button type="button" className="undo-btn" onClick={onUndo}>
        Undo
      </button>
      <span className="undo-bar" style={{ animationDuration: `${durationMs}ms` }} aria-hidden="true" />
    </div>
  )
}
