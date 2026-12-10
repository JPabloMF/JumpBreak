<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], required: true },
  // [{ value, label }]
  options: { type: Array, required: true },
})

defineEmits(['update:modelValue'])

const selected = computed(() =>
  Math.max(0, props.options.findIndex((option) => option.value === props.modelValue))
)

// One shared indicator slides between segments instead of each segment
// toggling its own background, so the choice visibly travels.
// Width: the track minus padding (2 × 4px) and gaps (4px each), split evenly.
const indicator = computed(() => {
  const n = props.options.length
  return {
    width: `calc((100% - 8px - ${(n - 1) * 4}px) / ${n})`,
    transform: `translateX(calc(${selected.value} * (100% + 4px)))`,
  }
})
</script>

<template>
  <div class="relative flex gap-1 rounded-xl bg-skin-bg p-1" role="radiogroup">
    <span
      class="absolute inset-y-1 left-1 rounded-lg bg-skin-surface shadow-[0_1px_2px_rgb(0_0_0_/_0.08)] transition-transform duration-[450ms] ease-snap"
      :style="indicator"
      aria-hidden="true"
    />
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      :aria-checked="modelValue === option.value"
      class="relative flex-1 rounded-lg px-3 py-2 text-[13px] font-bold transition-[color,scale] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent active:scale-[0.96]"
      :class="
        modelValue === option.value ? 'text-skin-ink' : 'text-skin-muted hover:text-skin-ink'
      "
      @click="$emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
