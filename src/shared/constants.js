// Values shared by main, preload and renderer. Keeping them in one place means
// a typo in a channel name becomes an import error instead of a silent no-op.

// The name users see (tray, menu, login items). Change it here only.
export const APP_NAME = 'ASH To-Do'

// Permanent identity of the app (Windows AppUserModelID, macOS bundle ID).
// Never change it after a release: installs would treat it as a new app.
// Must match "appId" in electron-builder.yml.
export const APP_ID = 'com.ashwathdazur.ashtodo'

// Where the source and the releases live.
export const REPO_URL = 'https://github.com/AshwathDAzur/Cross-Platfrom-To-Do-Desktop-App'

// IPC channel names.
export const IPC = {
  DRAG_START: 'widget:drag-start', // renderer -> main (send, no reply)
  DRAG_END: 'widget:drag-end', // renderer -> main (send, no reply)
  SET_MODE: 'widget:set-mode', // renderer -> main (invoke, awaits the resize)
  SHOW_MENU: 'widget:show-menu', // renderer -> main (send): right-click menu
  TASKS_LIST: 'tasks:list', // renderer -> main (invoke) -> Task[]
  TASKS_APPLY: 'tasks:apply', // renderer -> main (invoke) -> { tasks, id }
  THEME_GET: 'theme:get', // renderer -> main (invoke) -> current theme
  THEME_SET: 'theme:set', // renderer -> main (invoke): switch theme
  THEME_CHANGED: 'theme:changed', // main -> renderer (send): theme switched
  BUBBLE_ACTION: 'bubble:action', // speech cloud -> main (send): done/later/...
  BUBBLE_SIDE: 'bubble:side', // main -> speech cloud (send): which side it sits on
  SPEAKING: 'wellness:speaking' // main -> widget (send): a reminder opened/closed
}

// Look of the widget. HUD = helmet + digital panel; EXPLORER = Mango the
// monkey + old-paper map panel. Never saved to disk.
export const THEME = {
  HUD: 'hud',
  EXPLORER: 'explorer'
}

// The look every launch starts with. Main and the page both read this, so
// changing the default is a one-word edit here.
export const DEFAULT_THEME = THEME.EXPLORER

// The two window sizes. The expanded window includes an 8px transparent margin
// around the 304 x 424 panel so its glow is not clipped.
export const MODE = {
  COLLAPSED: 'collapsed',
  EXPANDED: 'expanded'
}
export const SIZES = {
  [MODE.COLLAPSED]: { width: 104, height: 124 },
  [MODE.EXPANDED]: { width: 320, height: 440 }
}

// The three task statuses, in their natural order.
export const STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed'
}
// Clicking a status chip moves to the next one, wrapping back to the start.
export const STATUS_ORDER = [STATUS.NOT_STARTED, STATUS.IN_PROGRESS, STATUS.COMPLETED]
export const STATUS_LABEL = {
  [STATUS.NOT_STARTED]: 'Not started',
  [STATUS.IN_PROGRESS]: 'In progress',
  [STATUS.COMPLETED]: 'Completed'
}

export const TITLE_MAX = 140 // characters

// The wellness speech cloud: its own small window next to the widget.
export const BUBBLE_SIZE = { width: 204, height: 104 }
export const BUBBLE_SHOW_MS = 30_000 // closes by itself after 30 s (paused on hover)
// Which side of the widget the cloud sits on. The tail points the other way.
export const BUBBLE_SIDE = { LEFT: 'left', RIGHT: 'right' }
// What ended a reminder. Only "later" changes anything (asks again soon).
export const BUBBLE_ACTION = {
  DONE: 'done', // "Done" button
  LATER: 'later', // "Later" button
  DISMISS: 'dismiss', // clicked the cloud itself
  TIMEOUT: 'timeout' // 30 s passed
}
