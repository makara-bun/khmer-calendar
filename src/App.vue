<template>
  <main class="room">
    <div class="calendar">
      <TearPad v-model:day="day" :sound="sound" />
    </div>

    <nav class="tools" aria-label="Calendar controls">
      <button class="tool" type="button" title="Previous day (←)" @click="go(day - 1)">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        <span>ថ្ងៃមុន</span>
      </button>
      <button class="tool" type="button" :disabled="day === today" title="Back to today (T)" @click="go(today)">
        <span>ថ្ងៃនេះ</span>
      </button>
      <label class="tool tool-date" title="Go to a date">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>
        <span class="sr-only">Go to a date</span>
        <input type="date" :value="iso" min="1900-01-01" max="2199-12-31" @change="onPick" />
      </label>
      <button class="tool" type="button" title="Holidays this year" @click="listOpen = true">
        <span>ថ្ងៃបុណ្យ</span>
      </button>
      <button
        class="tool"
        type="button"
        :aria-pressed="sound"
        :title="sound ? 'Turn tearing sound off' : 'Turn tearing sound on'"
        @click="toggleSound"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9h4l5-4v14l-5-4H4z" />
          <path v-if="sound" d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" />
          <path v-else d="M16 9l5 6M21 9l-5 6" />
        </svg>
        <span class="sr-only">Sound</span>
      </button>
      <button class="tool tool-main" type="button" title="Tear off this day (→)" @click="go(day + 1)">
        <span>ហែក</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </nav>

    <p class="hint">ទាញទំព័រចុះក្រោម ដើម្បីហែក · Pull the page down to tear it off</p>

    <HolidayList v-if="listOpen" :year="year" :current="day" @pick="pickHoliday" @close="listOpen = false" />
  </main>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import TearPad from './components/TearPad.vue'
import HolidayList from './components/HolidayList.vue'
import { fromDayNumber } from './lib/lunar'
import { isoOf, parseIso, todayNumber } from './lib/khmer'

const MIN = parseIso('1900-01-01')!
const MAX = parseIso('2199-12-30')!

export default defineComponent({
  name: 'App',
  components: { TearPad, HolidayList },
  data() {
    const today = todayNumber()
    const fromHash = parseIso(location.hash.slice(1))
    let sound = true
    try {
      sound = localStorage.getItem('sound') !== 'off'
    } catch {
      /* default on */
    }
    return {
      today,
      day: fromHash ?? today,
      sound,
      listOpen: false,
    }
  },
  computed: {
    iso(): string {
      return isoOf(this.day)
    },
    year(): number {
      return fromDayNumber(this.day).y
    },
  },
  watch: {
    day(n: number) {
      history.replaceState(null, '', n === this.today ? location.pathname : `#${isoOf(n)}`)
      document.title = `${isoOf(n)} · ប្រតិទិនហែក`
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onKey)
    window.addEventListener('hashchange', this.onHash)
    document.addEventListener('visibilitychange', this.onVisible)
  },
  unmounted() {
    window.removeEventListener('keydown', this.onKey)
    window.removeEventListener('hashchange', this.onHash)
    document.removeEventListener('visibilitychange', this.onVisible)
  },
  methods: {
    go(n: number) {
      this.day = Math.min(MAX, Math.max(MIN, n))
    },
    onPick(e: Event) {
      const n = parseIso((e.target as HTMLInputElement).value)
      if (n !== null) this.go(n)
    },
    pickHoliday(n: number) {
      this.listOpen = false
      this.go(n)
    },
    toggleSound() {
      this.sound = !this.sound
      try {
        localStorage.setItem('sound', this.sound ? 'on' : 'off')
      } catch {
        /* ignore */
      }
    },
    onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement
      if (t.closest('textarea, input, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (this.listOpen) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || (e.key === ' ' && t === document.body)) {
        e.preventDefault()
        this.go(this.day + 1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault()
        this.go(this.day - 1)
      } else if (e.key === 't' || e.key === 'T') {
        this.go(this.today)
      }
    },
    onHash() {
      const n = parseIso(location.hash.slice(1))
      if (n !== null && n !== this.day) this.go(n)
    },
    onVisible() {
      // keep "today" right when the app stays open past midnight
      if (document.visibilityState === 'visible') this.today = todayNumber()
    },
  },
})
</script>

<style scoped>
.room {
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: max(2vh, env(safe-area-inset-top)) 3vw max(2vh, env(safe-area-inset-bottom));
  gap: 2.2vh;
  /* falling pages must not make the window scroll */
  overflow: clip;
}

/* the pad keeps its print proportions; fit it to the screen */
.calendar {
  width: min(94vw, 540px, calc((100dvh - 150px) * 0.57));
  filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.08));
}

.tools {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.tool {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  min-width: 40px;
  padding: 0 14px;
  border: 0;
  border-radius: 20px;
  background: rgb(255 255 255 / 0.45);
  color: var(--on-wall);
  font-size: 14px;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
}
@media (prefers-color-scheme: dark) {
  .tool {
    background: rgb(255 255 255 / 0.07);
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
  }
}
.tool:hover:not(:disabled) {
  background: rgb(255 255 255 / 0.7);
}
@media (prefers-color-scheme: dark) {
  .tool:hover:not(:disabled) {
    background: rgb(255 255 255 / 0.14);
  }
}
.tool:disabled {
  opacity: 0.45;
  cursor: default;
}
.tool svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.tool-main {
  background: var(--red);
  color: var(--paper);
  box-shadow: none;
}
.tool-main:hover:not(:disabled) {
  background: var(--board-dark);
}
@media (prefers-color-scheme: dark) {
  .tool-main,
  .tool-main:hover:not(:disabled) {
    background: var(--red);
  }
}
.tool-date {
  padding: 0 11px;
}
.tool-date input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
  width: 100%;
}
.tool-date input::-webkit-calendar-picker-indicator {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: pointer;
}
.tool-date:focus-within {
  outline: 2px solid var(--blue);
  outline-offset: 2px;
}

.hint {
  margin: 0;
  font-size: 12px;
  opacity: 0.6;
  text-align: center;
}
@media (max-height: 700px) {
  .hint {
    display: none;
  }
}
</style>
