import { M, dayNumber, findLunar, fromDayNumber } from './lunar'

/** Art scene drawn for the day; see src/art. */
export type HolidayArt =
  | 'fireworks' | 'victory' | 'rumdul' | 'newyear' | 'labour' | 'visak' | 'plough'
  | 'royal' | 'constitution' | 'pchumben' | 'independence' | 'water' | 'peace' | 'meak'

export interface Holiday {
  day: number
  km: string
  en: string
  /** public = day off; observance = shown but not a day off */
  kind: 'public' | 'observance'
  art: HolidayArt
  /** e.g. "day 2 of 3" for multi-day festivals */
  part?: { index: number; of: number; km?: string }
}

/**
 * Khmer New Year as set by the government's sub-decree where we know it.
 * Value: [month, first day, number of days].
 */
const NEW_YEAR_OFFICIAL: Record<number, [number, number, number]> = {
  2023: [4, 14, 3],
  2024: [4, 13, 4],
  2025: [4, 14, 3],
  2026: [4, 14, 3],
  2027: [4, 14, 3],
}

/** Moha Songkran time drifts ~6h13m a sidereal year; anchored on 14 Apr 2025 04:48 ICT. */
function estimatedNewYear(year: number): [number, number, number] {
  const anchor = Date.UTC(2025, 3, 13, 21, 48) // 04:48 in Phnom Penh (UTC+7)
  const t = anchor + (year - 2025) * 365.2587565 * 86400000 + 7 * 3600000
  const d = new Date(t)
  const day = d.getUTCDate()
  const month = d.getUTCMonth() + 1
  // Leung Sak normally falls on 16 April; Vanabat stretches to fill.
  const length = Math.max(3, 16 - day + 1)
  return [month, day, length]
}

export function khmerNewYearDays(year: number): number[] {
  const [m, d, len] = NEW_YEAR_OFFICIAL[year] ?? estimatedNewYear(year)
  const first = dayNumber(year, m, d)
  return Array.from({ length: len }, (_, i) => first + i)
}

const yearCache = new Map<number, Holiday[]>()

export function holidaysOfYear(year: number): Holiday[] {
  const hit = yearCache.get(year)
  if (hit) return hit
  const list: Holiday[] = []
  const fixed = (m: number, d: number, km: string, en: string, art: HolidayArt) =>
    list.push({ day: dayNumber(year, m, d), km, en, kind: 'public', art })
  const run = (days: number[], km: string, en: string, art: HolidayArt, names?: string[]) =>
    days.forEach((day, i) =>
      list.push({ day, km, en, kind: 'public', art, part: { index: i + 1, of: days.length, km: names?.[i] } }),
    )
  const lunar = (month: number, index: number) => findLunar(year, month, index)
  const lunarRun = (pairs: [number, number][]) =>
    pairs.map(([m, i]) => lunar(m, i)).filter((n): n is number => n !== null)

  fixed(1, 1, 'ទិវាចូលឆ្នាំសកល', 'International New Year', 'fireworks')
  fixed(1, 7, 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍', 'Victory over Genocide Day', 'victory')
  fixed(3, 8, 'ទិវានារីអន្តរជាតិ', 'International Women’s Day', 'rumdul')

  const ny = khmerNewYearDays(year)
  const nyNames = ny.map((_, i) => (i === 0 ? 'មហាសង្ក្រាន្ត' : i === ny.length - 1 ? 'វារៈឡើងស័ក' : 'វារៈវ័នបត'))
  run(ny, 'ពិធីបុណ្យចូលឆ្នាំថ្មី ប្រពៃណីជាតិ', 'Khmer New Year', 'newyear', nyNames)

  fixed(5, 1, 'ទិវាពលកម្មអន្តរជាតិ', 'International Labour Day', 'labour')
  const visak = lunar(M.PISAKH, 14)
  if (visak !== null) list.push({ day: visak, km: 'ពិធីបុណ្យវិសាខបូជា', en: 'Visak Bochea', kind: 'public', art: 'visak' })
  const plough = lunar(M.PISAKH, 18)
  if (plough !== null) list.push({ day: plough, km: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល', en: 'Royal Ploughing Ceremony', kind: 'public', art: 'plough' })
  fixed(5, 14, 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះមហាក្សត្រ', 'King Norodom Sihamoni’s Birthday', 'royal')
  fixed(6, 18, 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្ម ព្រះវររាជមាតា', 'Queen Mother’s Birthday', 'royal')
  fixed(9, 24, 'ទិវាប្រកាសរដ្ឋធម្មនុញ្ញ', 'Constitution Day', 'constitution')

  run(
    lunarRun([[M.PHOTROBOT, 28], [M.PHOTROBOT, 29], [M.ASSOCH, 0]]),
    'ពិធីបុណ្យភ្ជុំបិណ្ឌ', 'Pchum Ben', 'pchumben',
  )
  fixed(10, 15, 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធ ព្រះបរមរតនកោដ្ឋ', 'Commemoration of King Father Norodom Sihanouk', 'royal')
  fixed(10, 29, 'ព្រះរាជពិធីគ្រងព្រះបរមរាជសម្បត្តិ', 'Coronation Day of King Norodom Sihamoni', 'royal')
  fixed(11, 9, 'ពិធីបុណ្យឯករាជ្យជាតិ', 'Independence Day', 'independence')
  run(
    lunarRun([[M.KADEUK, 13], [M.KADEUK, 14], [M.KADEUK, 15]]),
    'ព្រះរាជពិធីបុណ្យអុំទូក បណ្ដែតប្រទីប និងសំពះព្រះខែ អកអំបុក', 'Water Festival', 'water',
    ['', 'សំពះព្រះខែ អកអំបុក', ''],
  )
  if (year >= 2024) fixed(12, 29, 'ទិវាសន្តិភាពនៅកម្ពុជា', 'Peace Day', 'peace')

  const meak = lunar(M.MEAK, 14)
  if (meak !== null) list.push({ day: meak, km: 'ពិធីបុណ្យមាឃបូជា', en: 'Meak Bochea', kind: 'observance', art: 'meak' })

  list.sort((a, b) => a.day - b.day)
  yearCache.set(year, list)
  return list
}

export function holidaysOn(n: number): Holiday[] {
  return holidaysOfYear(fromDayNumber(n).y).filter((h) => h.day === n)
}

export const isDayOff = (n: number) => holidaysOn(n).some((h) => h.kind === 'public')
