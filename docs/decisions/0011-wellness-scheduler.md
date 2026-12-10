# 0011. Wellness scheduler: one tick, timestamps, gap, away detection

- **Status:** Accepted
- **Date:** 2026-12-10

## Context
Reminders on different intervals (30 min to 2.5 h) must not pile up, must stay right when the laptop sleeps, and must not nag someone who already stepped away.

## Decision
- Data and pure logic in `src/shared/reminders.js`: `REMINDERS` (id, label, everyMin, messages), `freshSchedule(now, minuteMs)`, and `pickDue(schedule, off, now)`, which returns the most overdue enabled reminder.
- `src/main/wellness.js`: **one** `setInterval` tick (30 s) that compares due timestamps; no timer per reminder.
  - At most one reminder at a time, **5 minutes** apart; the gap starts after the cloud closes (`busy` callback).
  - **Away:** system idle ≥ 5 min, screen lock or suspend. While away, nothing shows; on return, a fresh schedule starts.
  - Pause 1 h, Later = 10 min, on/off per reminder. Only on/off is saved (`settings.wellnessEnabled` and `settings.wellnessOff`).
  - Dev: `ASH_WELLNESS_SPEED=N` speeds time up N×, ignored when packaged. Tray item "Show a reminder now (dev)".

## Alternatives considered
- One timer per reminder, or cron-style wall-clock schedules: drift and bursts after sleep, and overlapping reminders.

## Consequences
New reminders are just data ([add-wellness-reminder skill](../../.claude/skills/add-wellness-reminder/SKILL.md)). Keep messages at about 49 characters or less, so they fit the cloud in 2–3 lines.
