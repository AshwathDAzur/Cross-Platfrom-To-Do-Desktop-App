---
name: release
description: Ship a new ASH To-Do version to GitHub Releases (installers for Windows, macOS, Linux plus auto-update files) - README update, version bump, push, tag after a green Build, wait for all four Release jobs, publish the draft. Use when a feature is done and the owner wants to release, or when a release run fails.
---

# Release a version

Rules and reasons: [ADR 0007](../../../docs/decisions/0007-packaging-and-updates.md), [ADR 0008](../../../docs/decisions/0008-release-process.md). **Published releases are immutable**, so a mistake means shipping another version.

## 1. Prepare (local)

1. README: add the feature to the intro (if user-facing), the **Features** list, the tray menu list (if it has menu items), and tick it in the **Roadmap**.
2. Pick the version: new feature → minor (`0.3.0 → 0.4.0`), fixes only → patch.
3. `npm version X.Y.Z --no-git-tag-version` (updates `package.json` and the lockfile, no tag).
4. `npx electron-vite build` passes. If page loading changed, also check `npm start` (the production path).
5. Commit: `Release X.Y.Z: <feature>`.

## 2. Push (ask first)

Ask the owner before pushing. Then:

```bash
git push origin main
```

This starts **Build** (`.github/workflows/build.yml`) on Windows, macOS and Linux. Docs-only pushes (`**.md`, `docs/**`) skip it.

## 3. Wait for Build, then tag

The repo is public, so the API works without login (`gh` may not be installed):

```bash
R=https://api.github.com/repos/AshwathDAzur/Cross-Platfrom-To-Do-Desktop-App
curl -s "$R/actions/runs?per_page=3" | grep -E '"(name|head_branch|status|conclusion)"'
curl -s "$R/actions/runs/<run_id>/jobs" | grep -E '^      "(name|status|conclusion)"' | paste - - -
```

- Run status can lag behind job status during GitHub incidents; trust the **jobs**.
- macOS jobs often sit "queued" for minutes. Don't cancel them.

Only when **all 3 Build jobs are green**, the owner (or you, after asking) runs:

```bash
git tag vX.Y.Z
git push origin vX.Y.Z
```

## 4. Wait for the Release run

`release.yml` runs:
- **draft**: checks the tag matches `package.json`, then creates the draft release (or reuses it)
- **build** on 3 OSes: `electron-builder --publish always` uploads into the draft

**Wait until all 4 jobs are green.** Expect **15 assets**:
- Windows: exe + blockmap + `latest.yml`
- macOS: 2 dmg + 2 zip + blockmaps + `latest-mac.yml`
- Linux: AppImage + deb + `latest-linux.yml`

Compare with the previous release:

```bash
curl -s "$R/releases?per_page=2" | python -c "import sys,json;[print(r['tag_name'],r['draft'],len(r['assets'])) for r in json.load(sys.stdin)]"
```

(Drafts only show to logged-in maintainers; the owner checks the draft page.)

If a job fails or gets cancelled, use **Re-run all jobs** on that run. That's safe: the draft is reused. Never delete or move a pushed tag. If the tag/version check fails, bump to a new version and tag that.

## 5. Publish

On the Releases page, open the **draft the workflow created** and click the Edit pencil. Don't use "Draft a new release". Write short notes (what's new for users), then **Publish release**.

Installed apps (Windows, AppImage) pick it up within 6 hours, or straight away with tray → Check for updates. macOS users download manually (the app is unsigned).

## 6. Record

Add the release to `docs/history.md` with its commit hash and any lessons.
