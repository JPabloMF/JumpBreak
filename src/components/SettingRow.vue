<script setup>
defineProps({
  label: { type: String, required: true },
  hint: { type: String, default: null },
  // Stacks the control under the label (used by "Daily goal measured by").
  stacked: { type: Boolean, default: false },
})
</script>

<template>
  <div
    class="px-4 py-3"
    :class="stacked ? '' : 'flex items-center justify-between gap-4'"
  >
    <div :class="stacked ? 'mb-2' : ''">
      <p class="text-[15px] text-skin-ink">{{ label }}</p>
      <p v-if="hint" class="mt-0.5 text-[12px] leading-snug text-skin-muted">{{ hint }}</p>
    </div>
    <slot />
  </div>
</template>
