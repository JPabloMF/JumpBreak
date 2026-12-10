<script setup>
defineProps({
  // solid  — the one primary action on the screen
  // outline — equal-weight secondary actions (the jump screen uses a pair)
  // quiet  — text-only links sitting under the primary action
  variant: { type: String, default: 'solid' },
  block: { type: Boolean, default: false },
})
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center justify-center rounded-xl text-[15px] font-bold transition-[background-color,color,opacity,scale] duration-300 ease-snap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent active:scale-[0.97] active:duration-75 active:ease-out"
    :class="[
      block ? 'w-full' : '',
      {
        solid: 'bg-skin-accent px-5 py-3.5 text-skin-on-accent hover:opacity-90',
        outline:
          'border-2 border-skin-accent px-5 py-3 text-skin-accent hover:bg-skin-accent/10',
        quiet: 'px-1 py-1 text-skin-accent hover:opacity-70',
      }[variant],
    ]"
  >
    <slot />
  </button>
</template>
