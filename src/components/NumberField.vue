<script setup>
import { ref, watch } from 'vue'

/**
 * A free-entry number styled like ValuePicker's bold value text. It
 * commits on change (Enter or blur), not per keystroke: every timing
 * commit rebuilds the session queue and resets the running clock.
 */
const props = defineProps({
  modelValue: { type: Number, required: true },
  min: { type: Number, default: 1 },
  max: { type: Number, default: 999 },
  suffix: { type: String, default: '' },
  label: { type: String, required: true },
  /** Decimal places accepted; 0 keeps the field to whole numbers. */
  decimals: { type: Number, default: 0 },
})

const emit = defineEmits(['update:modelValue'])

const draft = ref(String(props.modelValue))
watch(
  () => props.modelValue,
  (value) => (draft.value = String(value))
)

function round(value) {
  const factor = 10 ** props.decimals
  return Math.round(value * factor) / factor
}

function commit() {
  const value = props.decimals ? round(Number(draft.value)) : Math.trunc(Number(draft.value))
  // Empty or junk input snaps back rather than writing a broken timing.
  if (draft.value === '' || !Number.isFinite(value)) {
    draft.value = String(props.modelValue)
    return
  }
  const clamped = Math.min(props.max, Math.max(props.min, value))
  draft.value = String(clamped)
  if (clamped !== props.modelValue) emit('update:modelValue', clamped)
}
</script>

<template>
  <label class="flex items-baseline gap-1 text-[15px] font-bold text-skin-ink">
    <input
      v-model="draft"
      type="number"
      :inputmode="decimals ? 'decimal' : 'numeric'"
      :min="min"
      :max="max"
      :step="decimals ? 'any' : 1"
      :aria-label="label"
      class="tabnum w-[5ch] rounded-md border border-skin-line bg-skin-bg px-1.5 py-0.5 text-right font-bold text-skin-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
      @change="commit"
      @keydown.enter="$event.target.blur()"
    />
    <span v-if="suffix">{{ suffix }}</span>
  </label>
</template>

<style scoped>
input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type='number'] {
  -moz-appearance: textfield;
}
</style>
