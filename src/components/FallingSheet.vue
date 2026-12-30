<template>
  <div ref="sheet" class="falling">
    <div class="torn" :style="{ clipPath: clip }">
      <DayPage :day="day" />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import DayPage from './DayPage.vue'

export interface TearStart {
  /** degrees the sheet was already turned when it gave way */
  angle: number
  tx: number
  ty: number
  /** -1 pulled from the left, 1 from the right */
  side: number
  /** px per ms at release */
  vx: number
  vy: number
}

/** A ragged line along the perforation, shared with the stub left behind. */
export function tornEdge(seed: number, top: number): string {
  let a = seed
  const rand = () => {
    a = (a * 1103515245 + 12345) & 0x7fffffff
    return a / 0x7fffffff
  }
  const pts: string[] = []
  for (let x = 0; x <= 100; x += 1.25) {
    pts.push(`${x}% calc(${top}cqw + ${(rand() * 0.9 - 0.2).toFixed(2)}cqw)`)
  }
  return pts.join(', ')
}

export default defineComponent({
  name: 'FallingSheet',
  components: { DayPage },
  props: {
    day: { type: Number, required: true },
    start: { type: Object as PropType<TearStart>, required: true },
    reduced: { type: Boolean, default: false },
  },
  emits: ['done'],
  computed: {
    clip(): string {
      return `polygon(${tornEdge(this.day, 2.3)}, 100% 100%, 0% 100%)`
    },
  },
  mounted() {
    const el = this.$refs.sheet as HTMLElement
    const h = el.offsetHeight
    const { angle, tx, ty, side, vx, vy } = this.start
    const origin = side > 0 ? '0% 2%' : '100% 2%'
    el.style.transformOrigin = origin
    const from = `translate(${tx}px, ${ty}px) rotate(${angle}deg)`
    if (this.reduced) {
      const anim = el.animate([{ opacity: 1, transform: from }, { opacity: 0, transform: from }], { duration: 220, easing: 'ease-out' })
      anim.onfinish = () => this.$emit('done')
      return
    }
    const spin = side * (40 + Math.random() * 35)
    const drift = side * 60 + vx * 260
    const lift = Math.min(0, -vy * 40)
    const anim = el.animate(
      [
        { transform: `perspective(1400px) ${from} rotateX(0deg)`, opacity: 1, offset: 0 },
        {
          transform: `perspective(1400px) translate(${tx + drift * 0.25}px, ${ty + h * 0.08 + lift}px) rotate(${angle + spin * 0.35}deg) rotateX(14deg)`,
          opacity: 1,
          offset: 0.28,
        },
        {
          transform: `perspective(1400px) translate(${tx + drift}px, ${ty + h * 1.25}px) rotate(${angle + spin}deg) rotateX(48deg)`,
          opacity: 0,
          offset: 1,
        },
      ],
      { duration: 950, easing: 'cubic-bezier(.4,.05,.75,.6)', fill: 'forwards' },
    )
    anim.onfinish = () => this.$emit('done')
  },
})
</script>

<style scoped>
.falling {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
  will-change: transform, opacity;
  filter: drop-shadow(0 1.2cqw 1.4cqw rgb(0 0 0 / 0.22));
}
.torn {
  position: absolute;
  inset: 0;
}
</style>
