# 0007. electron-builder, GitHub Releases, auto-update, unsigned for now

- **Status:** Accepted
- **Date:** 2026-12-09

## Context
Users need normal installers on 3 OSes and updates without reinstalling. Code-signing certificates cost money and setup.

## Decision
- `electron-builder.yml`:
  - appId `com.ashwathdazur.ashtodo`, which must **never** change, and must equal `APP_ID` in constants (also used as the Windows AppUserModelID).
  - Windows: NSIS one-click per-user.
  - macOS: dmg + zip for x64 and arm64, with `LSUIElement`.
  - Linux: AppImage + deb.
  - `asarUnpack: resources/**`.
- Publish target: GitHub Releases, as **drafts**. Local scripts always use `--publish never`.
- `electron-updater` (the only runtime dependency): check 10 s after start and every 6 h; download in the background; install on quit or with "Restart to update". Log in `userData/logs/updater.log`. Installed app only.
- **Unsigned builds.** Signing secret slots in `release.yml` are commented out; the README explains the OS warnings.

## Consequences
- macOS auto-update can't install until the app is signed; mac users download manually.
- Windows SmartScreen warns on first run.
- Anything only main needs at runtime must be in `dependencies`; everything else in `devDependencies` (it's bundled).
