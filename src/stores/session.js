import { defineStore } from 'pinia'
import { ref, computed, onScopeDispose } from 'vue'
import { useSettingsStore } from './settings'
import { useStatsStore } from './stats'

/**
 * The session is a flat queue of phases, regenerated whenever timing
 * settings change. One "round" is `cyclesBeforeLongBreak` work blocks,
 * each followed by a break, and closed by a long break.
 */
function buildRound(s) {
  const phases = []

  for (let block = 1; block <= s.cyclesBeforeLongBreak; block += 1) {
    phases.push({ kind: 'focus', seconds: s.workMin * 60, block })

    // On the "alternate" pattern only the odd breaks get jump sets.
    const jumps = s.breakPattern === 'every' || block % 2 === 1
    if (!jumps) {
      phases.push({ kind: 'rest', seconds: s.restSec, block, breather: true })
      continue
    }

    for (let set = 1; set <= s.jumpSetsPerBreak; set += 1) {
      phases.push({
        kind: 'jump',
        seconds: s.jumpSetSec,
        block,
        set,
        setTotal: s.jumpSetsPerBreak,
      })
      // Rest sits between sets, never after the last one.
      if (set < s.jumpSetsPerBreak) {
        phases.push({
          kind: 'rest',
          seconds: s.restSec,
          block,
          set,
          setTotal: s.jumpSetsPerBreak,
        })
      }
    }
  }

  phases.push({ kind: 'longBreak', seconds: s.longBreakMin * 60 })
  return phases
}

export const useSessionStore = defineStore('session', () => {
  const settings = useSettingsStore()
  const stats = useStatsStore()

  const queue = ref(buildRound(settings.state))
  const index = ref(0)
  const remaining = ref(queue.value[0].seconds)
  const running = ref(false)
  const round = ref(1)
  // A finished jump set holds here until the count is entered, so the
  // timer never advances while the rope is still in your hands.
  const awaitingCount = ref(false)
  const lastSetJumps = ref(null)

  let ticker = null
  let deadline = 0

  const phase = computed(() => queue.value[index.value])
  const kind = computed(() => phase.value.kind)
  const duration = computed(() => phase.value.seconds)

  const elapsed = computed(() => Math.max(0, duration.value - remaining.value))
  const percent = computed(() =>
    duration.value > 0 ? (elapsed.value / duration.value) * 100 : 0
  )

  const minutes = computed(() => Math.floor(Math.max(0, remaining.value) / 60))
  const seconds = computed(() => Math.max(0, remaining.value) % 60)
  const clock = computed(
    () =>
      `${String(minutes.value).padStart(2, '0')}:${String(seconds.value).padStart(2, '0')}`
  )

  /** The next phase, wrapping round to the start of the following round. */
  const nextPhase = computed(() => queue.value[(index.value + 1) % queue.value.length])

  const nextLabel = computed(() => {
    const next = nextPhase.value
    if (next.kind === 'focus') return `Work block ${next.block} · ${settings.state.workMin} min`
    if (next.kind === 'jump') return `Jump set ${next.set} of ${next.setTotal} · ${next.seconds} s`
    if (next.kind === 'longBreak') return `Long break · ${settings.state.longBreakMin} min`
    return next.breather ? `Breather · ${next.seconds} s` : `Rest · ${next.seconds} s`
  })

  const nextHint = computed(() =>
    kind.value === 'focus' ? 'Starts when this work block ends' : null
  )

  /** Dots track work blocks during focus, and jump sets during a break. */
  const dots = computed(() => {
    if (kind.value === 'focus' || kind.value === 'longBreak') {
      const total = settings.state.cyclesBeforeLongBreak
      const current = phase.value.block ?? total
      return Array.from({ length: total }, (_, i) => i < current)
    }
    const total = phase.value.setTotal ?? settings.state.jumpSetsPerBreak
    const current = phase.value.set ?? 0
    return Array.from({ length: total }, (_, i) => i < current)
  })

  const caption = computed(() => {
    const total = settings.state.cyclesBeforeLongBreak
    if (kind.value === 'focus') {
      return `Work block ${phase.value.block} of ${total} · Cycle ${round.value} of ${total}`
    }
    if (kind.value === 'jump') return `Set ${phase.value.set} · ${phase.value.seconds} s`
    if (kind.value === 'longBreak') return 'Long break · stand up and walk'
    if (phase.value.breather) return 'A break without jumping'
    const togo = (phase.value.setTotal ?? 0) - (phase.value.set ?? 0)
    return `Set ${phase.value.set} done · ${togo} to go`
  })

  const badge = computed(() => {
    if (kind.value === 'focus') return 'FOCUS'
    if (kind.value === 'jump') return `JUMP SET ${phase.value.set} OF ${phase.value.setTotal}`
    if (kind.value === 'longBreak') return 'LONG BREAK'
    return 'REST'
  })

  const badgeAside = computed(() => {
    if (kind.value === 'jump') return `Set ${phase.value.set} · ${phase.value.seconds} s`
    if (kind.value === 'rest') return phase.value.breather ? 'Breather' : 'Between sets'
    return null
  })

  const headline = computed(() => {
    if (kind.value === 'rest') return 'Catch your breath'
    if (kind.value === 'longBreak') return 'Take the long one'
    return null
  })

  const coaching = computed(() => {
    if (kind.value === 'jump') {
      if (awaitingCount.value) return 'Set done. Log your jumps.'
      return settings.state.lowImpact
        ? 'Low impact. Step side to side.'
        : 'Keep it steady. Land softly.'
    }
    if (kind.value === 'rest') return 'Shake out your legs. Sip some water.'
    if (kind.value === 'longBreak') return 'Walk it off. Look out a window.'
    return null
  })

  function notify() {
    if (settings.state.vibration && navigator.vibrate) navigator.vibrate(60)
  }

  function stopTicker() {
    if (ticker) {
      clearInterval(ticker)
      ticker = null
    }
  }

  function tick() {
    // Deadline-based, so a throttled background tab cannot drift.
    const left = Math.round((deadline - Date.now()) / 1000)
    if (left > 0) {
      remaining.value = left
      return
    }
    remaining.value = 0
    if (kind.value === 'jump') {
      notify()
      finishJumpSet()
      return
    }
    completePhase()
  }

  function start() {
    // A finished set is holding for its count — restarting here would
    // re-fire tick() at zero and bank the same seconds twice.
    if (running.value || awaitingCount.value) return
    running.value = true
    deadline = Date.now() + remaining.value * 1000
    stopTicker()
    ticker = setInterval(tick, 250)
  }

  function pause() {
    running.value = false
    stopTicker()
  }

  function toggle() {
    if (running.value) pause()
    else start()
  }

  function goTo(nextIndex, { nextRound = false } = {}) {
    if (nextRound) round.value += 1
    index.value = nextIndex
    remaining.value = queue.value[nextIndex].seconds
    awaitingCount.value = false
    if (running.value) deadline = Date.now() + remaining.value * 1000
  }

  function advance() {
    const last = index.value === queue.value.length - 1
    goTo(last ? 0 : index.value + 1, { nextRound: last })
    if (settings.state.autoAdvance) start()
    else pause()
  }

  /**
   * The set is over but the jumps are not logged yet. Bank the time now
   * and hold the queue until `logJumps` is called.
   */
  function finishJumpSet() {
    stats.addJumpSeconds(elapsed.value)
    awaitingCount.value = true
    pause()
  }

  /** Record the entered total and move on to the rest phase. */
  function logJumps(count) {
    const total = Number.isFinite(count) ? Math.max(0, Math.trunc(count)) : 0
    if (total > 0) stats.addJumps(total)
    if (phase.value.set === phase.value.setTotal) stats.addBreak()
    lastSetJumps.value = total
    advance()
    // Logging the count is the "go" for what follows: a rest or long
    // break starts counting at once, even with auto-advance off, since
    // there is nothing to get ready for. Work and jump sets still wait.
    if (kind.value === 'rest' || kind.value === 'longBreak') start()
  }

  function completePhase() {
    notify()
    advance()
  }

  function skipPhase() {
    if (kind.value === 'jump') {
      // Cutting a set short still earned jumps — ask for them.
      if (!awaitingCount.value) {
        finishJumpSet()
        return
      }
      // Already asking, and the answer is "don't bother".
      logJumps(0)
      return
    }
    completePhase()
  }

  function reset() {
    pause()
    queue.value = buildRound(settings.state)
    index.value = 0
    remaining.value = queue.value[0].seconds
    round.value = 1
    awaitingCount.value = false
    lastSetJumps.value = null
  }

  /** Skip the rest of the work block and open the break now. */
  function startBreakNow() {
    const target = queue.value.findIndex((item, i) => i > index.value && item.kind !== 'focus')
    goTo(target === -1 ? 0 : target)
    start()
  }

  /**
   * Abandon the rest of this break and return to the work screen, paused.
   * Seconds already jumped still count; the break itself does not, since
   * it was never finished.
   */
  function endBreak() {
    if (kind.value === 'focus') return
    if (kind.value === 'jump' && !awaitingCount.value) stats.addJumpSeconds(elapsed.value)
    pause()
    const target = queue.value.findIndex((item, i) => i > index.value && item.kind === 'focus')
    // No work block left in this round: the next one starts the new round.
    if (target === -1) goTo(0, { nextRound: true })
    else goTo(target)
  }

  /** Re-derive the queue after a timing change, holding the same phase kind. */
  function rebuild() {
    const wasRunning = running.value
    const currentKind = kind.value
    pause()
    queue.value = buildRound(settings.state)
    const target = queue.value.findIndex((item) => item.kind === currentKind)
    goTo(target === -1 ? 0 : target)
    if (wasRunning) start()
  }

  onScopeDispose(stopTicker)

  return {
    queue,
    index,
    remaining,
    running,
    round,
    awaitingCount,
    lastSetJumps,
    phase,
    kind,
    duration,
    elapsed,
    percent,
    clock,
    nextPhase,
    nextLabel,
    nextHint,
    dots,
    caption,
    badge,
    badgeAside,
    headline,
    coaching,
    start,
    pause,
    toggle,
    skipPhase,
    reset,
    logJumps,
    startBreakNow,
    endBreak,
    rebuild,
  }
})
