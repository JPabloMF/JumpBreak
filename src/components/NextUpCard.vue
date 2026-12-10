<script setup>
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: null },
  // The desktop sidebar shows the same content without the card chrome.
  bare: { type: Boolean, default: false },
})
</script>

<template>
  <div
    :class="
      bare
        ? ''
        : 'rounded-2xl bg-skin-surface px-4 py-3 shadow-[0_1px_2px_rgb(0_0_0_/_0.04)]'
    "
  >
    <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-skin-muted">Next</p>
    <p
      :key="label"
      class="mt-1 animate-[value-in_320ms_var(--ease-fluid)] text-[15px] font-bold text-skin-ink"
    >
      {{ label }}
    </p>
    <p v-if="hint" class="mt-0.5 text-[13px] text-skin-muted">{{ hint }}</p>
  </div>
</template>
