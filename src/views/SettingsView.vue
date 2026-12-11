<script setup>
import { useRouter } from 'vue-router'
import { useSettingsStore } from '../stores/settings'
import { useSessionStore } from '../stores/session'
import { presets, breakPatterns, goalMetrics } from '../data/presets'
import SettingsGroup from '../components/SettingsGroup.vue'
import SettingRow from '../components/SettingRow.vue'
import ToggleSwitch from '../components/ToggleSwitch.vue'
import SegmentedControl from '../components/SegmentedControl.vue'
import ValuePicker from '../components/ValuePicker.vue'
import NumberField from '../components/NumberField.vue'

const router = useRouter()
const settings = useSettingsStore()
const session = useSessionStore()

const minutes = (value) => `${value} min`
const plain = (value) => String(value)

// Changing any timing value invalidates the queue the session is running.
function retime(key, value) {
  settings.set(key, value)
  session.rebuild()
}

// Set and rest lengths are stored in seconds (presets and the session
// count in seconds) but edited in minutes. Decimals cover short sets:
// 0.5 min is 30 s.
const toMinutes = (seconds) => Math.round((seconds / 60) * 100) / 100

function retimeMinutes(key, minutesValue) {
  const seconds = Math.round(minutesValue * 60)
  if (seconds !== settings.state[key]) retime(key, seconds)
}

function choosePreset(id) {
  settings.applyPreset(id)
  session.rebuild()
}

const patternLabel = (value) =>
  breakPatterns.find((item) => item.value === value)?.label ?? value
</script>

<template>
  <div data-phase="focus" class="safe-area min-h-full bg-skin-bg text-skin-ink">
    <div class="mx-auto w-full max-w-md px-5 pb-10 pt-5">
      <header class="flex items-baseline justify-between">
        <h1 class="text-[20px] font-extrabold tracking-[-0.01em]">Settings</h1>
        <button
          type="button"
          class="rounded-md px-1 text-[15px] font-bold text-skin-accent transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
          @click="router.push({ name: 'timer' })"
        >
          Done
        </button>
      </header>

      <!-- Presets -->
      <section class="mt-4">
        <h2 class="mb-2 px-1 text-[12px] font-medium text-skin-muted">Presets</h2>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="preset in presets"
            :key="preset.id"
            type="button"
            class="rounded-full px-3 py-2 text-[12px] font-bold leading-tight transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skin-accent"
            :class="
              settings.activePreset?.id === preset.id
                ? 'bg-skin-accent text-skin-on-accent'
                : 'bg-skin-surface text-skin-ink hover:bg-skin-surface/70'
            "
            @click="choosePreset(preset.id)"
          >
            {{ preset.name }}
          </button>
        </div>
      </section>

      <div class="mt-5 space-y-5">
        <SettingsGroup label="Work">
          <SettingRow label="Work duration">
            <ValuePicker
              :model-value="settings.state.workMin"
              :options="[15, 20, 25, 30, 45, 50]"
              :format="minutes"
              @update:model-value="retime('workMin', $event)"
            />
          </SettingRow>
        </SettingsGroup>

        <SettingsGroup label="Jumping">
          <SettingRow label="Jump set length">
            <NumberField
              label="Jump set length in minutes"
              suffix="min"
              :decimals="2"
              :min="0.1"
              :max="10"
              :model-value="toMinutes(settings.state.jumpSetSec)"
              @update:model-value="retimeMinutes('jumpSetSec', $event)"
            />
          </SettingRow>

          <SettingRow label="Rest between sets">
            <NumberField
              label="Rest between sets in minutes"
              suffix="min"
              :decimals="2"
              :min="0.1"
              :max="10"
              :model-value="toMinutes(settings.state.restSec)"
              @update:model-value="retimeMinutes('restSec', $event)"
            />
          </SettingRow>

          <SettingRow label="Jump sets per break">
            <ValuePicker
              :model-value="settings.state.jumpSetsPerBreak"
              :options="[1, 2, 3, 4, 5]"
              :format="plain"
              @update:model-value="retime('jumpSetsPerBreak', $event)"
            />
          </SettingRow>

          <SettingRow label="Low-impact swap">
            <ToggleSwitch
              :model-value="settings.state.lowImpact"
              label="Low-impact swap"
              @update:model-value="settings.set('lowImpact', $event)"
            />
          </SettingRow>
        </SettingsGroup>

        <SettingsGroup label="Breaks">
          <SettingRow label="Cycles before long break">
            <ValuePicker
              :model-value="settings.state.cyclesBeforeLongBreak"
              :options="[2, 3, 4, 5, 6]"
              :format="plain"
              @update:model-value="retime('cyclesBeforeLongBreak', $event)"
            />
          </SettingRow>

          <SettingRow label="Long break">
            <ValuePicker
              :model-value="settings.state.longBreakMin"
              :options="[5, 8, 10, 15, 20]"
              :format="minutes"
              @update:model-value="retime('longBreakMin', $event)"
            />
          </SettingRow>

          <SettingRow label="Break pattern">
            <ValuePicker
              accent
              :model-value="settings.state.breakPattern"
              :options="breakPatterns.map((item) => item.value)"
              :format="patternLabel"
              @update:model-value="retime('breakPattern', $event)"
            />
          </SettingRow>
        </SettingsGroup>

        <SettingsGroup label="Goals">
          <SettingRow stacked label="Daily goal measured by">
            <SegmentedControl
              :model-value="settings.state.goalMetric"
              :options="goalMetrics"
              @update:model-value="settings.set('goalMetric', $event)"
            />
          </SettingRow>

          <SettingRow label="Target">
            <ValuePicker
              v-if="settings.state.goalMetric === 'jumps'"
              :model-value="settings.state.targetJumps"
              :options="[500, 750, 1000, 1500, 2000]"
              :format="(value) => `${value.toLocaleString()} jumps`"
              @update:model-value="settings.set('targetJumps', $event)"
            />
            <ValuePicker
              v-else
              :model-value="settings.state.targetMinutes"
              :options="[10, 15, 20, 30, 45]"
              :format="minutes"
              @update:model-value="settings.set('targetMinutes', $event)"
            />
          </SettingRow>
        </SettingsGroup>

        <SettingsGroup label="Alerts">
          <SettingRow label="Sound">
            <ToggleSwitch
              :model-value="settings.state.sound"
              label="Sound"
              @update:model-value="settings.set('sound', $event)"
            />
          </SettingRow>

          <SettingRow label="Vibration">
            <ToggleSwitch
              :model-value="settings.state.vibration"
              label="Vibration"
              @update:model-value="settings.set('vibration', $event)"
            />
          </SettingRow>

          <SettingRow
            label="Auto-advance"
            :hint="
              settings.state.autoAdvance
                ? 'On: phases roll straight into each other'
                : 'Off: waits for you before each phase'
            "
          >
            <ToggleSwitch
              :model-value="settings.state.autoAdvance"
              label="Auto-advance"
              @update:model-value="settings.set('autoAdvance', $event)"
            />
          </SettingRow>
        </SettingsGroup>

        <SettingsGroup label="Appearance">
          <SettingRow stacked label="Theme">
            <SegmentedControl
              :model-value="settings.state.theme"
              :options="[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'system', label: 'System' },
              ]"
              @update:model-value="settings.set('theme', $event)"
            />
          </SettingRow>
        </SettingsGroup>
      </div>
    </div>
  </div>
</template>
