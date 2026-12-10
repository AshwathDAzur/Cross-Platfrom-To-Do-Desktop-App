# Decision records

Short notes on choices that shaped the code: what we chose, what we didn't, and why. Read the relevant ones before changing an area. If you want to reverse a decision, write a new record that supersedes it; don't edit history.

| # | Decision | Status |
|---|---|---|
| [0001](0001-stack.md) | Electron + electron-vite + React, plain JavaScript | Accepted |
| [0002](0002-main-is-source-of-truth.md) | Main process is the source of truth; validated IPC; shared pure logic | Accepted |
| [0003](0003-secure-renderer.md) | Sandboxed pages, narrow preload API, strict CSP | Accepted |
| [0004](0004-persistence.md) | One electron-store JSON file in a pinned `userData` folder | Accepted |
| [0005](0005-main-driven-drag.md) | Main moves the window during a drag | Accepted |
| [0006](0006-one-window-two-sizes.md) | One widget window that resizes between face and panel | Accepted |
| [0007](0007-packaging-and-updates.md) | electron-builder, GitHub Releases, auto-update, unsigned for now | Accepted |
| [0008](0008-release-process.md) | Tag after green Build; publish only when all Release jobs are green | Accepted |
| [0009](0009-themes-are-a-skin.md) | Themes are a skin: main-owned, same grid, scoped CSS | Accepted |
| [0010](0010-original-characters.md) | Original characters only | Accepted |
| [0011](0011-wellness-scheduler.md) | Wellness scheduler: one tick, timestamps, gap, away detection | Accepted |
| [0012](0012-speech-cloud-window.md) | The speech cloud is its own window | Accepted |
| [0013](0013-silent-reminders.md) | Reminders are silent | Accepted |
| [0014](0014-bundled-fonts.md) | Fonts bundled from npm, not loaded from the web | Accepted |

## Template

Copy to `NNNN-short-title.md` and add a row above.

```markdown
# NNNN. Title

- **Status:** Proposed | Accepted | Superseded by NNNN
- **Date:** YYYY-MM-DD

## Context
What problem or request forced a choice? What constraints apply?

## Decision
What we do. Be concrete: files, values, rules.

## Alternatives considered
- Option: why not.

## Consequences
What gets easier, what gets harder, what rules this creates for future work.
```
