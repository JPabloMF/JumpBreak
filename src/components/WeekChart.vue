<script setup>
import { computed } from 'vue'

const props = defineProps({
  days: { type: Array, required: true },
  target: { type: Number, required: true },
})

// Keep the goal line at a fixed height so the dashed rule reads as a
// constant reference, and let bars overshoot it when a day beats the goal.
const GOAL_LINE = 72

const ceiling = computed(() => {
  const peak = Math.max(props.target, ...props.days.map((d) => d.value))
  return peak > 0 ? peak : 1
})

const scale = computed(() => {
  // Height in px for one unit, pinned so `target` lands on the goal line.
  const unit = GOAL_LINE / Math.max(1, props.target)
  const tallest = ceiling.value * unit
  // Never let an exceptional day run past the plot area.
  return tallest > 118 ? 118 / ceiling.value : unit
})

const heightFor = (value) => Math.max(value > 0 ? 4 : 0, Math.round(value * scale.value))
</script>

<template>
  <div>
    <div class="flex items-baseline justify-between">
      <h2 class="text-[15px] font-bold text-skin-ink">Last 7 days</h2>
      <p class="text-[12px] text-skin-muted">Dashed line = goal</p>
    </div>

    <!-- The goal line lives inside the plot, measured from the same
         baseline as the bars, so a day that exactly met the goal touches it. -->
    <div class="relative mt-5 h-[118px]">
      <div
        class="absolute inset-x-0 border-t border-dashed border-skin-track"
        :style="{ bottom: `${GOAL_LINE}px` }"
      />

      <div class="absolute inset-0 flex items-end justify-between gap-2">
        <div
          v-for="(day, i) in days"
          :key="day.key"
          class="w-full flex-1 animate-[bar-in_700ms_var(--ease-fluid)_both] rounded-t-[3px] transition-[height] duration-500 ease-fluid"
          :class="[
            day.isToday
              ? 'border-2 border-dashed border-skin-accent bg-transparent'
              : day.metGoal
                ? 'bg-skin-accent'
                : 'bg-skin-track',
          ]"
          :style="{
            height: `${day.isToday ? Math.max(heightFor(day.value), 44) : heightFor(day.value)}px`,
            animationDelay: `${i * 45}ms`,
          }"
          :title="`${day.value}`"
        />
      </div>
    </div>

    <div class="mt-1.5 flex justify-between gap-2">
      <span
        v-for="day in days"
        :key="day.key"
        class="flex-1 text-center text-[11px] font-medium text-skin-muted"
      >
        {{ day.label }}
      </span>
    </div>

    <p class="mt-3 text-[12px] leading-snug text-skin-muted">
      Darker bars met the goal. Today is still in progress (outlined).
    </p>
  </div>
</template>
