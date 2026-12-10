---
name: test-in-app
description: Verify a change in the real running ASH To-Do app (both windows, both themes) by driving it over the Chrome DevTools Protocol, with assertions and screenshots. Use after implementing any UI, window, IPC or wellness change, before the checkpoint.
---

# Test in the real app

The project has no unit-test runner. We verify by building, then driving the running app over CDP with [cdp.mjs](cdp.mjs) in this folder (Node 22+, no dependencies).

## 1. Never disturb someone else's copy

Only one copy can run (single-instance lock). Before starting, check for running copies:

```powershell
Get-CimInstance Win32_Process | Where-Object { ($_.Name -match 'electron|ASH To-Do') -or ($_.CommandLine -match 'electron-vite') } | Select ProcessId, Name
```

If anything is running (the installed app or someone's `npm run dev`), **ask them to quit it**. Never kill it. Afterwards, stop only what *you* started: match `remote-debugging-port=9333` in the command line.

## 2. Build, then start with a debug port

```bash
npx electron-vite build                     # must pass
npx electron-vite dev -- --remote-debugging-port=9333
# wellness work: make time fast (dev only, ignored when packaged)
ASH_WELLNESS_SPEED=120 npx electron-vite dev -- --remote-debugging-port=9333
```

- Run it in the background and write its output to a log; `[wellness] ...` lines appear there.
- **electron-vite dev does not reload main-process code.** After editing `src/main/*`, stop your copy and start it again.

## 3. Write a test script (outside the repo, in a scratch folder)

```js
import { page, waitForPage, isGone, sleep } from 'file:///<repo>/.claude/skills/test-in-app/cdp.mjs'

const w = await page('widget')
console.log('theme', await w.eval('document.documentElement.dataset.theme'))
console.log('bounds', await w.eval('({x:screenX,y:screenY,w:outerWidth,h:outerHeight})'))
await w.click('.theme-toggle')                 // real pointer events
await w.settle()                               // let animations finish
await w.screenshot('scratch/collapsed.png', 104, 124)

await w.click({ x: 52, y: 70 })                // click the face: expand
await sleep(700)
await w.screenshot('scratch/panel.png', 320, 440)

const b = await waitForPage('bubble', 60_000)  // a speech cloud appeared
console.log(decodeURIComponent(b.url.split('?')[1]))
await b.click('.bubble-btn.later')
await sleep(600); console.log('closed', await isGone('bubble', b.id))

console.log('errors', w.errors, b.errors)
process.exit(0)
```

`CDP_PORT` overrides 9333.

## 4. What to check

- **State:** classes (`.speaking`), `data-theme`, element counts, window bounds (`screenX`, `outerWidth`), `document.hasFocus()` (the cloud must be `false`).
- **Visuals:** take screenshots and **look at them**. Call `settle()` first, or a fade-in may still be half done.
- **Edges:**
  - both themes
  - collapsed and expanded
  - the widget on the left and right half of the screen
  - the longest strings (for example, every reminder's longest message, checking `p.scrollHeight <= p.clientHeight`)
  - reduced motion
- **Layout parity across themes:** compare `getBoundingClientRect()` of key elements in `hud` vs `explorer`. They must be identical.
- **Logs:** no exceptions (`w.errors`) and the expected `[wellness]` lines in the dev log.
- **Production path:** for changes to how pages load, also run the built app with `npm start` (loads `out/` via `loadFile`, as the installer does).

## 5. Report

Give a table of check → result, list any bug found (and fixed) with its cause, and attach the key screenshots. Then stop at the checkpoint (see the feature-phases skill).
