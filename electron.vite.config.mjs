import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'

// electron-vite builds three separate bundles, one per Electron "process".
// By convention it looks for:
//   main     -> src/main/index.js
//   preload  -> src/preload/index.js
//   renderer -> src/renderer/index.html
export default defineConfig({
  main: {
    build: {
      // Dependencies are normally left out of the main bundle and loaded from
      // node_modules at runtime. electron-store is ESM-only while our main
      // bundle is CommonJS, so we bundle it IN instead to avoid the mismatch.
      externalizeDeps: { exclude: ['electron-store'] }
    }
  },
  preload: {},
  renderer: {
    plugins: [react()]
  }
})
