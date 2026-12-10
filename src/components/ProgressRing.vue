<script setup>
import { ref, computed, onMounted } from 'vue'

const props = defineProps({
  percent: { type: Number, default: 0 },
  size: { type: Number, default: 96 },
  strokeWidth: { type: Number, default: 10 },
})

const radius = computed(() => (props.size - props.strokeWidth) / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)
// Start empty and fill on the next frame, so arriving at a screen shows
// the day's progress being drawn rather than already sitting there.
const ready = ref(false)
onMounted(() => requestAnimationFrame(() => requestAnimationFrame(() => (ready.value = true))))

const dashOffset = computed(() => {
  const clamped = ready.value ? Math.min(100, Math.max(0, props.percent)) : 0
  return circumference.value * (1 - clamped / 100)
})
const center = computed(() => props.size / 2)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    :viewBox="`0 0 ${size} ${size}`"
    class="rotate-[-90deg]"
    aria-hidden="true"
  >
    <circle
      :cx="center"
      :cy="center"
      :r="radius"
      fill="none"
      class="stroke-skin-track"
      :stroke-width="strokeWidth"
    />
    <circle
      :cx="center"
      :cy="center"
      :r="radius"
      fill="none"
      class="stroke-skin-accent"
      :stroke-width="strokeWidth"
      stroke-linecap="round"
      :stroke-dasharray="circumference"
      :stroke-dashoffset="dashOffset"
      style="transition: stroke-dashoffset 0.9s var(--ease-fluid)"
    />
  </svg>
</template>
