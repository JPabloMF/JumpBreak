// The three cards under "Presets" in Settings. Each one is a complete
// override of the timing block, not a partial patch.
export const presets = [
  {
    id: 'desk-heavy',
    name: 'Desk-heavy day',
    blurb: '25 min work, then 3 jump sets. Long break after 4 cycles.',
    values: {
      workMin: 25,
      jumpSetSec: 60,
      restSec: 30,
      jumpSetsPerBreak: 3,
      cyclesBeforeLongBreak: 4,
      longBreakMin: 10,
      breakPattern: 'every',
    },
  },
  {
    id: 'quick-burst',
    name: 'Quick burst',
    blurb: '15 min work, then 2 short jump sets. Long break after 3 cycles.',
    values: {
      workMin: 15,
      jumpSetSec: 45,
      restSec: 20,
      jumpSetsPerBreak: 2,
      cyclesBeforeLongBreak: 3,
      longBreakMin: 8,
      breakPattern: 'every',
    },
  },
  {
    id: 'gentle-start',
    name: 'Gentle start',
    blurb: '30 min work, one easy jump set, and jumping every other break.',
    values: {
      workMin: 30,
      jumpSetSec: 30,
      restSec: 45,
      jumpSetsPerBreak: 1,
      cyclesBeforeLongBreak: 4,
      longBreakMin: 12,
      breakPattern: 'alternate',
    },
  },
]

export const breakPatterns = [
  { value: 'every', label: 'Every break jumps' },
  { value: 'alternate', label: 'Every other break' },
]

export const goalMetrics = [
  { value: 'jumps', label: 'Total jumps' },
  { value: 'minutes', label: 'Jump minutes' },
]
