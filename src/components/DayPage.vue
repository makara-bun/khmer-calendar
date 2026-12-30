<template>
  <article class="page" :class="'tone-' + info.tone" :aria-hidden="interactive ? undefined : 'true'">
    <h2 class="sr-only">{{ info.weekdayEn }} {{ info.d }} {{ info.monthEn }} {{ info.y }}</h2>

    <div class="perf" aria-hidden="true" />

    <div class="masthead">
      <span class="year">{{ info.y }}</span>
    </div>

    <div class="body">
      <aside class="col col-left">
        <div class="cap">ថ្ងៃ</div>
        <div class="weekday" :class="{ 'is-long': info.weekdayKm.length > 6 }">{{ info.weekdayKm }}</div>
        <div class="latin-tag">[{{ info.weekdayEn.slice(0, 3).toUpperCase() }}]</div>

        <div class="lunar">
          <svg class="moon" viewBox="0 0 40 40" aria-hidden="true" v-html="moonSvg" />
          <div class="lunar-day">{{ info.lunarKm }}</div>
          <div class="lunar-month">ខែ{{ info.lunarMonthKm }}</div>
          <div v-if="info.sila" class="sila">ថ្ងៃសីល</div>
        </div>
      </aside>

      <figure class="art">
        <svg class="art-svg" viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" v-html="scene" />
        <svg class="numeral" viewBox="0 0 200 240" aria-hidden="true">
          <text x="100" :y="numeralY" text-anchor="middle" :font-size="numeralSize">{{ dayKm }}</text>
        </svg>
        <div class="seal" aria-hidden="true">{{ info.d }}</div>
      </figure>

      <aside class="col col-right">
        <div class="cap">ខែ</div>
        <div class="month">{{ info.monthKm }}</div>
        <div class="month-num">{{ info.m }}<small>{{ info.monthEn.slice(0, 3) }}</small></div>
        <dl class="era">
          <dt class="sr-only">Animal year</dt>
          <dd class="animal">ឆ្នាំ{{ info.animalKm }}</dd>
          <dt class="sr-only">Sak</dt>
          <dd>{{ info.sakKm }}</dd>
          <dt class="sr-only">Buddhist era</dt>
          <dd>ព.ស. {{ kmNum(info.be) }}</dd>
        </dl>
      </aside>
    </div>

    <div class="occasion" :class="occasionClass">
      <template v-if="mainHoliday">
        <div class="occasion-km">{{ holidayKm }}</div>
        <div class="occasion-en">
          {{ holidayEn }}
          <span v-if="mainHoliday.part" class="part">
            · ថ្ងៃទី{{ kmNum(mainHoliday.part.index) }} នៃ {{ kmNum(mainHoliday.part.of) }}<template v-if="mainHoliday.part.km"> · {{ mainHoliday.part.km }}</template>
          </span>
        </div>
      </template>
    </div>

    <footer class="foot">
      <MiniMonth :year="info.y" :month="info.m" :mark="info.d" />
      <blockquote class="proverb">
        <p class="proverb-km">{{ info.proverb.km }}</p>
        <p class="proverb-en">{{ info.proverb.en }}</p>
      </blockquote>
      <MiniMonth :year="nextMonth.y" :month="nextMonth.m" />
    </footer>

    <section class="memo">
      <label class="memo-label" :for="memoId">កំណត់ចំណាំ <span>Memo</span></label>
      <textarea
        :id="memoId"
        v-model="memo"
        class="memo-text"
        :readonly="!interactive"
        :tabindex="interactive ? 0 : -1"
        rows="3"
        @input="saveMemo"
      />
    </section>
  </article>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import MiniMonth from './MiniMonth.vue'
import { dayInfo, type DayInfo } from '../lib/day'
import { isoOf, kmNum } from '../lib/khmer'
import type { Holiday } from '../lib/holidays'
import { sceneFor } from '../art/scenes'
import { moon } from '../art/draw'

/** Moul's digits are 0.78em wide, except ២, ៣ and ៧. */
const WIDE_DIGITS: Record<string, number> = { 2: 1.03, 3: 0.9, 7: 0.9 }
/** Widest the numeral may run in the 200-unit artwork, leaving room for its paper outline. */
const NUMERAL_MAX_WIDTH = 194

export default defineComponent({
  name: 'DayPage',
  components: { MiniMonth },
  props: {
    day: { type: Number, required: true },
    interactive: { type: Boolean, default: false },
  },
  data: () => ({ memo: '' }),
  computed: {
    info(): DayInfo {
      return dayInfo(this.day)
    },
    scene(): string {
      return sceneFor(this.info, `a${this.day}${this.interactive ? 't' : 'u'}`)
    },
    moonSvg(): string {
      return `<g class="art-svg">${moon(`m${this.day}`, 20, 20, 16, this.info.phase)}</g><defs><pattern id="m${this.day}-hd" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.3" cy="1.3" r="1" fill="var(--ink)"/></pattern></defs>`
    },
    dayKm(): string {
      return kmNum(this.info.d)
    },
    numeralSize(): number {
      const ems = [...String(this.info.d)].reduce((sum, c) => sum + (WIDE_DIGITS[c] ?? 0.78), 0)
      return Math.min(this.info.d >= 10 ? 116 : 150, NUMERAL_MAX_WIDTH / ems)
    },
    numeralY(): number {
      return this.info.d >= 10 ? 206 : 214
    },
    nextMonth(): { y: number; m: number } {
      const { y, m } = this.info
      return m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 }
    },
    mainHoliday(): Holiday | undefined {
      return this.info.holidays[0]
    },
    holidayKm(): string {
      return this.info.holidays.map((h) => h.km).join(' និង ')
    },
    holidayEn(): string {
      return this.info.holidays.map((h) => h.en).join(' & ')
    },
    occasionClass(): string {
      if (!this.mainHoliday) return 'is-empty'
      return this.info.dayOff ? 'is-public' : 'is-observance'
    },
    memoId(): string {
      return `memo-${this.day}-${this.interactive ? 't' : 'u'}`
    },
  },
  watch: {
    day: { immediate: true, handler: 'loadMemo' },
  },
  methods: {
    kmNum,
    loadMemo() {
      try {
        this.memo = localStorage.getItem(`memo:${isoOf(this.day)}`) ?? ''
      } catch {
        this.memo = ''
      }
    },
    saveMemo() {
      try {
        const key = `memo:${isoOf(this.day)}`
        if (this.memo.trim()) localStorage.setItem(key, this.memo)
        else localStorage.removeItem(key)
      } catch {
        /* storage full or blocked: keep the text on screen */
      }
    },
  },
})
</script>

<style scoped>
.page {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: 0 4.2cqw 3.6cqw;
  background:
    linear-gradient(180deg, rgb(0 0 0 / 0.035), transparent 5cqw),
    var(--paper);
  color: var(--ink);
  overflow: hidden;
}

.tone-red {
  --tone: var(--red);
}
.tone-blue {
  --tone: var(--blue);
}
.tone-ink {
  --tone: var(--ink);
}

/* perforation the page tears along */
.perf {
  height: 3.4cqw;
  margin: 0 -4.2cqw;
  background: radial-gradient(circle, var(--paper-edge) 0.32cqw, transparent 0.42cqw) 0 100% / 1.6cqw 1cqw repeat-x;
}

.masthead {
  display: flex;
  justify-content: center;
  align-items: baseline;
  margin-top: 0.6cqw;
}
.year {
  font-family: var(--latin);
  font-weight: 700;
  font-size: 7.4cqw;
  letter-spacing: 0.06em;
  line-height: 1;
}

.body {
  display: grid;
  grid-template-columns: 19cqw 1fr 19cqw;
  gap: 2cqw;
  margin-top: 1.6cqw;
}

.col {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  line-height: 1.35;
}
.cap {
  font-family: var(--km-display);
  font-size: 3cqw;
  color: var(--tone);
}
.weekday {
  font-family: var(--km-display);
  font-size: 6.2cqw;
  line-height: 1.5;
  color: var(--tone);
  white-space: nowrap;
}
.weekday.is-long {
  font-size: 3.9cqw;
  line-height: 1.9;
}
.latin-tag {
  font-family: var(--latin);
  font-size: 3cqw;
  font-weight: 500;
  letter-spacing: 0.08em;
  margin-top: 0.4cqw;
}

.lunar {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5cqw;
}
.moon {
  width: 9cqw;
  height: 9cqw;
}
.lunar-day {
  font-family: var(--km-display);
  font-size: 4.2cqw;
  line-height: 1.4;
}
.lunar-month {
  font-size: 2.8cqw;
}
.sila {
  margin-top: 0.4cqw;
  font-size: 2.4cqw;
  padding: 0.2cqw 1.6cqw;
  border-radius: 99px;
  background: var(--ink);
  color: var(--paper);
}

.art {
  position: relative;
  margin: 0;
  aspect-ratio: 200 / 240;
}
.art-svg,
.numeral {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.numeral text {
  font-family: var(--km-display);
  fill: var(--tone);
  stroke: var(--paper);
  stroke-width: 7px;
  stroke-linejoin: round;
  paint-order: stroke;
}
.seal {
  position: absolute;
  right: 1.2cqw;
  bottom: 1.2cqw;
  min-width: 6.4cqw;
  padding: 0.6cqw 0.8cqw;
  background: var(--red);
  color: var(--paper);
  font-family: var(--latin);
  font-weight: 700;
  font-size: 3.6cqw;
  line-height: 1;
  text-align: center;
  border-radius: 0.6cqw;
  box-shadow: 0 0 0 0.5cqw var(--paper);
}

.month {
  font-family: var(--km-display);
  font-size: 5.4cqw;
  line-height: 1.5;
}
.month-num {
  font-family: var(--latin);
  font-weight: 700;
  font-size: 13cqw;
  line-height: 0.95;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.month-num small {
  font-size: 3cqw;
  font-weight: 500;
  letter-spacing: 0.08em;
}
.era {
  margin: auto 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.3cqw;
  font-size: 2.6cqw;
}
.era dd {
  margin: 0;
}
.era .animal {
  font-family: var(--km-display);
  font-size: 3.6cqw;
  line-height: 1.5;
  color: var(--red);
}

.occasion {
  min-height: 12cqw;
  margin: 2cqw 0 0;
  padding: 1.4cqw 2.4cqw;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  border-radius: 1cqw;
}
.occasion.is-empty {
  border-top: 0.25cqw solid var(--ink);
  border-radius: 0;
  min-height: 0;
  padding: 0;
  margin-bottom: 0;
}
.occasion.is-public {
  background: var(--red);
  color: var(--paper);
}
.occasion.is-observance {
  box-shadow: inset 0 0 0 0.3cqw var(--ink);
}
.occasion-km {
  font-family: var(--km-display);
  font-size: 3.3cqw;
  line-height: 1.7;
}
.occasion-en {
  font-family: var(--latin);
  font-size: 2.7cqw;
  letter-spacing: 0.03em;
}
.part {
  font-family: var(--km-text);
}

.foot {
  display: grid;
  grid-template-columns: 24cqw 1fr 24cqw;
  gap: 3cqw;
  align-items: center;
  margin-top: 2.4cqw;
}
.proverb {
  margin: 0;
  text-align: center;
}
.proverb-km {
  margin: 0;
  font-size: 3.1cqw;
  line-height: 1.7;
}
.proverb-en {
  margin: 0.6cqw 0 0;
  font-family: var(--latin);
  font-size: 2.3cqw;
  color: var(--ink-soft);
}

.memo {
  flex: 1;
  min-height: 0;
  margin-top: 2.4cqw;
  display: flex;
  flex-direction: column;
  border: 0.25cqw solid var(--ink);
  border-radius: 1cqw;
  padding: 1cqw 1.8cqw;
}
.memo-label {
  font-size: 2.3cqw;
  font-weight: 700;
}
.memo-label span {
  font-family: var(--latin);
  font-weight: 500;
  color: var(--ink-soft);
  margin-left: 0.6em;
}
.memo-text {
  flex: 1;
  width: 100%;
  resize: none;
  border: 0;
  background:
    repeating-linear-gradient(transparent 0 calc(5cqw - 1px), var(--paper-edge) calc(5cqw - 1px) 5cqw);
  font-size: 3cqw;
  line-height: 5cqw;
  padding: 0;
  outline: none;
}
.memo-text:focus-visible {
  box-shadow: 0 0.3cqw 0 var(--blue);
}
</style>
