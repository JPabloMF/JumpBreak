<script setup>
import { computed } from 'vue'
import { formatKcal } from '../data/calories'

const props = defineProps({
  /** Calories burned today. */
  today: { type: Number, required: true },
  /** Calories from the last logged set, or null before one is logged. */
  lastSet: { type: Number, default: null },
})

const todayLabel = computed(() => formatKcal(props.today))
const lastSetLabel = computed(() =>
  props.lastSet ? `+${formatKcal(props.lastSet)} last set` : null
)
</script>

<template>
  <footer
    class="calories-bar fixed inset-x-0 bottom-0 z-10 border-t border-skin-line bg-skin-chrome text-skin-ink"
    aria-live="polite"
  >
    <div class="flex h-11 items-center justify-between px-5 lg:px-8">
      <p class="flex items-center gap-2 text-[13px] font-medium text-skin-muted">
        <svg viewBox="0 0 24 24" fill="none" class="size-4 text-skin-accent" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path
            d="M12 21c-3.9 0-7-2.8-7-6.6 0-2.7 1.6-4.6 3.2-6.2.4 1.7 1.3 2.9 2.6 3.4C10.4 8 11.8 5 14.6 3c-.3 2.6.8 4.4 2.2 6 1.3 1.5 2.2 3.1 2.2 5.4C19 18.2 15.9 21 12 21Z"
            stroke-linejoin="round"
          />
        </svg>
        Burned today
      </p>

      <div class="flex items-baseline gap-3">
        <span
          v-if="lastSetLabel"
          :key="lastSetLabel"
          class="tabnum animate-[value-in_320ms_var(--ease-fluid)] text-[12px] text-skin-muted"
        >
          {{ lastSetLabel }}
        </span>
        <span
          :key="todayLabel"
          class="tabnum inline-block animate-[value-in_320ms_var(--ease-fluid)] text-[15px] font-extrabold tracking-[-0.01em]"
        >
          {{ todayLabel }} <span class="text-[12px] font-bold text-skin-muted">kcal</span>
        </span>
      </div>
    </div>
  </footer>
</template>
