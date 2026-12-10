// PRELOAD: runs before the web page loads, with access to a few Electron APIs.
// Its job is to expose a small, safe API to the page via contextBridge.
//
// The page never gets `ipcRenderer` itself (that would let any script send any
// message to main). It only gets these named functions, as `window.widget`.
import { contextBridge, ipcRenderer } from 'electron'
import { IPC } from '../shared/constants.js'

contextBridge.exposeInMainWorld('widget', {
  // send = fire-and-forget, no reply.
  dragStart: () => ipcRenderer.send(IPC.DRAG_START),
  dragEnd: () => ipcRenderer.send(IPC.DRAG_END),
  showMenu: () => ipcRenderer.send(IPC.SHOW_MENU), // right-click menu

  // invoke = request/response: returns a Promise that resolves once main has
  // finished resizing the window.
  setMode: (mode) => ipcRenderer.invoke(IPC.SET_MODE, mode),

  // Tasks live in main (and on disk). The page asks for them and requests
  // changes; main validates, saves, and replies with the updated list.
  tasks: {
    list: () => ipcRenderer.invoke(IPC.TASKS_LIST),
    apply: (request) => ipcRenderer.invoke(IPC.TASKS_APPLY, request)
  },

  // Theme (helmet vs explorer monkey). Main owns it; the page asks for it,
  // requests switches, and is told about switches made from the tray menu.
  theme: {
    get: () => ipcRenderer.invoke(IPC.THEME_GET),
    set: (theme) => ipcRenderer.invoke(IPC.THEME_SET, theme),
    // Returns an "unsubscribe" function. Only the theme string is passed on:
    // the raw IPC event object must never reach the page.
    onChange: (callback) => {
      const handler = (_event, theme) => callback(theme)
      ipcRenderer.on(IPC.THEME_CHANGED, handler)
      return () => ipcRenderer.removeListener(IPC.THEME_CHANGED, handler)
    }
  },

  // Wellness: main says when a reminder opens (true) and closes (false), so
  // the face can "speak". Returns an unsubscribe function.
  onSpeaking: (callback) => {
    const handler = (_event, on) => callback(Boolean(on))
    ipcRenderer.on(IPC.SPEAKING, handler)
    return () => ipcRenderer.removeListener(IPC.SPEAKING, handler)
  },

  // The wellness speech cloud (its own small window). It reports how a
  // reminder ended (done / later / dismiss / timeout), and hears from main
  // when it moves to the other side of the widget. Main ignores these calls
  // from any window other than the cloud.
  bubble: {
    act: (action) => ipcRenderer.send(IPC.BUBBLE_ACTION, action),
    onSide: (callback) => {
      const handler = (_event, side) => callback(side)
      ipcRenderer.on(IPC.BUBBLE_SIDE, handler)
      return () => ipcRenderer.removeListener(IPC.BUBBLE_SIDE, handler)
    }
  }
})
