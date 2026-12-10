<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  label: { type: String, default: '' },
})

defineEmits(['update:modelValue'])
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :aria-label="label || undefined"
    class="group relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
    :class="modelValue ? 'bg-skin-accent' : 'bg-skin-track'"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <!-- The thumb stretches toward its destination while pressed, then
         springs across. -->
    <span
      class="absolute left-[3px] top-[3px] h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0_/_0.18)] transition-[translate,width] duration-[420ms] ease-snap group-active:w-6 group-active:duration-150"
      :class="
        modelValue
          ? 'translate-x-5 group-active:translate-x-4'
          : 'translate-x-0'
      "
    />
  </button>
</template>
