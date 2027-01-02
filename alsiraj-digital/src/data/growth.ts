import { DAY } from '../lib/format'

export interface Sponsor { id: string; name: string; kind: string; line: string; active: boolean; tone: 'royal' | 'cyan' | 'navy' | 'sky' }
/** Names come from the brief as examples only. None of them is a signed sponsor. */
export const seedSponsors = (): Sponsor[] => [
  { id: 'sp1', name: 'مول الفلوجة', kind: 'مركز تسوق', line: 'خصومات للطلبة عند إبراز هوية الجامعة', active: true, tone: 'royal' },
  { id: 'sp2', name: 'سلطان هايبرماركت', kind: 'هايبرماركت', line: 'عروض بداية الفصل على القرطاسية', active: true, tone: 'cyan' },
  { id: 'sp3', name: 'مطعم محلي', kind: 'مطاعم', line: 'وجبة الطالب من الأحد إلى الخميس', active: true, tone: 'navy' },
]

/** Fixed ad positions, one ad in each, so advertising never appears in the middle of a task. */
export type Place = 'home' | 'market' | 'cafeteria' | 'orders'
export const PLACE_LABEL: Record<Place, string> = { home: 'الرئيسية', market: 'شباك الطلبات', cafeteria: 'الكافتيريا', orders: 'صفحة طلباتي' }
export interface Offer { id: string; sponsorId: string; title: string; line: string; price: number; was?: number; /** A built-in picture name or an uploaded photo. */ image: string; /** A wider picture for the ad card. */ banner?: string; place: Place; until: number; active: boolean; taps: number; saves: number }
/** One sample ad. The watch is our own render, with no brand on it. */
export const seedOffers = (now: number): Offer[] => [
  { id: 'of1', sponsorId: 'sp1', title: 'ساعة كلاسيكية', line: 'هيكل معدني وسوار جلد', price: 65_000, image: 'watch', banner: 'watch-wide', place: 'home', until: now + 14 * DAY, active: true, taps: 0, saves: 0 },
]

export const BOOTHS = [
  { id: 'b1', label: 'A1', field: 'تسوق وتجزئة' },
  { id: 'b2', label: 'A2', field: 'تقنية واتصالات' },
  { id: 'b3', label: 'A3', field: 'مختبرات وصحة' },
  { id: 'b4', label: 'B1', field: 'مطاعم محلية' },
  { id: 'b5', label: 'B2', field: 'مصارف وتأمين' },
  { id: 'b6', label: 'B3', field: 'وكالات تسويق' },
]

export const SCHOOL_STEPS = ['تواصل أولي', 'زيارة تعريفية', 'اتفاقية شراكة', 'تسجيل طلبة'] as const
export interface School { id: string; name: string; area: string; step: number; leads: number }
export const seedSchools = (): School[] => [
  { id: 'sc1', name: 'إعدادية شريكة 1', area: 'مركز الفلوجة', step: 3, leads: 42 },
  { id: 'sc2', name: 'إعدادية شريكة 2', area: 'مركز الفلوجة', step: 2, leads: 27 },
  { id: 'sc3', name: 'ثانوية شريكة 3', area: 'أطراف الفلوجة', step: 1, leads: 11 },
  { id: 'sc4', name: 'ثانوية شريكة 4', area: 'الأنبار', step: 0, leads: 0 },
]

export interface Slot { id: string; field: string; period: string; output: string; booked: boolean }
export const seedSlots = (): Slot[] => [
  { id: 'i1', field: 'محتوى تعليمي', period: 'موسم القبول', output: 'جولة مصورة في الحرم', booked: true },
  { id: 'i2', field: 'حياة طلابية', period: 'بداية الفصل الثاني', output: 'يوم في الجامعة', booked: false },
  { id: 'i3', field: 'طعام ومطاعم محلية', period: 'أسبوع المعرض', output: 'تغطية أجنحة المطاعم', booked: false },
  { id: 'i4', field: 'ريادة وأعمال', period: 'موسم التخرج', output: 'قصص مشاريع التخرج', booked: true },
]
