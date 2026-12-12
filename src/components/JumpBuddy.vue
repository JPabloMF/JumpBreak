<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

/**
 * A small figure that acts out the current phase. It is posed in code
 * rather than with CSS keyframes because the rope has to swap between
 * behind and in front of the body mid-turn, and the hop has to line up
 * with the rope passing under the feet — both fall out of one angle.
 *
 * Drawn in `currentColor`, so it takes the phase skin's ink.
 */
const props = defineProps({
  // focus — reading a book (head and shoulders) · jump — rope skipping · step — low-impact side step
  // rest — breathing, with a sip of water · walk — walking in place
  mode: { type: String, default: 'jump' },
  // Frozen mid-pose while the session is paused.
  playing: { type: Boolean, default: true },
})

const GROUND = 140
const ROPE_TURN = 0.55 // seconds per turn, ~110 jumps a minute
const STEP_CYCLE = 0.9
const BREATH = 3.2
const SIP_EVERY = 7
const WALK_CYCLE = 1.1
const READ_LINE = 2.2
const PAGE_EVERY = 8

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const t = ref(0) // seconds of motion actually played
let frame = 0
let last = 0

function loop(now) {
  if (last) t.value += Math.min(0.1, (now - last) / 1000)
  last = now
  frame = requestAnimationFrame(loop)
}

function run() {
  stop()
  if (!props.playing || reduced.matches) return
  frame = requestAnimationFrame(loop)
}

function stop() {
  cancelAnimationFrame(frame)
  frame = 0
  last = 0
}

watch(() => props.playing, run)
onMounted(run)
onBeforeUnmount(stop)

const smooth = (x) => x * x * (3 - 2 * x)
const clamp01 = (x) => Math.min(1, Math.max(0, x))

/** Every joint for the current instant. All coordinates are in the 120×150 viewBox. */
const pose = computed(() => {
  const time = t.value

  // Defaults: standing tall, arms relaxed.
  let lift = 0 // whole body off the ground
  let dip = 0 // knees soaking up a landing
  let sway = 0
  let breath = 0
  let headTilt = 0
  let footL = 0
  let footR = 0
  let handL = [42, 104]
  let handR = [78, 104]
  let elbowL = [46, 90]
  let elbowR = [74, 90]
  let rope = null
  let bottle = null

  if (props.mode === 'jump') {
    // θ = 0 rope overhead, π rope under the feet — which is the top of the hop.
    const theta = reduced.matches ? Math.PI * 0.6 : ((time / ROPE_TURN) % 1) * Math.PI * 2
    lift = 13 * ((1 - Math.cos(theta)) / 2) ** 1.4
    dip = 4 * Math.max(0, Math.cos(theta)) ** 6
    const wrist = Math.sin(theta) * 2.5
    handL = [38 - wrist * 0.4, 100 + wrist]
    handR = [82 + wrist * 0.4, 100 + wrist]
    elbowL = [47, 88]
    elbowR = [73, 88]

    // Project the turning rope onto the screen plane: more slack above
    // the head than below the feet, so it clears both.
    const c = Math.cos(theta)
    const reach = c > 0 ? -64 * c : -46 * c
    rope = { reach, front: Math.sin(theta) > 0 }
  } else if (props.mode === 'step') {
    const phi = ((time / STEP_CYCLE) % 1) * Math.PI * 2
    sway = 6 * Math.sin(phi)
    footL = Math.max(0, Math.sin(phi)) * 9
    footR = Math.max(0, -Math.sin(phi)) * 9
    dip = 2 * Math.abs(Math.cos(phi))
    // Wrists still circle, turning an imaginary rope.
    const spin = phi * 2
    handL = [38 + Math.cos(spin) * 2, 100 + Math.sin(spin) * 3]
    handR = [82 - Math.cos(spin) * 2, 100 + Math.sin(spin) * 3]
    elbowL = [47, 88]
    elbowR = [73, 88]
  } else if (props.mode === 'rest') {
    breath = Math.sin((time / BREATH) * Math.PI * 2) * 1.4
    // Hand on the hip on the left; the bottle hangs on the right until
    // a sip lifts it to the mouth.
    handL = [52, 103]
    elbowL = [40, 90]
    const s = reduced.matches ? 0 : (time % SIP_EVERY) / SIP_EVERY
    // Raise, hold, lower — within the last 30% of each cycle.
    const raise = smooth(clamp01((s - 0.7) / 0.08)) * (1 - smooth(clamp01((s - 0.92) / 0.08)))
    // The hand rises beside the head and the bottle tips into the mouth
    // from the side, so it never covers the (faceless) head.
    handR = [80 - 5 * raise, 112 - 50 * raise]
    elbowR = [76 + 9 * raise, 92 - 14 * raise]
    headTilt = -5 * raise
    bottle = { angle: -112 * raise }
  } else if (props.mode === 'walk') {
    const phi = ((time / WALK_CYCLE) % 1) * Math.PI * 2
    footL = Math.max(0, Math.sin(phi)) * 10
    footR = Math.max(0, -Math.sin(phi)) * 10
    lift = Math.abs(Math.sin(phi)) * 1.5
    // Arms swing opposite the legs.
    handL = [43, 104 - Math.max(0, -Math.sin(phi)) * 10]
    handR = [77, 104 - Math.max(0, Math.sin(phi)) * 10]
    elbowL = [45, 90 - Math.max(0, -Math.sin(phi)) * 3]
    elbowR = [75, 90 - Math.max(0, Math.sin(phi)) * 3]
  }

  const y = (v) => v - lift + dip * 0.6 - breath * 0.3
  const hipY = 104 - lift + dip
  const footY = GROUND - lift

  const hipL = [56 + sway, hipY]
  const hipR = [64 + sway, hipY]
  const fL = [54 + sway * 0.6, footY - footL]
  const fR = [66 + sway * 0.6, footY - footR]
  // Knees bow outward, more when landing or with a lifted foot.
  const kL = [(hipL[0] + fL[0]) / 2 - 3 - dip - footL * 0.4, (hipY + fL[1]) / 2]
  const kR = [(hipR[0] + fR[0]) / 2 + 3 + dip + footR * 0.4, (hipY + fR[1]) / 2]

  const neck = [60 + sway, y(74) - breath]
  const shoulderL = [54 + sway, y(78) - breath]
  const shoulderR = [66 + sway, y(78) - breath]
  const move = (p, dy = 0) => [p[0] + sway, y(p[1]) + dy]

  return {
    head: [60 + sway, y(59) - breath],
    headTilt,
    neck,
    hip: [60 + sway, hipY],
    hipL,
    hipR,
    kL,
    kR,
    fL,
    fR,
    shoulderL,
    shoulderR,
    elbowL: move(elbowL),
    elbowR: move(elbowR),
    handL: move(handL),
    handR: move(handR),
    rope,
    bottle,
    airborne: lift,
  }
})

const pt = (p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`
const limb = (...pts) => `M${pts.map(pt).join(' L')}`

const ropePath = computed(() => {
  const { rope, handL, handR } = pose.value
  if (!rope) return ''
  const y0 = (handL[1] + handR[1]) / 2
  // A cubic with level controls peaks at 0.75 of the control offset.
  const cy = y0 + rope.reach / 0.75
  const spread = 8
  return `M${pt(handL)} C${(handL[0] - spread).toFixed(2)} ${cy.toFixed(2)} ${(handR[0] + spread).toFixed(2)} ${cy.toFixed(2)} ${pt(handR)}`
})

/**
 * The focus figure is a head-and-shoulders reader, so it has its own few
 * points rather than the full skeleton. The head tracks along each line
 * and snaps back for the next, and a page turns every few seconds.
 */
const reader = computed(() => {
  const time = t.value
  const breath = (1 - Math.cos((time / BREATH) * Math.PI * 2)) / 2
  const line = (time % READ_LINE) / READ_LINE
  // Slow sweep right across 85% of the line, quick return to the left.
  const scan = line < 0.85 ? smooth(line / 0.85) : 1 - smooth((line - 0.85) / 0.15)
  const page = (time % PAGE_EVERY) / PAGE_EVERY
  // The turn fills the last ~12% of the cycle: scaleX 1 → -1 swings the
  // right page over the spine onto the left.
  const turn = page > 0.88 ? Math.cos(Math.PI * smooth((page - 0.88) / 0.12)) : null
  return { lift: -breath * 1.2, headX: -1.8 + scan * 3.6, turn }
})

const shadowScale = computed(() => 1 - pose.value.airborne / 30)
</script>

<template>
  <svg
    :viewBox="mode === 'focus' ? '0 30 120 90' : '0 0 120 150'"
    class="overflow-visible text-skin-ink"
    fill="none"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <!-- Focus: reading, cropped to head and shoulders -->
    <g v-if="mode === 'focus'" :transform="`translate(0 ${reader.lift})`">
      <path d="M18 121.5 C18 94 34 82 60 82 C86 82 102 94 102 121.5 Z" fill="currentColor" stroke="none" />
      <rect x="52.5" y="64" width="15" height="22" rx="4" fill="currentColor" stroke="none" />
      <circle :cx="60 + reader.headX" cy="55" r="17" fill="currentColor" stroke="none" />

      <g stroke-width="2.5" style="fill: var(--color-skin-bg)">
        <path d="M60 94 Q46 89 30 91 L30 114 Q46 112 60 117 Z" />
        <path d="M60 94 Q74 89 90 91 L90 114 Q74 112 60 117 Z" />
      </g>
      <g stroke-width="1.5" opacity="0.4">
        <path d="M36 97 H54 M36 102 H54 M36 107 H50" />
        <path d="M66 97 H84 M66 102 H84 M66 107 H80" />
      </g>
      <path
        v-if="reader.turn !== null"
        d="M60 94 Q74 86 90 88 L90 112 Q74 110 60 117 Z"
        :transform="`translate(60 0) scale(${reader.turn.toFixed(3)} 1) translate(-60 0)`"
        stroke-width="2.5"
        style="fill: var(--color-skin-bg)"
      />

      <!-- Hands at the book's outer edges -->
      <circle cx="30" cy="110" r="5" fill="currentColor" stroke="none" />
      <circle cx="90" cy="110" r="5" fill="currentColor" stroke="none" />
    </g>

    <template v-else>
    <!-- Ground shadow shrinks while airborne -->
    <ellipse
      cx="60"
      :cy="GROUND + 3"
      rx="20"
      ry="3"
      fill="currentColor"
      stroke="none"
      opacity="0.14"
      :transform="`translate(60 ${GROUND + 3}) scale(${shadowScale}) translate(-60 ${-(GROUND + 3)})`"
    />

    <!-- Rope behind the body on the way up -->
    <path v-if="pose.rope && !pose.rope.front" :d="ropePath" stroke-width="2" opacity="0.7" />

    <!-- Legs -->
    <path :d="limb(pose.hipL, pose.kL, pose.fL)" stroke-width="5.5" />
    <path :d="limb(pose.hipR, pose.kR, pose.fR)" stroke-width="5.5" />

    <!-- Torso -->
    <path :d="limb(pose.neck, pose.hip)" stroke-width="9" />

    <!-- Arms -->
    <path :d="limb(pose.shoulderL, pose.elbowL, pose.handL)" stroke-width="5" />
    <path :d="limb(pose.shoulderR, pose.elbowR, pose.handR)" stroke-width="5" />

    <!-- Water bottle, pivoting in the right hand -->
    <g
      v-if="pose.bottle"
      :transform="`translate(${pt(pose.handR)}) rotate(${pose.bottle.angle})`"
      stroke="none"
      fill="currentColor"
    >
      <rect x="-3.5" y="-14" width="7" height="15" rx="2.5" opacity="0.55" />
      <rect x="-2" y="-17" width="4" height="3.5" rx="1" />
    </g>

    <!-- Head -->
    <circle
      :cx="pose.head[0]"
      :cy="pose.head[1]"
      r="10"
      fill="currentColor"
      stroke="none"
      :transform="`rotate(${pose.headTilt} ${pt(pose.neck)})`"
    />

    <!-- Handles -->
    <g v-if="pose.rope" fill="currentColor" stroke="none">
      <rect :x="pose.handL[0] - 2" :y="pose.handL[1] - 6" width="4" height="9" rx="2" />
      <rect :x="pose.handR[0] - 2" :y="pose.handR[1] - 6" width="4" height="9" rx="2" />
    </g>

    <!-- Rope in front on the way down -->
    <path v-if="pose.rope && pose.rope.front" :d="ropePath" stroke-width="2" />
    </template>
  </svg>
</template>
