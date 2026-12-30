import { LUNAR_MONTHS, buddhistEra, fromDayNumber, isSilaDay, isWaxing, lunarDate, lunarDay, moonPhase } from './lunar'
import { holidaysOn, khmerNewYearDays, type Holiday } from './holidays'
import {
  ANIMALS_EN, ANIMALS_KM, MONTHS_EN, MONTHS_KM, PROVERBS, SAK_KM, WEEKDAYS_EN, WEEKDAYS_KM, kmNum, weekday,
} from './khmer'

export interface DayInfo {
  n: number
  y: number
  m: number
  d: number
  weekday: number
  weekdayKm: string
  weekdayEn: string
  monthKm: string
  monthEn: string
  /** "៦រោច" */
  lunarKm: string
  lunarMonthKm: string
  waxing: boolean
  lunarDay: number
  phase: number
  sila: boolean
  be: number
  animalKm: string
  animalEn: string
  sakKm: string
  holidays: Holiday[]
  dayOff: boolean
  /** red for Sundays and days off, blue for Saturdays */
  tone: 'ink' | 'red' | 'blue'
  proverb: { km: string; en: string }
}

const cache = new Map<number, DayInfo>()

export function dayInfo(n: number): DayInfo {
  const hit = cache.get(n)
  if (hit) return hit
  const { y, m, d } = fromDayNumber(n)
  const wd = weekday(n)
  const l = lunarDate(n)
  const ny = khmerNewYearDays(y)
  // Animal year turns at Moha Songkran, the sak at Leung Sak.
  const animal = (((y - 2020 - (n >= ny[0] ? 0 : 1)) % 12) + 12) % 12
  const js = y - (n >= ny[ny.length - 1] ? 638 : 639)
  const holidays = holidaysOn(n)
  const dayOff = holidays.some((h) => h.kind === 'public')
  const info: DayInfo = {
    n, y, m, d,
    weekday: wd,
    weekdayKm: WEEKDAYS_KM[wd],
    weekdayEn: WEEKDAYS_EN[wd],
    monthKm: MONTHS_KM[m - 1],
    monthEn: MONTHS_EN[m - 1],
    lunarKm: `${kmNum(lunarDay(l))}${isWaxing(l) ? 'កើត' : 'រោច'}`,
    lunarMonthKm: LUNAR_MONTHS[l.month],
    waxing: isWaxing(l),
    lunarDay: lunarDay(l),
    phase: moonPhase(l),
    sila: isSilaDay(l),
    be: buddhistEra(n),
    animalKm: ANIMALS_KM[animal],
    animalEn: ANIMALS_EN[animal],
    sakKm: SAK_KM[((js % 10) + 10) % 10],
    holidays,
    dayOff,
    tone: dayOff || wd === 0 ? 'red' : wd === 6 ? 'blue' : 'ink',
    proverb: PROVERBS[(((n * 7) % PROVERBS.length) + PROVERBS.length) % PROVERBS.length],
  }
  cache.set(n, info)
  return info
}
