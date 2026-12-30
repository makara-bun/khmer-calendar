<template>
  <div class="scrim" @click.self="$emit('close')">
    <section ref="dialog" class="sheet" role="dialog" aria-modal="true" aria-labelledby="hl-title" tabindex="-1" @keydown.esc="$emit('close')">
      <header class="head">
        <button class="nav" type="button" aria-label="Previous year" @click="shown--">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <h2 id="hl-title">
          <span class="km">ថ្ងៃបុណ្យ ឆ្នាំ{{ kmNum(shown) }}</span>
          <span class="en">Holidays in {{ shown }}</span>
        </h2>
        <button class="nav" type="button" aria-label="Next year" @click="shown++">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </header>

      <ol class="list">
        <li v-for="g in groups" :key="g.first">
          <button type="button" class="row" :class="{ 'is-past': g.last < today, 'is-obs': g.kind === 'observance' }" @click="$emit('pick', g.first)">
            <span class="date">
              <span class="date-d">{{ g.label }}</span>
              <span class="date-m">{{ g.month }}</span>
            </span>
            <span class="names">
              <span class="name-km">{{ g.km }}</span>
              <span class="name-en">{{ g.en }}<template v-if="g.kind === 'observance'"> (not a day off)</template></span>
            </span>
            <span class="count">{{ g.days }} {{ g.days > 1 ? 'days' : 'day' }}</span>
          </button>
        </li>
      </ol>

      <p class="note">
        {{ total }} days off. 2026 and 2027 follow the government's holiday sub-decrees; other years are
        worked out from the lunar calendar and can differ from the official list.
      </p>

      <div class="actions">
        <button class="close" type="button" @click="$emit('close')">Close</button>
      </div>
    </section>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { holidaysOfYear } from '../lib/holidays'
import { MONTHS_EN, kmNum, todayNumber } from '../lib/khmer'
import { fromDayNumber } from '../lib/lunar'

interface Group {
  first: number
  last: number
  days: number
  km: string
  en: string
  kind: string
  label: string
  month: string
}

export default defineComponent({
  name: 'HolidayList',
  props: {
    year: { type: Number, required: true },
    current: { type: Number, required: true },
  },
  emits: ['pick', 'close'],
  data() {
    return { shown: this.year, today: todayNumber() }
  },
  computed: {
    groups(): Group[] {
      const out: Group[] = []
      for (const h of holidaysOfYear(this.shown)) {
        const prev = out[out.length - 1]
        if (prev && prev.en === h.en && h.day === prev.last + 1) {
          prev.last = h.day
          prev.days++
          continue
        }
        // two holidays on one day (e.g. Labour Day and Visak Bochea in 2026)
        if (prev && prev.first === h.day) {
          prev.km += ` និង ${h.km}`
          prev.en += ` & ${h.en}`
          continue
        }
        out.push({ first: h.day, last: h.day, days: 1, km: h.km, en: h.en, kind: h.kind, label: '', month: '' })
      }
      for (const g of out) {
        const a = fromDayNumber(g.first)
        const b = fromDayNumber(g.last)
        g.label = g.days > 1 ? `${a.d}–${b.d}` : `${a.d}`
        g.month = MONTHS_EN[a.m - 1].slice(0, 3)
      }
      return out
    },
    total(): number {
      return new Set(holidaysOfYear(this.shown).filter((h) => h.kind === 'public').map((h) => h.day)).size
    },
  },
  mounted() {
    document.body.style.overflow = 'hidden'
    ;(this.$refs.dialog as HTMLElement).focus()
  },
  unmounted() {
    document.body.style.overflow = ''
  },
  methods: { kmNum },
})
</script>

<style scoped>
.scrim {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgb(20 18 16 / 0.35);
  animation: fade 0.18s ease-out;
}
@media (min-width: 720px) {
  .scrim {
    align-items: center;
  }
}
.sheet {
  width: min(560px, 100vw);
  max-height: min(86dvh, 760px);
  display: flex;
  flex-direction: column;
  background: var(--paper);
  color: var(--ink);
  border-radius: 22px 22px 0 0;
  padding: 18px 18px max(16px, env(safe-area-inset-bottom));
  box-shadow: 0 -10px 40px rgb(0 0 0 / 0.25);
  outline: none;
  animation: rise 0.24s cubic-bezier(0.2, 0.9, 0.3, 1);
}
@media (min-width: 720px) {
  .sheet {
    border-radius: 22px;
    padding-bottom: 18px;
  }
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--ink);
}
h2 {
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-weight: 400;
}
h2 .km {
  font-family: var(--km-display);
  font-size: 18px;
  line-height: 1.7;
  color: var(--red);
}
h2 .en {
  font-family: var(--latin);
  font-size: 13px;
  color: var(--ink-soft);
}
.nav {
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.nav:hover {
  background: rgb(0 0 0 / 0.06);
}
.nav svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.list {
  list-style: none;
  margin: 0;
  padding: 4px 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.row {
  width: 100%;
  display: grid;
  grid-template-columns: 64px 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 10px 6px;
  border: 0;
  border-bottom: 1px solid var(--paper-edge);
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.row:hover {
  background: rgb(0 0 0 / 0.04);
}
.row.is-past {
  opacity: 0.5;
}
.date {
  display: flex;
  flex-direction: column;
  align-items: center;
  font-family: var(--latin);
  color: var(--red);
  line-height: 1.1;
}
.is-obs .date {
  color: var(--ink);
}
.date-d {
  font-size: 20px;
  font-weight: 700;
}
.date-m {
  font-size: 12px;
}
.names {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.name-km {
  font-size: 14px;
  line-height: 1.6;
}
.name-en {
  font-family: var(--latin);
  font-size: 12.5px;
  color: var(--ink-soft);
}
.count {
  font-family: var(--latin);
  font-size: 12px;
  color: var(--ink-soft);
}
.note {
  margin: 12px 4px 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--ink-soft);
}
.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
.close {
  height: 40px;
  padding: 0 18px;
  border: 0;
  border-radius: 20px;
  background: var(--ink);
  color: var(--paper);
  cursor: pointer;
}
@keyframes fade {
  from {
    opacity: 0;
  }
}
@keyframes rise {
  from {
    transform: translateY(24px);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .scrim,
  .sheet {
    animation: none;
  }
}
</style>
