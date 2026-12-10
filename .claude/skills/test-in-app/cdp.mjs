// Tiny Chrome DevTools Protocol helper for driving ASH To-Do in dev.
// Node 22+ (built-in fetch and WebSocket). No dependencies.
//
// Start the app with a debug port first (see SKILL.md):
//   npx electron-vite dev -- --remote-debugging-port=9333
//
// Then, in your own test script:
//   import { page, waitForPage } from './.claude/skills/test-in-app/cdp.mjs'
//   const w = await page('widget')               // the widget window
//   console.log(await w.eval('document.documentElement.dataset.theme'))
//   await w.click('.theme-toggle')
//   await w.screenshot('out.png', 104, 124)
//   const b = await waitForPage('bubble', 60_000) // wait for a speech cloud
import { writeFileSync } from 'node:fs'

const PORT = Number(process.env.CDP_PORT) || 9333
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// All debuggable pages. Each has { id, url, webSocketDebuggerUrl }.
export async function targets() {
  try {
    return (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).filter((t) => t.type === 'page')
  } catch {
    return [] // app not running (yet)
  }
}

// 'widget' = index.html, 'bubble' = the speech cloud, or any URL substring.
const matches = (t, which) =>
  which === 'widget'
    ? !t.url.includes('bubble.html') && !t.url.startsWith('devtools')
    : t.url.includes(which === 'bubble' ? 'bubble.html' : which)

export async function waitForPage(which = 'widget', timeoutMs = 30_000, { exceptId } = {}) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    const t = (await targets()).find((x) => matches(x, which) && x.id !== exceptId)
    if (t) return connect(t)
    await sleep(200)
  }
  throw new Error(`No "${which}" page within ${timeoutMs} ms`)
}

export const page = (which = 'widget') => waitForPage(which, 30_000)

// True once no page of that kind exists (e.g. the cloud closed).
export async function isGone(which, id) {
  return !(await targets()).some((t) => matches(t, which) && (!id || t.id === id))
}

export async function connect(target) {
  const sock = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    sock.onopen = resolve
    sock.onerror = reject
  })
  let seq = 0
  const pending = new Map()
  const errors = [] // uncaught exceptions in the page
  sock.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m.result ?? m.error)
      pending.delete(m.id)
    } else if (m.method === 'Runtime.exceptionThrown') {
      errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
    }
  }
  const call = (method, params = {}) =>
    new Promise((r) => {
      const id = ++seq
      pending.set(id, r)
      sock.send(JSON.stringify({ id, method, params }))
    })
  await call('Runtime.enable')

  const api = {
    id: target.id,
    url: target.url,
    errors,
    call,
    // Evaluate an expression in the page; promises are awaited.
    async eval(expression) {
      const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
      if (r?.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'eval failed')
      return r?.result?.value
    },
    // Centre of the first element matching a CSS selector (page coordinates).
    async center(selector) {
      const c = await api.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
      if (!c) throw new Error(`Not found: ${selector}`)
      return c
    },
    // A real mouse click (goes through pointer events, unlike element.click()).
    async click(selectorOrPoint) {
      const p = typeof selectorOrPoint === 'string' ? await api.center(selectorOrPoint) : selectorOrPoint
      for (const type of ['mousePressed', 'mouseReleased']) {
        await call('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 })
      }
    },
    // PNG of the top-left w x h CSS pixels. bg: paint the transparent page
    // background first so the result is visible in image viewers.
    async screenshot(file, w, h, { scale = 2, bg = '#40566b' } = {}) {
      if (bg) await api.eval(`document.body.style.background=${JSON.stringify(bg)}`)
      const s = await call('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale } })
      writeFileSync(file, Buffer.from(s.data, 'base64'))
      if (bg) await api.eval(`document.body.style.background=''`)
    },
    // Wait until all CSS animations finish (avoids half-faded screenshots).
    settle: () => api.eval(`Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))`),
    close: () => sock.close()
  }
  return api
}
