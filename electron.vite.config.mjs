import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

// electron-vite builds three separate bundles, one per Electron "process".
// By convention it looks for:
//   main     -> src/main/index.js
//   preload  -> src/preload/index.js
//   renderer -> src/renderer/index.html  (+ bubble.html, see below)
export default defineConfig({
  main: {
    build: {
      // Packages under "dependencies" in package.json are left OUT of the main
      // bundle and loaded from node_modules at runtime; electron-builder ships
      // exactly those packages inside the installed app. Everything else
      // (React, fonts, electron-store) is bundled into out/ at build time, so
      // it lives in devDependencies and adds nothing to the installer.
      // electron-store stays excluded as a safety net: it is ESM-only and our
      // main bundle is CommonJS, so it must always be bundled.
      externalizeDeps: { exclude: ['electron-store'] }
    }
  },
  preload: {},
  renderer: {
    plugins: [react()],
    // Two pages: the widget, and the wellness speech cloud (its own window).
    build: {
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/renderer/index.html'),
          bubble: resolve(__dirname, 'src/renderer/bubble.html')
        }
      }
    }
  }
})
