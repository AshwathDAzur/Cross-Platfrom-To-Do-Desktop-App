# 0001. Electron + electron-vite + React, plain JavaScript

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
A transparent, always-on-top desktop widget for Windows, macOS and Linux, built by a small team that is learning as it goes.

## Decision
- **Electron**, for one codebase on 3 OSes with transparent frameless windows, tray, login items and auto-update.
- **electron-vite**, which builds main, preload and renderer with one config and gives fast hot reload for pages.
- **React 19** for the UI, with function components and hooks; no state library (state lives in main or in small hooks).
- **Plain JavaScript (ESM), no TypeScript.** Safety comes from validation in main and constants in `src/shared/constants.js`.

## Alternatives considered
- Tauri: smaller binaries, but less mature transparent-window and tray behaviour across OSes, plus a Rust toolchain.
- TypeScript: more ceremony than this project needed. Could be added later, file by file.

## Consequences
- No compile-time type checks: validate at the IPC boundary and keep names in `constants.js`.
- Plain-language comments in every file explain the Electron concepts; keep that up.
