# How we build features

Every feature since v0.1.0 (the explorer theme, the wellness reminders) followed the same loop. Follow it for new work, whether you're a person or a Claude session. Skill version: [`.claude/skills/feature-phases`](../.claude/skills/feature-phases/SKILL.md).

## 1. Understand and plan before code

- Restate the request as numbered requirements, in the requester's own words where possible.
- Read the code you will touch (see [architecture.md](architecture.md)) and say what changes where: main, preload, shared, renderer.
- **Split the work into 2–4 phases.** Each phase must be testable and committable on its own. The usual shape:
  1. **Logic and plumbing:** main-process state, shared pure logic, IPC, tray items. Visible in logs and the tray only.
  2. **Visible UI:** the new component or window, wired to phase 1.
  3. **Polish:** animations, the second theme, reduced motion, edge cases.
  4. **Release:** README, version bump, tag, publish.
- List the decisions the requester has to make. Offer a recommended default for each ("defaults" is a valid answer).

## 2. Draft visuals and let the requester choose

For anything visual (a face, a panel look, a speech cloud), render **2–3 options side by side** before building:

- Write a throwaway HTML page with the real fonts (`node_modules/@fontsource/...`) and the real SVG.
- Screenshot it (headless Chrome or the CDP helper) and show the PNG.
- Name the options A / B / C with one line each. Build only the one picked, plus any corrections ("compact and small").

Drafts live in a scratch folder, never in the repo.

## 3. Implement one phase

- Follow the existing module pattern (state + exports + `onXChange` + `registerXHandlers`). Wire modules together in `index.js`.
- New values that both processes need go in `src/shared/constants.js`. New IPC follows the [add-ipc-channel](../.claude/skills/add-ipc-channel/SKILL.md) skill.
- **Comments explain why**, in plain language, at the top of each file and above non-obvious code. The codebase doubles as teaching material; keep that tone.
- Respect the invariants in [CLAUDE.md](../CLAUDE.md) (same face grid, scoped theme CSS, validation in main, and so on).
- Dev-only helpers are gated by `!app.isPackaged` (for example "Show a reminder now (dev)" and `ASH_WELLNESS_SPEED`).

## 4. Verify in the real app

`npm run build` must pass. Then drive the running app over CDP ([test-in-app](../.claude/skills/test-in-app/SKILL.md)):

- Assert state (DOM classes, window bounds, IPC results) and **screenshot** the visual parts. Look at the screenshots.
- Test the edges: longest strings, both themes, both sides of the screen, expanded and collapsed.
- For time-based features, speed time up in dev instead of waiting.
- Once the change is stable, check it in the **built** app too (`npm start`, which loads files from `out/`, as the installer does). Dev and production load pages differently.
- **Never kill a copy of the app you didn't start.** Check for running copies first, and ask the person to quit theirs.

## 5. Checkpoint: the requester tests

End each phase with a short report:
- **What changed**, as a file list with one line each.
- **What was verified**, as a table of checks and results, including bugs found and fixed.
- **Exactly what to try**, as commands and click-paths.

Then stop and wait. Don't start the next phase until they say so.

## 6. Commit locally, one commit per phase

- Message format: `Feature name (phase N): summary`, a blank line, then a short body saying what the user gets. End with the co-author line used in this repo's history.
- On Windows PowerShell 5.1, write the message to a file and use `git commit -F file`, because inline quotes break.
- Never commit `.env*`, `*.p12`, `*.pfx` or `dist/`/`out/`.
- **Pushing and tagging are outward-facing: ask first, every time.**

## 7. Release

The last phase is a release ([release skill](../.claude/skills/release/SKILL.md)): README (intro, Features, tray menu, Roadmap), `npm version X.Y.Z --no-git-tag-version`, push after approval, tag **after Build is green**, publish **only when all 4 Release jobs are green**.

## Working agreements

- **Explain while you work.** Say what you're about to do and why, especially for packaging, CI and releases.
- **Original art only.** No recreations of copyrighted characters, even renamed ([ADR 0010](decisions/0010-original-characters.md)).
- **Small and calm UI.** The widget sits on someone's desktop all day, so new visuals should be compact and unobtrusive (for example, the reminders are silent: [ADR 0013](decisions/0013-silent-reminders.md)).
- **Record decisions.** If you chose between real alternatives, add an ADR ([decisions/README.md](decisions/README.md)) and a line in [history.md](history.md).
