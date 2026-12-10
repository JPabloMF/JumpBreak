<script setup>
defineProps({
  label: { type: String, default: '' },
})
</script>

<template>
  <section>
    <h2
      v-if="label"
      class="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-skin-muted"
    >
      {{ label }}
    </h2>
    <div
      class="divide-y divide-skin-line overflow-hidden rounded-2xl bg-skin-surface shadow-[0_1px_2px_rgb(0_0_0_/_0.04)]"
    >
      <slot />
    </div>
  </section>
</template>
