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
  }
})
