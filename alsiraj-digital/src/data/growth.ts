import type { ArtId } from '../components/Art'
import { DAY } from '../lib/format'

export interface Sponsor { id: string; name: string; kind: string; line: string; active: boolean; tone: 'royal' | 'gold' | 'navy' | 'sky' }
/** Names come from the brief as examples only. None of them is a signed sponsor. */
export const seedSponsors = (): Sponsor[] => [
  { id: 'sp1', name: 'مول الفلوجة', kind: 'مركز تسوق', line: 'خصومات للطلبة عند إبراز هوية الجامعة', active: true, tone: 'royal' },
  { id: 'sp2', name: 'سلطان هايبرماركت', kind: 'هايبرماركت', line: 'عروض بداية الفصل على القرطاسية', active: true, tone: 'gold' },
  { id: 'sp3', name: 'مطعم محلي', kind: 'مطاعم', line: 'وجبة الطالب من الأحد إلى الخميس', active: true, tone: 'navy' },
]

/** Fixed ad positions, so advertising never appears in the middle of a task. */
export type Place = 'home' | 'market' | 'cafeteria' | 'orders'
export const PLACE_LABEL: Record<Place, string> = { home: 'الرئيسية', market: 'شباك الطلبات', cafeteria: 'الكافتيريا', orders: 'صفحة طلباتي' }
export interface Offer { id: string; sponsorId: string; title: string; line: string; price: number; was?: number; art: ArtId; place: Place; until: number; active: boolean; taps: number; saves: number }
export const OFFER_ART: { id: ArtId; label: string }[] = [
  { id: 'bag', label: 'حقيبة' }, { id: 'phones', label: 'سماعات' }, { id: 'laptop', label: 'حاسبة' }, { id: 'watch', label: 'ساعة' }, { id: 'burger', label: 'وجبة' }, { id: 'coffee', label: 'قهوة' }, { id: 'gift', label: 'هدية' },
]
export const seedOffers = (now: number): Offer[] => [
  { id: 'of1', sponsorId: 'sp1', title: 'حقيبة ظهر جامعية', line: 'تتسع لحاسبة 15 إنج', price: 35_000, was: 45_000, art: 'bag', place: 'home', until: now + 9 * DAY, active: true, taps: 184, saves: 41 },
  { id: 'of2', sponsorId: 'sp1', title: 'سماعات لاسلكية', line: 'بطارية 30 ساعة', price: 28_000, was: 38_000, art: 'phones', place: 'home', until: now + 5 * DAY, active: true, taps: 231, saves: 66 },
  { id: 'of3', sponsorId: 'sp1', title: 'ساعة ذكية', line: 'ضمان سنة من المتجر', price: 42_000, art: 'watch', place: 'home', until: now + 14 * DAY, active: true, taps: 97, saves: 18 },
  { id: 'of4', sponsorId: 'sp2', title: 'سلة قرطاسية الفصل', line: 'دفاتر وأقلام وملفات', price: 12_500, was: 16_000, art: 'books', place: 'market', until: now + 11 * DAY, active: true, taps: 76, saves: 22 },
  { id: 'of5', sponsorId: 'sp3', title: 'وجبة الطالب', line: 'برغر وبطاطا ومشروب', price: 6_000, was: 8_500, art: 'burger', place: 'cafeteria', until: now + 20 * DAY, active: true, taps: 142, saves: 53 },
  { id: 'of6', sponsorId: 'sp1', title: 'حاسبة محمولة للدراسة', line: 'تقسيط من المتجر مباشرة', price: 545_000, art: 'laptop', place: 'orders', until: now + 18 * DAY, active: true, taps: 58, saves: 9 },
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
