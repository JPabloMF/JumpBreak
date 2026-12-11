import { defineStore } from 'pinia'
import { ref, computed, watch, onScopeDispose } from 'vue'
import { useSettingsStore } from './settings'
import { kcalForJumps } from '../data/calories'

const STORAGE_KEY = 'jumpbreak.stats'

const dayKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

/** One record per calendar day: jumps counted, seconds jumped, breaks taken, kcal burned. */
function blankDay() {
  return { jumps: 0, jumpSeconds: 0, breaks: 0, kcal: 0 }
}

// Days recorded before calories existed have no `kcal`; derive it from their jumps.
const kcalOf = (record) => record.kcal ?? kcalForJumps(record.jumps)

export const useStatsStore = defineStore('stats', () => {
  const settings = useSettingsStore()
  const days = ref(load())

  watch(
    days,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage unavailable — stats stay in memory for this session */
      }
    },
    { deep: true }
  )

  function dayRecord(key) {
    if (!days.value[key]) days.value[key] = blankDay()
    return days.value[key]
  }

  // `today` must notice midnight even when nothing else changes — an app
  // left open overnight would otherwise keep showing yesterday's totals.
  const currentDay = ref(dayKey())
  const refreshDay = () => {
    const key = dayKey()
    if (key !== currentDay.value) currentDay.value = key
  }
  const dayTimer = setInterval(refreshDay, 30_000)
  document.addEventListener('visibilitychange', refreshDay)
  onScopeDispose(() => {
    clearInterval(dayTimer)
    document.removeEventListener('visibilitychange', refreshDay)
  })

  const today = computed(() => days.value[currentDay.value] ?? blankDay())

  const kcalToday = computed(() => kcalOf(today.value))

  const target = computed(() =>
    settings.state.goalMetric === 'jumps'
      ? settings.state.targetJumps
      : settings.state.targetMinutes
  )

  /** Progress in whichever unit the goal is measured in. */
  const progress = computed(() =>
    settings.state.goalMetric === 'jumps'
      ? today.value.jumps
      : Math.floor(today.value.jumpSeconds / 60)
  )

  const remaining = computed(() => Math.max(0, target.value - progress.value))
  const percent = computed(() =>
    target.value > 0 ? Math.min(100, (progress.value / target.value) * 100) : 0
  )
  const goalMet = computed(() => progress.value >= target.value)

  const jumpMinutesToday = computed(() => Math.floor(today.value.jumpSeconds / 60))

  /** Oldest-first list of the last seven days, today last. */
  const lastSevenDays = computed(() => {
    currentDay.value // re-run at midnight so the week shifts along
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    const out = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date()
      date.setDate(date.getDate() - offset)
      const key = dayKey(date)
      const record = days.value[key] ?? blankDay()
      const value =
        settings.state.goalMetric === 'jumps'
          ? record.jumps
          : Math.floor(record.jumpSeconds / 60)
      out.push({
        key,
        label: labels[date.getDay()],
        value,
        metGoal: value >= target.value,
        isToday: offset === 0,
      })
    }
    return out
  })

  /** Consecutive days up to yesterday that met the goal, plus today if met. */
  const streak = computed(() => {
    currentDay.value // re-run at midnight
    let count = 0
    for (let offset = 0; offset < 365; offset += 1) {
      const date = new Date()
      date.setDate(date.getDate() - offset)
      const record = days.value[dayKey(date)]
      if (!record) {
        if (offset === 0) continue
        break
      }
      const value =
        settings.state.goalMetric === 'jumps'
          ? record.jumps
          : Math.floor(record.jumpSeconds / 60)
      if (value >= target.value) count += 1
      else if (offset === 0) continue
      else break
    }
    return count
  })

  function addJumps(count = 1) {
    refreshDay()
    const record = dayRecord(currentDay.value)
    record.kcal = kcalOf(record) + kcalForJumps(count)
    record.jumps += count
  }

  function addJumpSeconds(seconds) {
    refreshDay()
    dayRecord(currentDay.value).jumpSeconds += seconds
  }

  function addBreak() {
    refreshDay()
    dayRecord(currentDay.value).breaks += 1
  }

  return {
    days,
    today,
    target,
    progress,
    remaining,
    percent,
    goalMet,
    jumpMinutesToday,
    kcalToday,
    lastSevenDays,
    streak,
    addJumps,
    addJumpSeconds,
    addBreak,
  }
})
