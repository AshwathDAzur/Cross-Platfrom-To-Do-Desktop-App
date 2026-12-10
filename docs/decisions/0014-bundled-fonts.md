# 0014. Fonts bundled from npm, not loaded from the web

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
The HUD and the map look depend on specific fonts. The app must work offline and must not contact third-party servers.

## Decision
`@fontsource/*` packages (SIL OFL), Latin subset only, imported in the page entry files:
- **HUD:** Orbitron 700, Share Tech Mono 400, Rajdhani 500/600.
- **Explorer:** IM Fell English 400, Crimson Pro 500/600/400-italic.

They are `devDependencies` (bundled into `out/`).

## Consequences
New fonts: add the Fontsource package, import only the weights used, and credit it in the README tech stack.
