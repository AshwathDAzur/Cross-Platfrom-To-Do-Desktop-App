# 0008. Tag after green Build; publish only when all Release jobs are green

- **Status:** Accepted
- **Date:** 2026-12-10

## Context
GitHub releases in this repo are **immutable** once published. v0.1.1 was published before its macOS job ran and is missing its macOS files for good. The v0.3.0 tag was pushed before Build finished, and its first Release run failed.

## Decision
1. Bump the version (`npm version X.Y.Z --no-git-tag-version`), update the README, commit, push `main`.
2. Wait for **Build** to be green on all 3 OSes.
3. `git tag vX.Y.Z && git push origin vX.Y.Z`. `release.yml` checks the tag matches `package.json`.
4. Wait until **all 4** Release jobs are green: draft, Windows, macOS, Linux. Expect 15 assets.
5. Edit the workflow's draft (don't create a new release in the UI), write notes, Publish.
- A failed or cancelled Release run: **Re-run all jobs**. That's safe, because the draft step reuses an existing draft.
- Something wrong after publishing: ship a new patch version.

## Consequences
- Pushing and tagging are outward-facing, so they are always confirmed with the repo owner first.
- Full steps: [release skill](../../.claude/skills/release/SKILL.md).
