export interface Sponsor { id: string; name: string; kind: string; line: string; place: string; active: boolean; tone: 'royal' | 'gold' | 'navy' | 'sky' }
/** Names come from the brief as examples only. None of them is a signed sponsor. */
export const seedSponsors = (): Sponsor[] => [
  { id: 'sp1', name: 'فلوجة مول', kind: 'مركز تسوق', line: 'خصومات للطلبة عند إبراز بطاقة الجامعة', place: 'الصفحة الرئيسية', active: true, tone: 'royal' },
  { id: 'sp2', name: 'سلطان هايبرماركت', kind: 'هايبرماركت', line: 'عروض بداية الفصل على القرطاسية', place: 'صفحة السوبرماركت', active: true, tone: 'gold' },
  { id: 'sp3', name: 'مطعم محلي', kind: 'مطاعم', line: 'وجبة الطالب من الأحد إلى الخميس', place: 'صفحة الكافتيريا', active: true, tone: 'navy' },
  { id: 'sp4', name: 'وكالة محلية', kind: 'خدمات رقمية', line: 'ورش مجانية في التصميم والتسويق', place: 'بوابة التدريب', active: false, tone: 'sky' },
]

export const BOOTHS = [
  { id: 'b1', label: 'A1', field: 'تسوق وتجزئة' },
  { id: 'b2', label: 'A2', field: 'تقنية واتصالات' },
  { id: 'b3', label: 'A3', field: 'مختبرات وصحة' },
  { id: 'b4', label: 'B1', field: 'مطاعم محلية' },
  { id: 'b5', label: 'B2', field: 'مكاتب قانونية' },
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
