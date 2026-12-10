---
name: add-ipc-channel
description: Add a new main<->page capability to ASH To-Do the safe way (constant, preload function, validated main handler, page hook). Use whenever a page needs data or an action from the main process, or main needs to tell a page something.
---

# Add an IPC channel

Rules: [ADR 0002](../../../docs/decisions/0002-main-is-source-of-truth.md), [ADR 0003](../../../docs/decisions/0003-secure-renderer.md). Existing channels are listed in [docs/architecture.md](../../../docs/architecture.md#ipc-channels-ipc-in-srcsharedconstantsjs).

## 1. Name it in `src/shared/constants.js`

```js
export const IPC = {
  // ...
  THING_GET: 'thing:get', // renderer -> main (invoke) -> Thing
  THING_CHANGED: 'thing:changed' // main -> renderer (send): Thing changed
}
```

Use the `area:verb` naming, with a comment giving the direction and the kind. Enums the page sends go in constants too (as with `THEME` and `BUBBLE_ACTION`).

## 2. Pick the kind

| Need | Page side | Main side |
|---|---|---|
| ask and get an answer, or wait for main to finish | `ipcRenderer.invoke` | `ipcMain.handle` (return a value or throw) |
| fire-and-forget command | `ipcRenderer.send` | `ipcMain.on` |
| main tells the page | `ipcRenderer.on` (subscribe) | `win.webContents.send` |

## 3. Expose it in `src/preload/index.js`

```js
thing: {
  get: () => ipcRenderer.invoke(IPC.THING_GET),
  // Pass only the value (never the event); return an unsubscribe function.
  onChange: (callback) => {
    const handler = (_event, value) => callback(value)
    ipcRenderer.on(IPC.THING_CHANGED, handler)
    return () => ipcRenderer.removeListener(IPC.THING_CHANGED, handler)
  }
}
```

Never expose `ipcRenderer` or a generic `send(channel, ...)`. Every window shares this preload, so each function must be safe for any page to call.

## 4. Handle it in main (`src/main/<module>.js`)

```js
export function registerThingHandlers() {
  ipcMain.handle(IPC.THING_SET, (event, value) => {
    if (!Object.values(THING).includes(value)) throw new Error(`Unknown thing: ${value}`) // validate everything
    setThing(value) // updates state, saves if persistent, broadcasts THING_CHANGED, calls listeners
    return getThing()
  })
}
```

- Validate types, enums and lengths; create ids and timestamps in main.
- Only one window may use it? Check `event.sender === thatWindow.webContents` (see `bubble:action` in `bubble.js`).
- Broadcast to every window that shows the state (the widget via `getWindow()`, plus the cloud if it's open).
- Call `registerThingHandlers()` in `src/main/index.js` **before** the window is created.

## 5. Use it in the page with a hook

```js
export function useThing() {
  const [thing, setThing] = useState(DEFAULT_THING) // first paint already right
  useEffect(() => {
    window.widget.thing.get().then(setThing)
    return window.widget.thing.onChange(setThing) // unsubscribe on unmount
  }, [])
  return thing
}
```

## 6. Verify and document

- Build; test with the `test-in-app` skill (call `window.widget.thing.*` through `w.eval`, including invalid values, which must be rejected).
- Add a row to the IPC table in `docs/architecture.md`.
