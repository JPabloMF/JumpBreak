<script setup>
defineProps({
  label: { type: String, required: true },
})
</script>

<template>
  <span
    class="inline-flex items-center rounded-full bg-skin-badge px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-skin-on-badge"
  >
    {{ label }}
  </span>
</template>
