<script setup>
defineProps({
  // Array of booleans — true for a step already reached.
  steps: { type: Array, default: () => [] },
  // The jump screen outlines its upcoming dots instead of tinting them.
  outlined: { type: Boolean, default: false },
})
</script>

<template>
  <div class="flex items-center justify-center gap-2" aria-hidden="true">
    <!-- A dot pops once as it fills: the animation runs when its class lands. -->
    <span
      v-for="(filled, i) in steps"
      :key="i"
      class="size-2 rounded-full transition-[background-color,border-color] duration-300"
      :class="[
        filled ? 'bg-skin-accent' : outlined ? 'bg-transparent' : 'bg-skin-track',
        outlined && !filled ? 'border-2 border-skin-accent' : '',
        filled ? 'animate-[dot-pop_520ms_var(--ease-snap)]' : '',
      ]"
    />
  </div>
</template>
