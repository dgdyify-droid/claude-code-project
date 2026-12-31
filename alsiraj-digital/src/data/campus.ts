import type { ArtId } from '../components/Art'
import type { Dept } from './departments'

export type SpotId = 'gate' | 'main' | 'west' | 'east' | 'law' | 'library' | 'market' | 'plaza' | 'pitch'
export interface Spot { id: SpotId; name: string; icon: string; art: ArtId; text: string; hours: [number, number]; facts: [string, string][]; building?: Dept['building']; route?: string; action?: string; pin: [number, number, number]; look: [number, number, number]; view: [number, number, number]; ring: number; /** How steeply an upright phone looks down, in radians. */ rise?: number }

/**
 * Layout follows the university's own site plan (render "Siraj college, option 02") and a photo of the front gate.
 * What each building is used for is not on the plan: those labels are placeholders to confirm.
 */
export const SPOTS: Spot[] = [
  { id: 'gate', name: 'البوابة الرئيسية', icon: 'DoorOpen', art: 'idcard', text: 'مدخلان للسيارات والمشاة بواجهة حجرية تحمل اسم الجامعة. تُمسح هوية الدخول هنا.', hours: [7, 17], facts: [['المداخل', 'مدخلان'], ['الدخول', 'رمز متغيّر']], route: '/id', action: 'افتح الهوية', pin: [0, 12, 58], look: [0, 4.5, 56], view: [9, 8, 92], ring: 17, rise: 0.3 },
  { id: 'main', name: 'المبنى الرئيسي', icon: 'Landmark', art: 'campus', text: 'برجان حجريان تتوسطهما واجهة زجاجية. فيه التسجيل وشؤون الطلبة وشباك المالية ومكتب الأمانات.', hours: [8, 14], facts: [['شباك المالية', 'الطابق الأرضي'], ['مكتب الأمانات', 'الاستعلامات']], route: '/activation', action: 'حالة التفعيل', pin: [0, 24, 16], look: [0, 8, 16], view: [23, 17, 46], ring: 14, rise: 0.4 },
  { id: 'west', name: 'المبنى الغربي', icon: 'GraduationCap', art: 'dtec', text: 'قاعات ومختبرات عملية في ثلاثة طوابق تطل على ساحة النافورة.', hours: [8, 16], facts: [['الطوابق', '3 طوابق']], building: 'west', pin: [-36, 15, 14], look: [-34, 5, 14], view: [-54, 20, 58], ring: 24 },
  { id: 'east', name: 'المبنى الشرقي', icon: 'FlaskConical', art: 'dent', text: 'أقسام طب الأسنان والتقنيات الطبية، مع مختبرات التدريب العملي.', hours: [8, 16], facts: [['الطوابق', '3 طوابق']], building: 'east', pin: [36, 15, 14], look: [34, 5, 14], view: [56, 20, 56], ring: 24 },
  { id: 'law', name: 'مبنى الإدارة والاقتصاد', icon: 'Presentation', art: 'biz', text: 'قاعات أقسام كلية الإدارة والاقتصاد في الجهة الخلفية من الساحة.', hours: [8, 16], facts: [['الطوابق', '3 طوابق']], building: 'law', pin: [-32, 15, -46], look: [-30, 5, -44], view: [-20, 19, 4], ring: 23 },
  { id: 'library', name: 'المكتبة والقاعات', icon: 'LibraryBig', art: 'books', text: 'صالة مطالعة ومكتب إعارة لاستلام الطلبات المسبقة، مع قاعات الامتحان.', hours: [8, 16], facts: [['الخدمة', 'طلب مسبق'], ['الاستلام', 'مكتب الإعارة']], route: '/library', action: 'اطلب من المكتبة', pin: [32, 15, -46], look: [30, 5, -44], view: [18, 19, 4], ring: 23 },
  { id: 'market', name: 'السوق والكافتيريا', icon: 'ShoppingBasket', art: 'basket', text: 'سوبرماركت مع شباك جانبي للأكياس الجاهزة، وكافتيريا بتراس يطل على الساحة.', hours: [8, 16], facts: [['الاستلام', 'شباك سريع'], ['الدفع', 'نقدًا']], route: '/market', action: 'ابدأ طلبًا', pin: [60, 12, -24], look: [60, 3.5, -24], view: [30, 13, 2], ring: 14 },
  { id: 'plaza', name: 'ساحة النافورة', icon: 'Flame', art: 'siraj', text: 'قلب الحرم: نافورة دائرية ومساحات خضراء وممرات تصل المباني ببعضها.', hours: [7, 17], facts: [['الجلسات', 'حول النافورة'], ['الظل', 'أشجار الساحة']], pin: [0, 9, -16], look: [0, 1.5, -16], view: [17, 11, 9], ring: 11, rise: 0.86 },
  { id: 'pitch', name: 'الملعب', icon: 'Volleyball', art: 'medal', text: 'ملعب خماسي بعشب أخضر ومدرج، وبجانبه ملعب سلة.', hours: [8, 17], facts: [['الأرضية', 'عشب'], ['المدرج', 'جهة واحدة']], pin: [66, 7, 12], look: [74, 0, 9], view: [92, 27, 52], ring: 21 },
]
