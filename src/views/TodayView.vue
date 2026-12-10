<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStatsStore } from '../stores/stats'
import { useSettingsStore } from '../stores/settings'
import { useSessionStore } from '../stores/session'
import ProgressRing from '../components/ProgressRing.vue'
import WeekChart from '../components/WeekChart.vue'
import AppButton from '../components/AppButton.vue'

const router = useRouter()
const stats = useStatsStore()
const settings = useSettingsStore()
const session = useSessionStore()

const dateLabel = computed(() =>
  new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
)

const unit = computed(() => (settings.state.goalMetric === 'jumps' ? 'jumps' : 'min'))

const remainingLine = computed(() =>
  stats.goalMet
    ? 'Goal met today'
    : `${stats.remaining.toLocaleString()} ${unit.value} to go`
)

const streakHint = computed(() => {
  if (stats.streak === 0) return 'No streak yet'
  return stats.goalMet ? 'Goal met today' : 'Goal met yesterday'
})

function startBreak() {
  session.startBreakNow()
  router.push({ name: 'timer' })
}
</script>

<template>
  <div data-phase="focus" class="safe-area min-h-full bg-skin-bg text-skin-ink">
    <div class="mx-auto flex min-h-full w-full max-w-md flex-col px-5 pb-6 pt-5">
      <header class="flex items-baseline justify-between">
        <h1 class="text-[20px] font-extrabold tracking-[-0.01em]">Today</h1>
        <p class="text-[13px] font-medium text-skin-muted">{{ dateLabel }}</p>
      </header>

      <!-- Daily goal -->
      <section
        class="mt-4 flex items-center gap-5 rounded-2xl bg-skin-surface px-5 py-5 shadow-[0_1px_2px_rgb(0_0_0_/_0.04)]"
      >
        <div class="relative grid shrink-0 place-items-center">
          <ProgressRing :percent="stats.percent" :size="104" :stroke-width="11" />
          <div class="absolute text-center">
            <p class="tabnum text-[22px] font-extrabold leading-none">
              {{ stats.progress.toLocaleString() }}
            </p>
            <p class="mt-1 text-[11px] text-skin-muted">
              of {{ stats.target.toLocaleString() }}
            </p>
          </div>
        </div>

        <div>
          <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-skin-muted">
            Daily goal
          </p>
          <p class="mt-1 text-[20px] font-extrabold leading-[1.15] tracking-[-0.01em]">
            {{ remainingLine }}
          </p>
          <p class="mt-1.5 text-[13px] text-skin-muted">
            Goal: {{ settings.state.goalMetric === 'jumps' ? 'total jumps' : 'jump minutes' }}
          </p>
        </div>
      </section>

      <!-- Streak + time -->
      <section class="mt-3 grid grid-cols-2 gap-3">
        <div class="rounded-2xl bg-skin-surface px-4 py-4 shadow-[0_1px_2px_rgb(0_0_0_/_0.04)]">
          <p class="text-[13px] text-skin-muted">Streak</p>
          <p class="mt-1 text-[24px] font-extrabold leading-none tracking-[-0.02em]">
            {{ stats.streak }} {{ stats.streak === 1 ? 'day' : 'days' }}
          </p>
          <p class="mt-1.5 text-[12px] text-skin-muted">{{ streakHint }}</p>
        </div>

        <div class="rounded-2xl bg-skin-surface px-4 py-4 shadow-[0_1px_2px_rgb(0_0_0_/_0.04)]">
          <p class="text-[13px] text-skin-muted">Jump time today</p>
          <p class="mt-1 text-[24px] font-extrabold leading-none tracking-[-0.02em]">
            {{ stats.jumpMinutesToday }} min
          </p>
          <p class="mt-1.5 text-[12px] text-skin-muted">
            Across {{ stats.today.breaks }} {{ stats.today.breaks === 1 ? 'break' : 'breaks' }}
          </p>
        </div>
      </section>

      <!-- Week -->
      <section
        class="mt-3 rounded-2xl bg-skin-surface px-5 py-4 shadow-[0_1px_2px_rgb(0_0_0_/_0.04)]"
      >
        <WeekChart :days="stats.lastSevenDays" :target="stats.target" />
      </section>

      <!-- Actions -->
      <div class="mt-auto grid grid-cols-2 gap-3 pt-6">
        <AppButton variant="outline" block @click="router.push({ name: 'settings' })">
          Edit goal
        </AppButton>
        <AppButton variant="solid" block @click="startBreak">Start a break</AppButton>
      </div>
    </div>
  </div>
</template>
