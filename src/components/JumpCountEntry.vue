<script setup>
import { ref, computed, nextTick, onMounted } from 'vue'
import { kcalForJumps, formatKcal } from '../data/calories'

const emit = defineEmits(['submit', 'skip'])

const count = ref('')
const field = ref(null)

const setKcal = computed(() => {
  const jumps = Number(count.value)
  return Number.isFinite(jumps) && jumps > 0 ? formatKcal(kcalForJumps(jumps)) : '0'
})

// The set has just ended and both hands are free — put the caret in the
// field so the count can be typed without aiming at it first.
onMounted(async () => {
  await nextTick()
  field.value?.focus()
})

function submit() {
  emit('submit', count.value === '' ? 0 : Number(count.value))
  count.value = ''
}
</script>

<template>
  <form class="animate-rise" @submit.prevent="submit">
    <label
      for="jump-count"
      class="block text-center text-[11px] font-bold uppercase tracking-[0.12em] text-skin-ink"
    >
      Jumps this set
    </label>

    <input
      id="jump-count"
      ref="field"
      v-model="count"
      type="number"
      inputmode="numeric"
      min="0"
      step="1"
      placeholder="0"
      autocomplete="off"
      class="tabnum mt-2 w-full rounded-3xl bg-skin-surface py-6 text-center text-[56px] font-extrabold leading-none tracking-[-0.04em] text-skin-on-accent placeholder:opacity-40 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
    />

    <p class="tabnum mt-2 text-center text-[14px] font-semibold text-skin-ink">
      ≈ {{ setKcal }} kcal this set
    </p>

    <button
      type="submit"
      class="mt-3 w-full rounded-xl bg-skin-accent px-5 py-3.5 text-[15px] font-bold text-skin-on-accent transition-[opacity,scale] duration-300 ease-snap hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent active:scale-[0.97] active:duration-75 active:ease-out"
    >
      Add and continue
    </button>

    <button
      type="button"
      class="mt-2 w-full py-1 text-[14px] font-bold text-skin-ink opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
      @click="emit('skip')"
    >
      Skip without logging
    </button>
  </form>
</template>

<style scoped>
/* The spinners fight the centred display type. */
input[type='number']::-webkit-outer-spin-button,
input[type='number']::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type='number'] {
  -moz-appearance: textfield;
}
</style>
