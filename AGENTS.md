# AGENTS.md

Guidance for AI agents working in this repo. Read `README.md` first for
what the product does; this file covers how to change it safely.

## What this is

Jump Break — a work-break timer that turns each break into jump-rope
sets. Single-page app, no backend, no accounts. All state lives in
Pinia and `localStorage`.

It was built to match a specific design (seven artboards: Work light,
Jump set, Rest, Work dark, Settings, Today, Desktop). **The design is
the spec.** Do not restyle screens on taste; if a change alters how a
screen looks, say so explicitly rather than slipping it in.

## Commands

```bash
pnpm install
pnpm dev       # http://localhost:5173 unless --port is passed
pnpm build     # the only check that exists — run it before you finish
pnpm preview
```

There are **no tests, no linter, and no TypeScript**. `pnpm build` is
the full verification story, so it must pass, and anything beyond type
and syntax errors has to be checked by actually looking at the app.

Use **pnpm**, not npm or yarn — there is a `pnpm-lock.yaml`.

## Stack and conventions

Vue 3 (`<script setup>`, Composition API), Vite, Tailwind v4, Pinia,
Vue Router. Conventions mirror the sibling `DYFity` project.

- Plain JavaScript. No TypeScript, no JSX.
- `<script setup>` SFCs, `script` block above `template`.
- Routes are lazy (`() => import(...)`) in `src/router/index.js`.
- Tailwind utilities in markup. `@theme` tokens live in
  `src/style.css`; there is no `tailwind.config.js` (v4 is CSS-first).
- Comments explain *why*, not *what*. Match the existing density —
  sparse, and only where a reader would otherwise be puzzled.

## The phase-skin system — read before touching colour

Every phase (work, jump, rest, long break) shares one component tree.
`TimerView`'s root carries `data-phase`, and `src/style.css` re-declares
the `--color-skin-*` theme variables per phase, so `bg-skin-bg`,
`text-skin-ink`, `bg-skin-accent` and friends repaint the whole subtree
at once.

**The trap:** these must be the real Tailwind theme variables. An alias
layer like `--color-skin-bg: var(--skin-bg)` looks equivalent and
silently does nothing — CSS resolves `--color-x: var(--y)` where it is
*declared*, so redefining `--y` on a descendant never reaches the
utility. This bug shipped once and rendered the jump screen white on
white. Override `--color-skin-*` directly in each `[data-phase=...]`
block.

The `--color-skin-*` slots are also registered with `@property` as
`<color>`, and `:root` / `[data-phase]` transition the variables
themselves. That is what makes a phase change cross-fade the whole
screen in step. Don't put `transition-colors` on a phase root (it
overrides that rule), and register any new skin slot the same way.
`--color-skin-chrome` is the desktop header/sidebar colour — separate
from `surface` because the jump surface is near-black.

Motion gotcha: Tailwind v4's `translate-*` and `scale-*` set the
individual `translate` / `scale` properties, not `transform`. Transition
those names (`transition-[translate]`, `transition-[scale]`) or the
movement snaps.

Rules of thumb:

- Never hardcode a phase colour in a component. Use `skin-*` utilities
  so the component works in all four skins.
- `focus` is the only phase with a dark variant. Jumping and resting
  keep their own colour at night — this is deliberate, not an oversight.
- Dark mode is the `.dark` class on `<html>`, set by `App.vue` from
  `settings.state.theme` (`light` / `dark` / `system`).

## Stores

| Store | Owns | Persisted |
| --- | --- | --- |
| `stores/settings.js` | Timing, goals, alerts, theme | `jumpbreak.settings` |
| `stores/session.js` | Phase queue and the running clock | no |
| `stores/stats.js` | Per-day jumps, jump seconds, breaks | `jumpbreak.stats` |

`settings` and `stats` write through a deep `watch`. Both wrap
`localStorage` in `try/catch` — it throws in private windows. Keep that.

### session.js is the delicate one

A session is a flat queue of phase objects rebuilt by `buildRound()`
whenever timing changes. One round is `cyclesBeforeLongBreak` work
blocks — each followed by a break of `jumpSetsPerBreak` jump sets with
rests *between* them, never after the last — closed by a long break.

The countdown is **deadline-based** (`deadline = Date.now() + …`), not
an accumulating counter, so a throttled background tab cannot drift.
Don't replace it with `remaining--`.

**The `awaitingCount` hold.** You cannot tap a counter while holding a
rope, so jumps are entered after the set, not during it. When a jump
set's timer reaches zero the session does *not* advance: it banks the
set's seconds, sets `awaitingCount = true`, and stops. The queue only
moves when `logJumps(n)` is called. Auto-advance does not bypass this.

Two bugs this state has already caused — don't reintroduce them:

- `start()` must refuse while `awaitingCount` is true. Otherwise it
  re-fires `tick()` at `remaining === 0` and banks the set's seconds a
  second time.
- `skipPhase()` during the hold must route through `logJumps(0)`, not
  `completePhase()`, or the break is never recorded in stats.

`logJumps()` reads `phase.value` *before* calling `advance()`. Keep that
ordering — `advance()` moves the index out from under it.

## Components

Presentational and prop-driven; the views own the store wiring.
`JumpBuddy` is the animated figure (not in the original artboards;
added on request). Modes: `focus` (head-and-shoulders reader), `jump`, `step`
(low-impact), `rest` (breathe and sip), `walk` (long break). It is posed per frame in JS from one
clock, because the rope's behind/in-front swap and the hop timing both
derive from the rope angle; it freezes when `playing` is false and holds
a still pose under `prefers-reduced-motion`. Its heights in `TimerView`
are viewport-bounded so the action buttons stay above the fold.
`AppButton` has three variants (`solid`, `outline`, `quiet`) — use them
instead of hand-rolling button classes. `TimerDisplay` has three sizes
(`hero` work, `mega` jump, `compact` rest); the jump timer is
deliberately oversized and bleeds past the edge, as drawn.

## Things that are intentional

Don't "fix" these without asking:

- The jump timer overflowing the viewport edge.
- Settings values rendered as plain bold text that cycle through allowed
  values on tap, rather than steppers. The design has no steppers.
  Exception: *Jump set length* and *Rest between sets* are free-entry
  `NumberField`s at the user's request, so any custom value can be
  typed. They are edited in minutes (0.1–10, two decimals) but stored
  in seconds, which presets and the session queue use. They commit on Enter/blur, not per keystroke, because
  each timing change rebuilds the session.
- The calendar icon on the phone work screen. It is *not* in the design
  — it was added because otherwise the Today screen is unreachable on a
  phone.
- `Cycle N of M` and `Work block N of M` sharing the same denominator
  (`cyclesBeforeLongBreak`). It matches the artboard copy.

## Verifying a change

`pnpm build` catches syntax and template errors and nothing else. For
anything visual, load the app and look. The phone artboards are 390×844;
the desktop layout starts at the `lg` breakpoint. Walk the phases with
**End set** / **Skip phase** rather than waiting out a 25-minute block,
and clear `jumpbreak.settings` / `jumpbreak.stats` from `localStorage`
when you are done testing so the next run starts clean.
