# Jump Break

A work-break timer that turns each break into a short jump-rope set.
Work for a block, jump for a few sets with rests between, repeat, and
take a long break every few cycles.

Jump sets are hands-free: the set runs while you hold the rope, and when
the timer hits zero the screen asks for the total you counted. Nothing
advances until you enter it.

Built from the **Jump Break** design: seven artboards covering the work
timer (light and dark), the jump set, rest, settings, the daily summary,
and a desktop layout.

## Stack

Vue 3 (`<script setup>`), Vite, Tailwind CSS v4, Pinia, Vue Router.

```bash
pnpm install
pnpm dev
pnpm build
```

## How the screens are skinned

Every phase shares one component tree. The root element of `TimerView`
carries `data-phase="focus" | "jump" | "rest" | "longBreak"`, and
`src/style.css` re-declares the `--color-skin-*` theme variables per
phase, so `bg-skin-bg`, `text-skin-ink`, `bg-skin-accent` and friends
repaint the whole subtree at once.

Those must be the real Tailwind theme variables rather than aliases
pointing at a second layer — `--color-x: var(--y)` resolves where it is
declared, so redefining `--y` deeper would never reach the utility.

`focus` is the only phase with a dark variant. Jumping and resting are
deliberately loud and keep their own colour at night.

## State

| Store | Holds |
| --- | --- |
| `stores/settings.js` | Timing, goals, alerts, theme. Persisted to `localStorage`. |
| `stores/session.js` | The phase queue and the running clock. |
| `stores/stats.js` | Per-day jumps, jump seconds and breaks. Persisted. |

A session is a flat queue of phases rebuilt whenever timing changes. One
round is `cyclesBeforeLongBreak` work blocks — each followed by a break
of `jumpSetsPerBreak` jump sets with rests between — closed by a long
break. The countdown is deadline-based, so a throttled background tab
cannot drift.

## Logging a set

When a jump set's timer reaches zero the session holds in an
`awaitingCount` state: the set's seconds are banked, the clock stops,
and the jump screen swaps its running total for a numeric field and an
**Add and continue** button. Entering the count records the jumps and
moves on to the rest phase. **Skip without logging** records zero.

Ending a set early (the **End set** button, or `S`) goes to the same
prompt rather than discarding the set. Auto-advance does not bypass it —
the count always has to come from you.

## Keyboard

`Space` starts or pauses, `S` ends the current phase. Both are listed
in the desktop sidebar. Neither fires while the count field has focus.

## Notes on the implementation

- **Settings values** are rendered as plain bold text, as drawn. Tapping
  one advances to the next allowed value and wraps around, which keeps
  the rows free of steppers without making them read-only.
- **Mobile navigation to Today** is not in the artboards — the phone
  work screen only shows a gear. A calendar icon sits next to it so the
  Today screen is reachable on a phone.
- **Low-impact swap** changes the jump-set coaching copy and the tap-pad
  label rather than the timing.
