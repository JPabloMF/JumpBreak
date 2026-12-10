import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { presets } from '../data/presets'

const STORAGE_KEY = 'jumpbreak.settings'

const defaults = {
  // Timing
  workMin: 25,
  jumpSetSec: 60,
  restSec: 30,
  jumpSetsPerBreak: 3,
  cyclesBeforeLongBreak: 4,
  longBreakMin: 10,
  breakPattern: 'every',
  lowImpact: false,

  // Goals
  goalMetric: 'jumps',
  targetJumps: 1000,
  targetMinutes: 20,

  // Alerts
  sound: true,
  vibration: true,
  autoAdvance: false,

  // Appearance
  theme: 'light',
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...defaults, ...JSON.parse(raw) } : { ...defaults }
  } catch {
    return { ...defaults }
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const state = ref(load())

  watch(
    state,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage unavailable (private window) — settings stay in memory */
      }
    },
    { deep: true }
  )

  /** The preset whose values the current settings still match, if any. */
  const activePreset = computed(
    () =>
      presets.find((preset) =>
        Object.entries(preset.values).every(([key, value]) => state.value[key] === value)
      ) ?? null
  )

  const targetLabel = computed(() =>
    state.value.goalMetric === 'jumps'
      ? `${state.value.targetJumps.toLocaleString()} jumps`
      : `${state.value.targetMinutes} min`
  )

  function applyPreset(id) {
    const preset = presets.find((item) => item.id === id)
    if (preset) Object.assign(state.value, preset.values)
  }

  function set(key, value) {
    state.value[key] = value
  }

  function toggle(key) {
    state.value[key] = !state.value[key]
  }

  function reset() {
    state.value = { ...defaults }
  }

  return { state, activePreset, targetLabel, applyPreset, set, toggle, reset }
})
