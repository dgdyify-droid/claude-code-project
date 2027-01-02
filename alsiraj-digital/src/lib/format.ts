const LOCALE = 'ar-IQ-u-nu-latn'
export const DAY = 86_400_000

export const num = (n: number) => n.toLocaleString('en-US')
export const iqd = (n: number) => `${num(Math.round(n))} د.ع`
/** Compact IQD for tight tiles: 2,125.5 مليون د.ع */
export const iqdShort = (n: number) =>
  n >= 1_000_000 ? `${num(Math.round(n / 100_000) / 10)} مليون د.ع` : iqd(n)
export const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)

const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE, o)
const fDate = f({ day: 'numeric', month: 'long' })
const fFull = f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const fTime = f({ hour: 'numeric', minute: '2-digit' })
const fDay = f({ weekday: 'long' })
export const date = (t: number) => fDate.format(t)
export const dateFull = (t: number) => fFull.format(t)
export const time = (t: number) => fTime.format(t)
export const weekday = (t: number) => fDay.format(t)
export const dateTime = (t: number) => `${date(t)}، ${time(t)}`

/** Arabic counted noun: 1 يوم، يومان، 3 أيام، 11 يومًا */
export function count(n: number, one: string, two: string, few: string, many: string) {
  if (n === 0) return `لا ${few}`
  if (n === 1) return one
  if (n === 2) return two
  const r = n % 100
  return r >= 3 && r <= 10 ? `${num(n)} ${few}` : r >= 11 ? `${num(n)} ${many}` : `${num(n)} ${one}`
}
export const days = (n: number) => count(n, 'يوم', 'يومان', 'أيام', 'يومًا')

const startOfDay = (t: number) => new Date(t).setHours(0, 0, 0, 0)
export const daysUntil = (t: number) => Math.round((startOfDay(t) - startOfDay(Date.now())) / DAY)

export function ago(t: number) {
  const m = Math.floor((Date.now() - t) / 60_000)
  if (m < 1) return 'الآن'
  if (m < 60) return `قبل ${count(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة')}`
  const h = Math.floor(m / 60)
  if (h < 24) return `قبل ${count(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة')}`
  const d = Math.floor(h / 24)
  return d < 8 ? `قبل ${count(d, 'يوم', 'يومين', 'أيام', 'يومًا')}` : date(t)
}

/** Accepts Eastern Arabic and Persian digits typed on a phone keyboard. */
export const latinDigits = (s: string) =>
  s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
/** Two letters for an avatar, without academic titles. */
export const initials = (n: string) => n.replace(/^((أ|م|د)\.)+\s*/, '').split(' ').slice(0, 2).map((w) => w[0]).join(' ')
