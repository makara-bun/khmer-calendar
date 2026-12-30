import { describe, expect, it } from 'vitest'
import { dayNumber, lunarDate, LUNAR_MONTHS, buddhistEra } from '../src/lib/lunar'
import { holidaysOfYear } from '../src/lib/holidays'
import { dayInfo } from '../src/lib/day'
import { isoOf } from '../src/lib/khmer'
import { sceneFor } from '../src/art/scenes'

const datesOf = (year: number, en: string) =>
  holidaysOfYear(year).filter((h) => h.en === en).map((h) => isoOf(h.day))

// Official dates from the sub-decrees (2026: No. 167, 2027: No. 189) and earlier years.
const OFFICIAL: Record<number, Record<string, string[]>> = {
  2024: {
    'Visak Bochea': ['2024-05-22'],
    'Royal Ploughing Ceremony': ['2024-05-26'],
    'Pchum Ben': ['2024-10-01', '2024-10-02', '2024-10-03'],
    'Water Festival': ['2024-11-14', '2024-11-15', '2024-11-16'],
  },
  2025: {
    'Visak Bochea': ['2025-05-11'],
    'Royal Ploughing Ceremony': ['2025-05-15'],
    'Pchum Ben': ['2025-09-21', '2025-09-22', '2025-09-23'],
    'Water Festival': ['2025-11-04', '2025-11-05', '2025-11-06'],
  },
  2026: {
    'Khmer New Year': ['2026-04-14', '2026-04-15', '2026-04-16'],
    'Visak Bochea': ['2026-05-01'],
    'Royal Ploughing Ceremony': ['2026-05-05'],
    'Pchum Ben': ['2026-10-10', '2026-10-11', '2026-10-12'],
    'Water Festival': ['2026-11-23', '2026-11-24', '2026-11-25'],
  },
  2027: {
    'Khmer New Year': ['2027-04-14', '2027-04-15', '2027-04-16'],
    'Visak Bochea': ['2027-05-20'],
    'Royal Ploughing Ceremony': ['2027-05-24'],
    'Pchum Ben': ['2027-09-29', '2027-09-30', '2027-10-01'],
    'Water Festival': ['2027-11-12', '2027-11-13', '2027-11-14'],
  },
}

describe('lunar holidays match the official calendar', () => {
  for (const [year, holidays] of Object.entries(OFFICIAL)) {
    for (const [name, dates] of Object.entries(holidays)) {
      it(`${name} ${year}`, () => expect(datesOf(+year, name)).toEqual(dates))
    }
  }
})

describe('public holiday count', () => {
  it.each([2026, 2027])('%i: 22 paid days (2026 has Labour Day and Visak Bochea on one date)', (year) => {
    const days = new Set(holidaysOfYear(year).filter((h) => h.kind === 'public').map((h) => h.day))
    expect(days.size).toBe(year === 2026 ? 21 : 22)
  })
})

describe('day details', () => {
  it('30 Dec 2026 is 6 រោច ខែមិគសិរ, year of the horse, BE 2570', () => {
    const n = dayNumber(2026, 12, 30)
    const l = lunarDate(n)
    expect(l.index).toBe(20)
    expect(LUNAR_MONTHS[l.month]).toBe('មិគសិរ')
    expect(buddhistEra(n)).toBe(2570)
    const info = dayInfo(n)
    expect(info.animalKm).toBe('មមី')
    expect(info.weekdayEn).toBe('Wednesday')
  })
  it('the animal year turns at Khmer New Year', () => {
    expect(dayInfo(dayNumber(2027, 4, 13)).animalKm).toBe('មមី')
    expect(dayInfo(dayNumber(2027, 4, 14)).animalKm).toBe('មមែ')
  })
  it('2025 after New Year is ឆ្នាំម្សាញ់ សប្តស័ក', () => {
    const info = dayInfo(dayNumber(2025, 6, 1))
    expect(info.animalKm).toBe('ម្សាញ់')
    expect(info.sakKm).toBe('សប្តស័ក')
  })
  it('Sundays and holidays are red, Saturdays blue', () => {
    expect(dayInfo(dayNumber(2027, 1, 3)).tone).toBe('red') // Sunday
    expect(dayInfo(dayNumber(2027, 1, 2)).tone).toBe('blue') // Saturday
    expect(dayInfo(dayNumber(2027, 1, 7)).tone).toBe('red') // Victory Day, Thursday
    expect(dayInfo(dayNumber(2027, 1, 6)).tone).toBe('ink')
  })
})

describe('artwork', () => {
  it('draws every day of 2027 without errors and differently', () => {
    const seen = new Set<string>()
    for (let n = dayNumber(2027, 1, 1); n < dayNumber(2028, 1, 1); n++) {
      const svg = sceneFor(dayInfo(n), 'x')
      expect(svg).not.toMatch(/NaN|undefined/)
      seen.add(svg)
    }
    expect(seen.size).toBe(365)
  })
})
