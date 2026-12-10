<script setup>
import { ref, watchEffect, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useSettingsStore } from './stores/settings'
import { useSessionStore } from './stores/session'

const settings = useSettingsStore()
const session = useSessionStore()
const router = useRouter()
const route = useRoute()

const media = window.matchMedia('(prefers-color-scheme: dark)')
const dark = ref(false)

function apply() {
  dark.value =
    settings.state.theme === 'dark' ||
    (settings.state.theme === 'system' && media.matches)
  document.documentElement.classList.toggle('dark', dark.value)
  document.documentElement.style.colorScheme = dark.value ? 'dark' : 'light'
}

watchEffect(apply)
media.addEventListener('change', apply)
onBeforeUnmount(() => media.removeEventListener('change', apply))

// Deeper screens slide in from the right; going back retraces the path.
const direction = ref('forward')
router.beforeEach((to, from) => {
  direction.value = (to.meta.depth ?? 0) >= (from.meta.depth ?? 0) ? 'forward' : 'back'
})

// Tint the mobile browser chrome to the phase on screen.
const themeColors = {
  focus: '#f3f4f6',
  focusDark: '#0e1217',
  jump: '#ff6a2a',
  rest: '#d8ecdf',
  longBreak: '#d8ecdf',
}
const themeMeta = document.querySelector('meta[name="theme-color"]')
watchEffect(() => {
  const kind = route.name === 'timer' ? session.kind : 'focus'
  const key = kind === 'focus' && dark.value ? 'focusDark' : kind
  themeMeta?.setAttribute('content', themeColors[key])
})
</script>

<template>
  <div class="route-stack grid min-h-full overflow-x-clip">
    <RouterView v-slot="{ Component }">
      <!-- First paint just fades; only real navigation slides. -->
      <!-- type="animation": view roots also carry the 500 ms skin-colour
           transition, and without this Vue waits on transitionend events
           that never fire when the colours don't change. -->
      <Transition
        :name="`push-${direction}`"
        type="animation"
        appear
        appear-from-class=""
        appear-active-class="animate-fade-in"
        appear-to-class=""
      >
        <component :is="Component" />
      </Transition>
    </RouterView>
  </div>
</template>
