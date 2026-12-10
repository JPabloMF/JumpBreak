<script setup>
import { computed } from 'vue'

/**
 * Renders as plain bold value text, matching the settings list in the
 * design. Tapping advances to the next allowed value and wraps around,
 * which keeps the row free of steppers without making it read-only.
 */
const props = defineProps({
  modelValue: { type: [Number, String], required: true },
  options: { type: Array, required: true },
  format: { type: Function, default: (value) => String(value) },
  // Renders in the accent colour — used for word values like "Every break jumps".
  accent: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

const display = computed(() => props.format(props.modelValue))

function advance() {
  const at = props.options.indexOf(props.modelValue)
  emit('update:modelValue', props.options[(at + 1) % props.options.length])
}
</script>

<template>
  <button
    type="button"
    class="rounded-md px-1 py-0.5 text-[15px] font-bold transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
    :class="accent ? 'text-skin-accent' : 'text-skin-ink'"
    :aria-label="`${display} — tap to change`"
    @click="advance"
  >
    <span :key="display" class="inline-block animate-[value-in_260ms_var(--ease-fluid)]">
      {{ display }}
    </span>
  </button>
</template>
