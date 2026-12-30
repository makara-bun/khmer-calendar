/**
 * Khmer lunisolar calendar (ចន្ទគតិ), the arithmetic "chhankitek" method.
 *
 * Follows the rules described in "Pratitin Soryakkatik-Chankatik 1900-1999"
 * by Mr. Roath Kim Soeun, as implemented by the momentkh project: each BE year
 * is regular (354 days), has a leap day in Jesth (355) or a leap month,
 * a second Asath (384). Months alternate 29 / 30 days.
 */

export const LUNAR_MONTHS = [
  'មិគសិរ', 'បុស្ស', 'មាឃ', 'ផល្គុន', 'ចេត្រ', 'ពិសាខ', 'ជេស្ឋ',
  'អាសាឍ', 'ស្រាពណ៍', 'ភទ្របទ', 'អស្សុជ', 'កត្ដិក', 'បឋមាសាឍ', 'ទុតិយាសាឍ',
] as const

export const M = {
  MIKASAR: 0, BOS: 1, MEAK: 2, PHALKUN: 3, CHET: 4, PISAKH: 5, JESTH: 6,
  ASATH: 7, SRAP: 8, PHOTROBOT: 9, ASSOCH: 10, KADEUK: 11, ASATH1: 12, ASATH2: 13,
} as const

/** Days since 1970-01-01 for a calendar date (no time zones involved). */
export function dayNumber(y: number, m: number, d: number): number {
  return Math.round(Date.UTC(y, m - 1, d) / 86400000)
}

export function fromDayNumber(n: number): { y: number; m: number; d: number } {
  const dt = new Date(n * 86400000)
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }
}

function aharkun(be: number) {
  return Math.floor((be * 292207 + 499) / 800) + 4
}
function kromthupul(be: number) {
  return 800 - ((be * 292207 + 499) % 800)
}
function avoman(be: number) {
  return (11 * aharkun(be) + 25) % 692
}
function bodithey(be: number) {
  const ahk = aharkun(be)
  const avml = Math.floor((11 * ahk + 25) / 692)
  return (avml + ahk + 29) % 30
}
function isSolarLeap(be: number) {
  return kromthupul(be) <= 207
}

/** 0 regular, 1 leap month, 2 leap day, 3 both (resolved by protetinLeap). */
function boditheyLeap(be: number): number {
  const av = avoman(be)
  const bd = bodithey(be)
  let monthLeap = bd >= 25 || bd <= 5
  let dayLeap = false
  if (isSolarLeap(be)) {
    if (av <= 126) dayLeap = true
  } else if (av <= 137) {
    // avoman 137 followed by 0 must be a normal year
    dayLeap = avoman(be + 1) !== 0
  }
  // 25 then 5: only the 5 year takes the leap month
  if (bd === 25 && bodithey(be + 1) === 5) monthLeap = false
  // 24 then 6: the 24 year takes the leap month
  if (bd === 24 && bodithey(be + 1) === 6) monthLeap = true
  if (monthLeap && dayLeap) return 3
  if (monthLeap) return 1
  if (dayLeap) return 2
  return 0
}

const leapCache = new Map<number, number>()
/** 0 regular, 1 leap month (adhikameas), 2 leap day (chantrea thimeas). */
function protetinLeap(be: number): number {
  const hit = leapCache.get(be)
  if (hit !== undefined) return hit
  const b = boditheyLeap(be)
  let r = 0
  if (b === 3) r = 1
  else if (b === 1 || b === 2) r = b
  else if (boditheyLeap(be - 1) === 3) r = 2
  leapCache.set(be, r)
  return r
}

const isLeapMonthYear = (be: number) => protetinLeap(be) === 1
const isLeapDayYear = (be: number) => protetinLeap(be) === 2

function daysInMonth(month: number, be: number): number {
  if (month === M.JESTH && isLeapDayYear(be)) return 30
  if (month === M.ASATH1 || month === M.ASATH2) return 30
  return month % 2 === 0 ? 29 : 30
}

function daysInYear(be: number): number {
  if (isLeapMonthYear(be)) return 384
  if (isLeapDayYear(be)) return 355
  return 354
}

function nextMonth(month: number, be: number): number {
  switch (month) {
    case M.JESTH: return isLeapMonthYear(be) ? M.ASATH1 : M.ASATH
    case M.KADEUK: return M.MIKASAR
    case M.ASATH1: return M.ASATH2
    case M.ASATH2: return M.SRAP
    default: return month + 1
  }
}

/** Rough BE year used only to pick the year's leap rules. */
function maybeBE(n: number): number {
  const { y, m } = fromDayNumber(n)
  return m <= 4 ? y + 543 : y + 544
}
function maybeBENextYear(n: number): number {
  const { y, m } = fromDayNumber(n)
  return m <= 4 ? y + 544 : y + 545
}

export interface LunarDate {
  /** 0–29: 0..14 are 1–15 កើត (waxing), 15..29 are 1–15 រោច (waning) */
  index: number
  month: number
  /** days in this lunar month (29 or 30) */
  monthLength: number
}

// Epoch: 1 January 1900 is 1 កើត ខែបុស្ស.
const EPOCH = dayNumber(1900, 1, 1)
// Year starts (each on 1 កើត ខែបុស្ស) cached so lookups stay cheap.
const yearStarts: number[] = [EPOCH]

const lunarCache = new Map<number, LunarDate>()

export function lunarDate(n: number): LunarDate {
  const hit = lunarCache.get(n)
  if (hit) return hit
  if (n < EPOCH) throw new Error('Dates before 1900 are not supported')

  // Walk whole years, reusing the cached boundaries.
  let i = 0
  for (;;) {
    if (i + 1 >= yearStarts.length) {
      const start = yearStarts[i]
      yearStarts.push(start + daysInYear(maybeBENextYear(start)))
    }
    const start = yearStarts[i]
    if (n - start > daysInYear(maybeBENextYear(start))) i++
    else break
  }
  let epoch = yearStarts[i]
  let month: number = M.BOS
  while (n - epoch > daysInMonth(month, maybeBE(epoch))) {
    epoch += daysInMonth(month, maybeBE(epoch))
    month = nextMonth(month, maybeBE(epoch))
  }
  let index = n - epoch
  const total = daysInMonth(month, maybeBE(n))
  if (total <= index) {
    index = index % total
    month = nextMonth(month, maybeBE(epoch))
  }
  const result: LunarDate = { index, month, monthLength: daysInMonth(month, maybeBE(n)) }
  lunarCache.set(n, result)
  return result
}

export const isWaxing = (l: LunarDate) => l.index < 15
/** 1–15 within the waxing or waning half */
export const lunarDay = (l: LunarDate) => (l.index % 15) + 1

/** Buddhist holy days: 8 and 15 កើត, 8 រោច and the last day of the month. */
export function isSilaDay(l: LunarDate): boolean {
  return l.index === 7 || l.index === 14 || l.index === 22 || l.index === l.monthLength - 1
}

/** Moon phase 0..1 (0 new, 0.5 full) from the lunar day, for drawing. */
export function moonPhase(l: LunarDate): number {
  return (l.index + 1) / l.monthLength
}

/** Find the day number of a given lunar day inside a Gregorian year. */
export function findLunar(year: number, month: number, index: number, from = 1): number | null {
  const start = dayNumber(year, from, 1)
  const end = dayNumber(year + 1, 1, 1)
  for (let n = start; n < end; n++) {
    const l = lunarDate(n)
    const target = month === M.ASATH && isLeapMonthYear(maybeBE(n)) ? M.ASATH2 : month
    if (l.month === target && l.index === index) return n
  }
  return null
}

/** BE year changes the day after Visak Bochea (15 កើត ខែពិសាខ). */
export function buddhistEra(n: number): number {
  const { y } = fromDayNumber(n)
  const visak = findLunar(y, M.PISAKH, 14)
  return visak !== null && n > visak ? y + 544 : y + 543
}
