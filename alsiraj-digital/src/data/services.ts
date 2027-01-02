import { DAY } from '../lib/format'

export const FACILITIES = [
  { id: 'hvac', label: 'التكييف في القاعات', icon: 'AirVent', sum: 652, count: 214 },
  { id: 'clean', label: 'نظافة المرافق', icon: 'Droplets', sum: 819, count: 231 },
  { id: 'labs', label: 'تجهيز المختبرات', icon: 'FlaskConical', sum: 702, count: 178 },
  { id: 'library', label: 'خدمة المكتبة', icon: 'LibraryBig', sum: 688, count: 160 },
  { id: 'food', label: 'الكافتيريا', icon: 'UtensilsCrossed', sum: 733, count: 205 },
] as const

export const BUILDINGS = ['المبنى الرئيسي', 'المبنى الشرقي', 'المبنى الغربي', 'مبنى الإدارة والاقتصاد', 'المكتبة', 'السوق والكافتيريا', 'الملعب']
export const FLOORS = ['الأرضي', 'الأول', 'الثاني', 'الثالث']
export const ISSUES = ['تكييف', 'كهرباء', 'مياه وصحيات', 'أثاث', 'شبكة إنترنت', 'مصعد', 'سلامة عامة']
export const TICKET_STEPS = ['بلاغ جديد', 'أُسند إلى فني', 'قيد التنفيذ', 'أُنجز'] as const

export interface Ticket { id: string; no: number; accountId?: string; building: string; floor: string; issue: string; urgent: boolean; text: string; at: number; step: 0 | 1 | 2 | 3 }
export const seedTickets = (now: number): Ticket[] => [
  { id: 't1', no: 1041, building: 'المبنى الغربي', floor: 'الثاني', issue: 'تكييف', urgent: false, text: 'التكييف في قاعة 210 لا يبرّد بعد الظهر.', at: now - 26 * 3_600_000, step: 1, accountId: 's3' },
  { id: 't2', no: 1042, building: 'المبنى الشرقي', floor: 'الأول', issue: 'كهرباء', urgent: true, text: 'شرارة في مقبس قرب طاولة المختبر رقم 3.', at: now - 2 * 3_600_000, step: 0 },
  { id: 't3', no: 1039, building: 'المكتبة', floor: 'الأرضي', issue: 'أثاث', urgent: false, text: 'كرسيان مكسوران في صالة المطالعة.', at: now - 3 * DAY, step: 3, accountId: 'g4' },
]

export interface Job { id: string; title: string; org: string; type: string; stages: number[]; seats: number; closes: number; text: string }
export const jobs = (now: number): Job[] => [
  { id: 'j1', title: 'تدريب صيفي في مركز أشعة', org: 'مركز تصوير أهلي', type: 'تدريب', stages: [3, 4], seats: 6, closes: now + 12 * DAY, text: 'ستة أسابيع في استقبال المراجعين وتشغيل الأجهزة بإشراف، بعد المحاضرات.' },
  { id: 'j2', title: 'متدرب مبيعات وخدمة زبائن', org: 'مركز تسوق في الفلوجة', type: 'تدريب', stages: [3, 4], seats: 10, closes: now + 8 * DAY, text: 'تدريب ميداني لطلبة إدارة الأعمال مع شهادة مشاركة.' },
  { id: 'j3', title: 'تطبيق في مختبر أسنان', org: 'مختبر أهلي', type: 'تطبيق مهني', stages: [4], seats: 4, closes: now + 15 * DAY, text: 'تطبيق بإشراف لطلبة صناعة الأسنان في المرحلة المنتهية.' },
  { id: 'j4', title: 'مساعد تخدير', org: 'مستشفى أهلي', type: 'توظيف', stages: [4, 5], seats: 2, closes: now + 20 * DAY, text: 'دوام كامل للخريجين الجدد، مع فترة إشراف لثلاثة أشهر.' },
  { id: 'j5', title: 'مساعد إداري', org: 'مكتب تدقيق', type: 'توظيف', stages: [5], seats: 1, closes: now + 17 * DAY, text: 'للخريجين فقط، خبرة أساسية في الحسابات وتنظيم الملفات.' },
]
