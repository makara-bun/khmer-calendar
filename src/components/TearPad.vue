<template>
  <div class="pad" :style="{ '--thick': thickness + 'cqw' }">
    <div class="pad-inner">
    <div class="hanger" aria-hidden="true">
      <svg viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d="M38 30 L50 3 L62 30" class="cord" />
      </svg>
      <span class="nail" />
    </div>

    <div class="sheets">
      <div class="sheet sheet-under" :style="{ boxShadow: stackShadow }">
        <DayPage :key="'u' + (day + 1)" :day="day + 1" />
      </div>

      <div
        ref="top"
        class="sheet sheet-top"
        :class="{ 'is-dragging': drag !== null, 'is-springing': springing }"
        :style="topStyle"
        @pointerdown="onDown"
        @pointermove="onMove"
        @pointerup="onUp"
        @pointercancel="onCancel"
      >
        <DayPage :key="'t' + day" :day="day" interactive />
        <button class="curl" type="button" aria-label="ហែកទំព័រនេះ (Tear off this day)" @click="tear()">
          <span class="curl-fold" />
        </button>
      </div>

      <FallingSheet
        v-for="f in falling"
        :key="f.key"
        :day="f.day"
        :start="f.start"
        :reduced="reducedMotion"
        @done="removeFalling(f.key)"
      />

      <div class="stub" :style="{ clipPath: stubClip }" aria-hidden="true" />
    </div>

    <div class="board" aria-hidden="true">
      <span class="board-title">ប្រតិទិនខ្មែរ</span>
      <span class="board-year">{{ kmNum(year) }}</span>
      <span class="staple staple-l" />
      <span class="staple staple-r" />
    </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import DayPage from './DayPage.vue'
import FallingSheet, { tornEdge, type TearStart } from './FallingSheet.vue'
import { dayNumber, fromDayNumber } from '../lib/lunar'
import { kmNum } from '../lib/khmer'
import { playTear } from '../lib/sound'

interface Drag {
  id: number
  x0: number
  y0: number
  side: number
  height: number
  angle: number
  tx: number
  ty: number
  lastX: number
  lastY: number
  lastT: number
  vx: number
  vy: number
  moved: boolean
}

let fallingKey = 0

export default defineComponent({
  name: 'TearPad',
  components: { DayPage, FallingSheet },
  props: {
    day: { type: Number, required: true },
    sound: { type: Boolean, default: true },
  },
  emits: ['update:day'],
  data: () => ({
    drag: null as Drag | null,
    springing: false,
    falling: [] as { key: number; day: number; start: TearStart }[],
    pendingStart: null as TearStart | null,
    reducedMotion: false,
  }),
  computed: {
    year(): number {
      return fromDayNumber(this.day).y
    },
    /** paper left in the pad, in cqw: thick in January, thin in December */
    thickness(): number {
      const left = dayNumber(this.year, 12, 31) - this.day
      return 0.4 + (left / 365) * 3.2
    },
    stackShadow(): string {
      const layers: string[] = []
      const px = Math.round(this.thickness * 3)
      for (let i = 1; i <= px; i++) {
        layers.push(`0 ${i}px 0 ${i % 2 ? 'var(--paper-edge)' : 'var(--paper)'}`)
      }
      layers.push(`0 ${px + 4}px 10px rgb(0 0 0 / .22)`, `0 ${px + 18}px 34px rgb(0 0 0 / .18)`)
      return layers.join(', ')
    },
    topStyle(): Record<string, string> {
      const d = this.drag
      if (!d) return {}
      return {
        transformOrigin: d.side > 0 ? '0% 2%' : '100% 2%',
        transform: `translate(${d.tx}px, ${d.ty}px) rotate(${d.angle}deg)`,
      }
    },
    stubClip(): string {
      // the bottom edge of the stub is the edge the last sheet tore along
      const edge = tornEdge(this.day - 1, 2.3).split(', ').reverse().join(', ')
      return `polygon(0% 0%, 100% 0%, ${edge})`
    },
  },
  watch: {
    day(nv: number, ov: number) {
      if (nv > ov) {
        const start = this.pendingStart ?? { angle: 0, tx: 0, ty: 0, side: 1, vx: 0.2, vy: 0.3 }
        this.pendingStart = null
        this.falling.push({ key: ++fallingKey, day: ov, start })
        if (this.sound) playTear()
        navigator.vibrate?.(12)
      } else if (nv < ov) {
        this.restick()
      }
    },
  },
  mounted() {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.reducedMotion = mq.matches
    mq.addEventListener('change', (e) => (this.reducedMotion = e.matches))
  },
  methods: {
    kmNum,
    tear(start?: TearStart) {
      this.pendingStart = start ?? null
      this.$emit('update:day', this.day + 1)
    },
    restick() {
      const el = this.$refs.top as HTMLElement | undefined
      if (!el || this.reducedMotion) return
      const h = el.offsetHeight
      el.animate(
        [
          { transform: `translateY(${-h * 0.06}px) rotate(-1.5deg)`, opacity: 0, transformOrigin: '50% 0%' },
          { transform: 'translateY(0) rotate(0)', opacity: 1, transformOrigin: '50% 0%' },
        ],
        { duration: 420, easing: 'cubic-bezier(.2,1.3,.4,1)' },
      )
    },
    removeFalling(key: number) {
      this.falling = this.falling.filter((f) => f.key !== key)
    },
    onDown(e: PointerEvent) {
      if (e.button !== 0) return
      if ((e.target as HTMLElement).closest('textarea, button, input, a')) return
      const el = this.$refs.top as HTMLElement
      const rect = el.getBoundingClientRect()
      this.springing = false
      this.drag = {
        id: e.pointerId,
        x0: e.clientX,
        y0: e.clientY,
        side: e.clientX - rect.left > rect.width / 2 ? 1 : -1,
        height: rect.height,
        angle: 0, tx: 0, ty: 0,
        lastX: e.clientX, lastY: e.clientY, lastT: e.timeStamp,
        vx: 0, vy: 0,
        moved: false,
      }
    },
    onMove(e: PointerEvent) {
      const d = this.drag
      if (!d || e.pointerId !== d.id) return
      const dx = e.clientX - d.x0
      const dy = e.clientY - d.y0
      if (!d.moved && Math.hypot(dx, dy) > 6) {
        d.moved = true
        ;(this.$refs.top as HTMLElement).setPointerCapture(e.pointerId)
      }
      if (!d.moved) return
      const dt = Math.max(1, e.timeStamp - d.lastT)
      d.vx = d.vx * 0.6 + ((e.clientX - d.lastX) / dt) * 0.4
      d.vy = d.vy * 0.6 + ((e.clientY - d.lastY) / dt) * 0.4
      d.lastX = e.clientX
      d.lastY = e.clientY
      d.lastT = e.timeStamp
      // how hard the sheet is being pulled away from the binding, 0..1
      const pull = Math.max(0, dy + d.side * dx * 0.7) / (d.height * 0.3)
      // paper resists, then gives way
      const p = Math.min(pull, 1)
      d.angle = d.side * (p * 7 + p * p * 5)
      d.ty = p * d.height * 0.012
      d.tx = d.side * p * 2
      if (pull >= 1) this.release(true)
    },
    onUp(e: PointerEvent) {
      const d = this.drag
      if (!d || e.pointerId !== d.id) return
      const p = Math.abs(d.angle) / 12
      const flick = d.vy + d.side * d.vx * 0.7
      this.release(p > 0.55 || (p > 0.12 && flick > 0.8))
    },
    onCancel() {
      this.release(false)
    },
    release(tearIt: boolean) {
      const d = this.drag
      if (!d) return
      this.drag = null
      if (tearIt) {
        this.tear({ angle: d.angle, tx: d.tx, ty: d.ty, side: d.side, vx: d.vx, vy: d.vy })
      } else if (d.moved) {
        this.springing = true
        window.setTimeout(() => (this.springing = false), 400)
      }
    },
  },
})
</script>

<style scoped>
.pad {
  container-type: inline-size;
  width: 100%;
}
.pad-inner {
  position: relative;
  /* hanger + board overlap + page + paper stack */
  padding-top: 18cqw;
  padding-bottom: calc(var(--thick) + 1cqw);
  user-select: none;
  -webkit-user-select: none;
}

.hanger {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 10cqw;
}
.hanger svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.cord {
  fill: none;
  stroke: var(--red);
  stroke-width: 1.4;
  stroke-linecap: round;
  vector-effect: non-scaling-stroke;
  stroke-width: 0.7cqw;
  filter: drop-shadow(0.4cqw 0.6cqw 0.4cqw rgb(0 0 0 / 0.25));
}
.nail {
  position: absolute;
  left: 50%;
  top: 0;
  width: 2.2cqw;
  height: 2.2cqw;
  margin-left: -1.1cqw;
  margin-top: -0.6cqw;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #f3efe6, #8d877c 60%, #514b44);
  box-shadow: 0.4cqw 0.6cqw 0.6cqw rgb(0 0 0 / 0.35);
}

.board {
  position: absolute;
  top: 8cqw;
  left: -1.5cqw;
  right: -1.5cqw;
  height: 11.5cqw;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2.4cqw;
  border-radius: 2.2cqw 2.2cqw 0.8cqw 0.8cqw;
  background:
    linear-gradient(180deg, rgb(255 255 255 / 0.14), transparent 40%),
    linear-gradient(0deg, var(--board-dark), var(--board) 30%);
  box-shadow:
    0 0.6cqw 1.2cqw rgb(0 0 0 / 0.28),
    inset 0 -0.4cqw 0 rgb(0 0 0 / 0.18);
  color: var(--paper);
}
.board-title {
  font-family: var(--km-display);
  font-size: 3.6cqw;
  line-height: 1;
  padding-top: 1cqw;
}
.board-year {
  font-family: var(--km-display);
  font-size: 3.2cqw;
  line-height: 1;
  padding-top: 1cqw;
  opacity: 0.8;
}
.staple {
  position: absolute;
  bottom: 1.6cqw;
  width: 7cqw;
  height: 1.2cqw;
  border-radius: 0.4cqw;
  background: linear-gradient(180deg, #eeeae2, #9c968b);
  box-shadow: 0 0.2cqw 0.3cqw rgb(0 0 0 / 0.35);
}
.staple-l {
  left: 12cqw;
}
.staple-r {
  right: 12cqw;
}

.sheets {
  position: relative;
  aspect-ratio: 1 / 1.5;
}
.sheet {
  position: absolute;
  inset: 0;
  container-type: inline-size;
}
.sheet-under {
  z-index: 1;
  background: var(--paper);
}
.sheet-top {
  z-index: 2;
  touch-action: none;
  cursor: grab;
  box-shadow: 0 0.2cqw 0.4cqw rgb(0 0 0 / 0.06);
}
.sheet-top.is-dragging {
  cursor: grabbing;
}
.sheet-top.is-springing {
  transition: transform 0.38s cubic-bezier(0.3, 1.6, 0.5, 1);
}
.sheet-top :deep(textarea) {
  touch-action: auto;
  cursor: text;
}

.stub {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4cqw;
  z-index: 4;
  background: var(--paper);
  filter: drop-shadow(0 0.2cqw 0.2cqw rgb(0 0 0 / 0.12));
}

/* corner you can click to tear */
.curl {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 11cqw;
  height: 11cqw;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}
.curl-fold {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 5cqw;
  height: 5cqw;
  background: linear-gradient(135deg, #e7e4dc 45%, #c9c4b8 50%, var(--wall) 51%);
  box-shadow: -0.3cqw -0.3cqw 0.6cqw rgb(0 0 0 / 0.12);
  border-top-left-radius: 0.8cqw;
  transition: width 0.25s ease, height 0.25s ease;
}
.curl:hover .curl-fold,
.curl:focus-visible .curl-fold {
  width: 8cqw;
  height: 8cqw;
}
@media (prefers-reduced-motion: reduce) {
  .curl-fold {
    transition: none;
  }
}
</style>
