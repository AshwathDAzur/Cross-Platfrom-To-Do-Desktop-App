// Persistent storage: one small JSON file in the OS's per-user app-data folder.
//   Windows: %APPDATA%\hud-todo-widget\widget-data.json
//   macOS:   ~/Library/Application Support/hud-todo-widget/widget-data.json
//   Linux:   ~/.config/hud-todo-widget/widget-data.json
//
// electron-store writes ATOMICALLY (to a temp file, then renames it), so a
// crash or power cut mid-save can never leave a half-written, corrupt file.
//
// Shape: { schemaVersion: 1, tasks: Task[], window: { x, y } | null }
import Store from 'electron-store'

export const SCHEMA_VERSION = 1

let store = null

// Created lazily, on first use, so it only ever runs once Electron is ready.
export function getStore() {
  store ??= new Store({
    name: 'widget-data',
    defaults: { schemaVersion: SCHEMA_VERSION, window: null }
    // `tasks` deliberately has no default: "no tasks key" = very first launch.
  })
  return store
}
