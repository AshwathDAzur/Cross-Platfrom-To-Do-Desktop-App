---
name: add-wellness-reminder
description: Add or change an ASH To-Do wellness reminder (a new nudge, its interval, wording or icon), and test it quickly with dev time speed-up. Use when someone asks for a new reminder type, different timing, or new messages.
---

# Add a wellness reminder

Design: [ADR 0011](../../../docs/decisions/0011-wellness-scheduler.md) (scheduler), [ADR 0012](../../../docs/decisions/0012-speech-cloud-window.md) (cloud), [ADR 0013](../../../docs/decisions/0013-silent-reminders.md) (silent: no audio).

## 1. Data: `src/shared/reminders.js`

Add an entry to `REMINDERS`:

```js
{
  id: 'hands',                 // stable, lowercase; saved in settings.wellnessOff, never rename
  label: 'Rest your hands',    // tray submenu label
  everyMin: 75,                // interval in minutes
  messages: [                  // 2-3 wordings, picked at random
    'Shake out your hands and wrists.',
    'Stretch your fingers wide, then relax.'
  ]
}
```

- **Keep messages at about 49 characters or less.** They must fit the 204 × 104 cloud in at most 2–3 lines (with line clamping at 3).
- Friendly, short and doable at a desk; no medical claims.
- Order in the array = order in the tray submenu (shortest interval first).
- The tray submenu, scheduling, on/off saving and the cloud pick it up automatically.

## 2. Icon: `src/renderer/src/bubble/icons.jsx`

Add a 20 × 20 drawing under the same id in `ICONS`. Use `currentColor` for ink lines (brown in the cloud, cyan in the HUD box) and the shared `line` props. Unknown ids fall back to a leaf.

## 3. Test fast

1. Check that no copy is running (see the `test-in-app` skill).
2. Run `ASH_WELLNESS_SPEED=60 npm run dev`: 1 hour lasts 1 minute and the gap lasts 5 seconds.
3. Use the tray → Wellness reminders → **Show a reminder now (dev)**.
4. Check:
   - the new item appears in the submenu
   - it fires at `everyMin` seconds
   - switching it off stops it
   - the longest message isn't clipped in **both** themes and on **both** sides (navigate the cloud page to `bubble.html?id=hands&text=...&side=right&theme=hud` and screenshot)

## Changing timing rules

Gap, snooze, away threshold and tick live at the top of `src/main/wellness.js` (`GAP_MIN`, `SNOOZE_MIN`, `AWAY_SEC`, `TICK_MS`). Pure selection logic is `pickDue` in `reminders.js`. Keep it pure and pass `now` in.
