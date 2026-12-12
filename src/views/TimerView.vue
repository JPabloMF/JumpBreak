<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useSessionStore } from '../stores/session'
import { useSettingsStore } from '../stores/settings'
import { useStatsStore } from '../stores/stats'
import PhaseBadge from '../components/PhaseBadge.vue'
import TimerDisplay from '../components/TimerDisplay.vue'
import PhaseDots from '../components/PhaseDots.vue'
import NextUpCard from '../components/NextUpCard.vue'
import AppButton from '../components/AppButton.vue'
import JumpCountEntry from '../components/JumpCountEntry.vue'
import ProgressRing from '../components/ProgressRing.vue'
import JumpBuddy from '../components/JumpBuddy.vue'

const router = useRouter()
const session = useSessionStore()
const settings = useSettingsStore()
const stats = useStatsStore()

const isJump = computed(() => session.kind === 'jump')
const isRest = computed(() => session.kind === 'rest' || session.kind === 'longBreak')

// What the figure acts out. Hidden once a set ends: the count entry needs the room.
const buddyMode = computed(() => {
  if (isJump.value) {
    if (session.awaitingCount) return null
    return settings.state.lowImpact ? 'step' : 'jump'
  }
  if (session.kind === 'rest') return 'rest'
  if (session.kind === 'longBreak') return 'walk'
  return 'focus'
})

const primaryLabel = computed(() => {
  if (isRest.value) return 'Start next set now'
  return session.running ? 'Pause' : 'Start'
})

function onPrimary() {
  if (isRest.value) {
    session.skipPhase()
    session.start()
    return
  }
  session.toggle()
}

function onKey(event) {
  // Escape works even from the jump-count field, which grabs focus.
  if (event.key === 'Escape' && session.kind !== 'focus') {
    session.endBreak()
    return
  }
  if (event.target.closest?.('input, textarea, button')) return
  if (event.code === 'Space') {
    event.preventDefault()
    session.toggle()
  } else if (event.key.toLowerCase() === 's') {
    session.skipPhase()
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div
    :data-phase="session.kind"
    class="safe-area flex min-h-full flex-col bg-skin-bg text-skin-ink"
  >
    <!-- On desktop the header becomes a full-width bar above the split. -->
    <header class="lg:border-b lg:border-skin-line lg:bg-skin-chrome">
      <div
        class="flex w-full items-center justify-between px-5 pt-5 lg:px-8 lg:py-4"
      >
          <template v-if="isJump || isRest">
            <PhaseBadge :label="session.badge" />
            <div class="flex items-center gap-2">
              <p
                class="text-[13px] font-medium"
                :class="isJump ? 'text-skin-muted' : 'text-skin-ink'"
              >
                {{ session.badgeAside }}
              </p>
              <button
                type="button"
                class="-mr-1.5 rounded-lg p-1.5 text-skin-muted transition-colors hover:text-skin-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
                aria-label="End break and return to work"
                title="End break (Esc)"
                @click="session.endBreak()"
              >
                <svg viewBox="0 0 24 24" fill="none" class="size-[18px]" stroke="currentColor" stroke-width="1.8">
                  <path d="M6 6l12 12M18 6 6 18" stroke-linecap="round" />
                </svg>
              </button>
            </div>
          </template>

          <template v-else>
            <p class="text-[15px] font-bold text-skin-ink">Jump Break</p>
            <div class="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                class="rounded-lg p-1.5 text-skin-muted transition-colors hover:text-skin-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
                aria-label="Today"
                @click="router.push({ name: 'today' })"
              >
                <svg viewBox="0 0 24 24" fill="none" class="size-[18px]" stroke="currentColor" stroke-width="1.8">
                  <rect x="3" y="4.5" width="18" height="16" rx="3" />
                  <path d="M3 9.5h18M8 3v3M16 3v3" stroke-linecap="round" />
                </svg>
              </button>
              <button
                type="button"
                class="rounded-lg p-1.5 text-skin-muted transition-colors hover:text-skin-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
                aria-label="Settings"
                @click="router.push({ name: 'settings' })"
              >
                <svg viewBox="0 0 24 24" fill="none" class="size-[18px]" stroke="currentColor" stroke-width="1.8">
                  <circle cx="12" cy="12" r="3.2" />
                  <path
                    d="M12 2.8v2.4M12 18.8v2.4M4.5 12H2.1M21.9 12h-2.4M6.7 6.7 5 5M19 19l-1.7-1.7M17.3 6.7 19 5M5 19l1.7-1.7"
                    stroke-linecap="round"
                  />
                </svg>
              </button>
            </div>
            <nav class="hidden items-center gap-6 lg:flex">
              <RouterLink
                :to="{ name: 'today' }"
                class="text-[14px] font-bold text-skin-accent hover:opacity-70"
              >
                Today
              </RouterLink>
              <RouterLink
                :to="{ name: 'settings' }"
                class="text-[14px] font-bold text-skin-accent hover:opacity-70"
              >
                Settings
              </RouterLink>
            </nav>
          </template>
      </div>
    </header>

    <!-- ── Desktop: timer on the left, session context on the right ── -->
    <div class="flex w-full flex-1 flex-col lg:flex-row">
      <!-- Main column -->
      <div class="flex flex-1 flex-col px-5 pb-6 pt-1 lg:px-8 lg:pb-10 lg:pt-6">
        <!-- Clock block -->
        <!-- Keyed per phase so each new phase rises in rather than the
             old copy swapping underneath an unchanged layout. -->
        <div
          :key="`${session.round}-${session.index}`"
          class="flex animate-rise flex-col items-center"
          :class="
            isJump
              ? 'mt-4 items-start self-stretch lg:mt-auto lg:items-center'
              : 'mt-7 lg:mt-auto'
          "
        >
          <PhaseBadge v-if="session.kind === 'focus'" :label="session.badge" class="mb-5" />

          <JumpBuddy
            v-if="!isJump && buddyMode"
            :mode="buddyMode"
            :playing="session.running"
            class="mb-3 h-[min(8rem,16vh)] w-auto lg:h-40"
          />

          <p v-if="session.headline" class="mb-1 text-[15px] font-semibold text-skin-ink">
            {{ session.headline }}
          </p>

          <TimerDisplay
            :value="session.clock"
            :size="isRest ? 'compact' : isJump ? 'mega' : 'hero'"
            :class="isJump ? 'self-stretch text-left lg:text-center' : ''"
          />

          <p
            v-if="session.coaching"
            class="mt-3 text-[15px] font-semibold text-skin-ink"
            :class="isJump ? 'self-center' : ''"
          >
            {{ session.coaching }}
          </p>
          <p v-else class="mt-4 text-[14px] text-skin-muted">{{ session.caption }}</p>

          <PhaseDots :steps="session.dots" :outlined="isJump" class="mt-4" />

          <JumpBuddy
            v-if="isJump && buddyMode"
            :mode="buddyMode"
            :playing="session.running"
            class="mt-6 h-[min(11rem,21vh)] w-auto self-center lg:h-[min(13rem,17vh)]"
          />

          <p v-if="isRest" class="mt-3 text-[13px] text-skin-muted">{{ session.caption }}</p>
        </div>

        <!-- Running total, while both hands are on the rope -->
        <div v-if="isJump && !session.awaitingCount" class="mt-auto pt-10 text-center">
          <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-skin-ink">
            Jumps today
          </p>
          <p class="tabnum mt-1 text-[64px] font-extrabold leading-none tracking-[-0.04em] text-skin-ink">
            {{ stats.progress.toLocaleString() }}
          </p>
          <p class="mt-1 text-[14px] text-skin-muted">
            Goal: {{ stats.target.toLocaleString() }} · log this set when it ends
          </p>
        </div>

        <!-- Actions -->
        <div class="mt-auto pt-8" :class="isJump ? 'mt-6' : ''">
          <!-- The set is over: count the jumps, then continue. -->
          <JumpCountEntry
            v-if="isJump && session.awaitingCount"
            @submit="session.logJumps($event)"
            @skip="session.logJumps(0)"
          />

          <!-- The sidebar already carries "next up" on desktop. -->
          <NextUpCard
            v-else-if="!isJump"
            class="mb-3 lg:hidden"
            :label="session.nextLabel"
            :hint="session.nextHint"
          />

          <!-- Mid-set the jump screen pairs two equal outline buttons; every
               other phase leads with one solid action and quiet links. -->
          <div v-if="isJump && !session.awaitingCount" class="grid grid-cols-2 gap-3">
            <AppButton variant="outline" block @click="session.toggle()">
              {{ session.running ? 'Pause' : 'Resume' }}
            </AppButton>
            <AppButton variant="outline" block @click="session.skipPhase()">
              End set
            </AppButton>
          </div>

          <template v-else-if="!isJump">
            <div class="lg:hidden">
              <AppButton variant="solid" block @click="onPrimary">
                {{ primaryLabel }}
              </AppButton>

              <div class="mt-3 flex items-center justify-between">
                <AppButton v-if="isRest" variant="quiet" @click="session.toggle()">
                  {{ session.running ? 'Pause' : 'Resume' }}
                </AppButton>
                <AppButton v-else variant="quiet" @click="session.skipPhase()">
                  Skip phase
                </AppButton>

                <AppButton v-if="isRest" variant="quiet" @click="session.skipPhase()">
                  Skip phase
                </AppButton>
                <AppButton v-else variant="quiet" @click="session.reset()">Reset</AppButton>
              </div>
            </div>

            <!-- Desktop keeps all three actions on one centred row -->
            <div class="hidden justify-center gap-3 lg:flex">
              <AppButton variant="solid" @click="onPrimary">
                {{ primaryLabel }}{{ isRest ? '' : ' (Space)' }}
              </AppButton>
              <AppButton v-if="isRest" variant="outline" @click="session.toggle()">
                {{ session.running ? 'Pause' : 'Resume' }} (Space)
              </AppButton>
              <AppButton variant="outline" @click="session.skipPhase()">
                Skip phase (S)
              </AppButton>
              <AppButton variant="outline" @click="session.reset()">Reset</AppButton>
            </div>
          </template>
        </div>
      </div>

      <!-- ── Desktop sidebar ── -->
      <aside
        class="hidden w-[300px] shrink-0 flex-col gap-6 border-l border-skin-line bg-skin-chrome px-7 py-7 lg:flex"
      >
        <NextUpCard bare :label="session.nextLabel" :hint="session.nextHint" />

        <div class="flex items-center gap-4 rounded-2xl bg-skin-bg px-4 py-4">
          <ProgressRing :percent="stats.percent" :size="62" :stroke-width="7" />
          <div>
            <p class="tabnum text-[22px] font-extrabold leading-none text-skin-ink">
              {{ stats.progress.toLocaleString() }}
            </p>
            <p class="mt-1 text-[12px] text-skin-muted">
              of {{ stats.target.toLocaleString() }}
              {{ settings.state.goalMetric === 'jumps' ? 'jumps' : 'min' }} today
            </p>
            <p class="text-[12px] text-skin-muted">{{ stats.streak }} day streak</p>
          </div>
        </div>

        <div>
          <p class="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-skin-muted">
            Keyboard
          </p>
          <dl class="space-y-2">
            <div class="flex items-center justify-between">
              <dt class="text-[13px] text-skin-ink">Start or pause</dt>
              <dd>
                <kbd
                  class="rounded-md border border-skin-line bg-skin-bg px-2 py-0.5 text-[12px] font-medium text-skin-muted"
                >
                  Space
                </kbd>
              </dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-[13px] text-skin-ink">Skip phase</dt>
              <dd>
                <kbd
                  class="rounded-md border border-skin-line bg-skin-bg px-2 py-0.5 text-[12px] font-medium text-skin-muted"
                >
                  S
                </kbd>
              </dd>
            </div>
            <div class="flex items-center justify-between">
              <dt class="text-[13px] text-skin-ink">End break</dt>
              <dd>
                <kbd
                  class="rounded-md border border-skin-line bg-skin-bg px-2 py-0.5 text-[12px] font-medium text-skin-muted"
                >
                  Esc
                </kbd>
              </dd>
            </div>
          </dl>
        </div>

        <div
          v-if="settings.activePreset"
          class="mt-auto rounded-2xl bg-skin-bg px-4 py-3"
        >
          <p class="text-[13px] font-bold text-skin-ink">{{ settings.activePreset.name }}</p>
          <p class="mt-1 text-[12px] leading-snug text-skin-muted">
            {{ settings.activePreset.blurb }}
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>
