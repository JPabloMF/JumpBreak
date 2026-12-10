<script setup>
import { computed } from 'vue'

const props = defineProps({
  value: { type: String, required: true },
  // `hero`    — the work-block timer
  // `mega`    — the jump set, deliberately oversized so it reads mid-jump
  // `compact` — the rest timer, which sits under a headline and leaves
  //             room for the coaching copy
  size: { type: String, default: 'hero' },
})

// One slot per character, keyed by position, so only the digits that
// actually changed roll; tabular figures keep every slot the same width.
const chars = computed(() => props.value.split(''))
</script>

<template>
  <div
    class="tabnum no-select font-extrabold leading-[0.86] tracking-[-0.045em] text-skin-ink"
    :class="
      {
        hero: 'text-[clamp(4.5rem,22vw,8.5rem)] lg:text-[clamp(7rem,13vw,11rem)]',
        mega: 'text-[clamp(5.5rem,27vw,11rem)] lg:text-[clamp(7rem,min(17vw,28vh),15rem)]',
        compact: 'text-[clamp(3.25rem,15vw,5rem)]',
      }[size]
    "
    role="timer"
    aria-live="off"
    :aria-label="value"
  >
    <span
      v-for="(char, i) in chars"
      :key="i"
      class="relative inline-block"
      aria-hidden="true"
    >
      <Transition name="digit">
        <span :key="char" class="inline-block">{{ char }}</span>
      </Transition>
    </span>
  </div>
</template>
