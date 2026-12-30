<template>
  <div class="mini" :aria-label="`${monthKm} ${year}`">
    <div class="mini-head">
      <span class="mini-km">{{ monthKm }}</span>
      <span class="mini-num">{{ month }}</span>
    </div>
    <div class="mini-grid">
      <span v-for="(w, i) in weekdays" :key="'w' + i" class="mini-wd" :class="toneOfWeekday(i)">{{ w }}</span>
      <span v-for="i in lead" :key="'b' + i" />
      <span
        v-for="cell in cells"
        :key="cell.d"
        class="mini-day"
        :class="[cell.tone, { 'is-mark': cell.d === mark }]"
      >{{ cell.d }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import { dayNumber } from '../lib/lunar'
import { MONTHS_KM, WEEKDAYS_MINI, daysInGregorianMonth, weekday } from '../lib/khmer'
import { isDayOff } from '../lib/holidays'

export default defineComponent({
  name: 'MiniMonth',
  props: {
    year: { type: Number, required: true },
    month: { type: Number, required: true },
    /** day of month to circle, 0 for none */
    mark: { type: Number, default: 0 },
  },
  data: () => ({ weekdays: WEEKDAYS_MINI }),
  computed: {
    monthKm(): string {
      return MONTHS_KM[this.month - 1]
    },
    first(): number {
      return dayNumber(this.year, this.month, 1)
    },
    lead(): number {
      return weekday(this.first)
    },
    cells(): { d: number; tone: string }[] {
      const len = daysInGregorianMonth(this.year, this.month)
      return Array.from({ length: len }, (_, i) => {
        const n = this.first + i
        const wd = weekday(n)
        return { d: i + 1, tone: isDayOff(n) || wd === 0 ? 'red' : wd === 6 ? 'blue' : '' }
      })
    },
  },
  methods: {
    toneOfWeekday(i: number) {
      return i === 0 ? 'red' : i === 6 ? 'blue' : ''
    },
  },
})
</script>

<style scoped>
.mini {
  font-family: var(--latin);
  color: var(--ink);
  line-height: 1;
}
.mini-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  border-bottom: 0.25cqw solid var(--ink);
  padding-bottom: 0.6cqw;
  margin-bottom: 0.6cqw;
}
.mini-km {
  font-family: var(--km-display);
  font-size: 2.3cqw;
}
.mini-num {
  font-size: 3.4cqw;
  font-weight: 700;
}
.mini-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  row-gap: 0.45cqw;
  text-align: center;
}
.mini-wd {
  font-family: var(--km-text);
  font-size: 1.45cqw;
  padding-bottom: 0.3cqw;
}
.mini-day {
  font-size: 1.95cqw;
  font-variant-numeric: tabular-nums;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
}
.red {
  color: var(--red);
}
.blue {
  color: var(--blue);
}
.is-mark {
  box-shadow: inset 0 0 0 0.22cqw currentColor;
}
</style>
