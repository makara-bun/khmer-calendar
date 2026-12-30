import { dayNumber, fromDayNumber } from './lunar'

const DIGITS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩']
export const kmNum = (n: number | string) => String(n).replace(/\d/g, (d) => DIGITS[+d])

export const WEEKDAYS_KM = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍']
export const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const WEEKDAYS_MINI = ['អា', 'ច', 'អ', 'ពុ', 'ព្រ', 'សុ', 'ស']

export const MONTHS_KM = [
  'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ',
]
export const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const ANIMALS_KM = ['ជូត', 'ឆ្លូវ', 'ខាល', 'ថោះ', 'រោង', 'ម្សាញ់', 'មមី', 'មមែ', 'វក', 'រកា', 'ច', 'កុរ']
export const ANIMALS_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
export const SAK_KM = [
  'សំរឹទ្ធិស័ក', 'ឯកស័ក', 'ទោស័ក', 'ត្រីស័ក', 'ចត្វាស័ក',
  'បញ្ចស័ក', 'ឆស័ក', 'សប្តស័ក', 'អដ្ឋស័ក', 'នព្វស័ក',
]

/** Weekday 0 (Sunday) – 6 (Saturday). 1970-01-01 was a Thursday. */
export const weekday = (n: number) => (((n + 4) % 7) + 7) % 7

export function todayNumber(): number {
  const now = new Date()
  return dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export function isoOf(n: number): string {
  const { y, m, d } = fromDayNumber(n)
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function parseIso(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  const n = dayNumber(+m[1], +m[2], +m[3])
  return isoOf(n) === s ? n : null
}

export function daysInGregorianMonth(y: number, m: number): number {
  return dayNumber(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1) - dayNumber(y, m, 1)
}

/** Khmer proverbs (សុភាសិតខ្មែរ) for the foot of each page. */
export const PROVERBS: { km: string; en: string }[] = [
  { km: 'ចេះពីរៀន មានពីរក', en: 'Knowledge comes from study, wealth from work.' },
  { km: 'ស្រូវកាន់តែទុំ កាន់តែឱន', en: 'The riper the rice, the lower it bows.' },
  { km: 'ដំរីជើងបួនគង់ភ្លាត់ អ្នកប្រាជ្ញគង់ភ្លេច', en: 'Even a four-legged elephant slips; even the wise forget.' },
  { km: 'ចាប់ត្រីកុំឲ្យល្អក់ទឹក', en: 'Catch the fish without muddying the water.' },
  { km: 'ទឹកតក់ៗ ពេញបំពង់', en: 'Drop by drop, the bamboo tube fills.' },
  { km: 'កុំយកពងមាន់ទៅប៉ះនឹងថ្ម', en: 'Don’t strike an egg against a rock.' },
  { km: 'ទឹកត្រជាក់ ត្រីកុំ', en: 'Where the water is cool, the fish gather.' },
  { km: 'ធ្វើបុណ្យបានបុណ្យ ធ្វើបាបបានបាប', en: 'Do good and receive good; do harm and receive harm.' },
  { km: 'កាំបិតមុត មិនចិតដងខ្លួនឯង', en: 'A sharp knife cannot carve its own handle.' },
  { km: 'ឃើញដំរីជុះ កុំជុះតាមដំរី', en: 'Don’t try to match what the elephant does.' },
  { km: 'ចង្កឹះមួយបាក់ងាយ ចង្កឹះមួយបាច់បាក់មិនបាន', en: 'One chopstick snaps; a bundle will not.' },
]
