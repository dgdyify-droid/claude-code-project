export type SpotId = 'gate' | 'plaza' | 'halls' | 'labs' | 'library' | 'market' | 'cafeteria' | 'admin'
export interface Spot { id: SpotId; name: string; icon: string; text: string; hours: [number, number]; facts: [string, string][]; route?: string; action?: string; at: [number, number, number]; view: [number, number, number] }

/** Illustrative layout. Positions are scene units, not surveyed coordinates. */
export const SPOTS: Spot[] = [
  { id: 'gate', name: 'البوابة الرئيسية', icon: 'DoorOpen', text: 'نقطة دخول الحرم. تُمسح الهوية الرقمية هنا، وهي للدخول فقط.', hours: [7, 17], facts: [['المسارات', '4 مسارات'], ['الدخول', 'رمز متغيّر']], route: '/id', action: 'افتح الهوية', at: [0, 7.5, 34], view: [21, 15, 80] },
  { id: 'plaza', name: 'ساحة السراج', icon: 'Flame', text: 'قلب الحرم ونقطة اللقاء، يتوسطها نصب مستوحى من شعار الجامعة.', hours: [7, 17], facts: [['المساحة', 'مفتوحة'], ['الجلسات', 'مظللة بالنخيل']], at: [0, 11, 4], view: [17, 14, 33] },
  { id: 'halls', name: 'القاعات الدراسية', icon: 'Presentation', text: 'المبنى الأكاديمي الرئيسي، وتتبدل قاعاته بحسب تنبيهات الجدول.', hours: [8, 16], facts: [['الطوابق', '3 طوابق'], ['القاعات', '24 قاعة']], route: '/exams', action: 'جدول الامتحانات', at: [0, 13, -26], view: [24, 23, 20] },
  { id: 'labs', name: 'المختبرات', icon: 'FlaskConical', text: 'مختبرات الحاسوب والتحليلات والشبكات، مع قواعد سلامة معلنة عند كل باب.', hours: [8, 15], facts: [['الطوابق', 'طابقان'], ['المختبرات', '9 مختبرات']], route: '/ratings', action: 'قيّم المختبرات', at: [32, 9.5, -12], view: [60, 20, 22] },
  { id: 'library', name: 'المكتبة', icon: 'LibraryBig', text: 'صالة مطالعة تحت القبة، ومكتب إعارة لاستلام الطلبات المسبقة.', hours: [8, 16], facts: [['المقاعد', '120 مقعدًا'], ['الخدمة', 'طلب مسبق']], route: '/library', action: 'اطلب من المكتبة', at: [-32, 14, -10], view: [-17, 21, 32] },
  { id: 'market', name: 'السوبرماركت', icon: 'ShoppingBasket', text: 'قرطاسية ووجبات خفيفة، وشباك جانبي لاستلام الأكياس المجهزة.', hours: [8, 16], facts: [['الاستلام', 'شباك سريع'], ['الدفع', 'نقدًا']], route: '/market', action: 'ابدأ طلبًا', at: [28, 7.5, 17], view: [14, 14, 50] },
  { id: 'cafeteria', name: 'الكافتيريا', icon: 'UtensilsCrossed', text: 'وجبات ومشروبات ساخنة، مع تراس خارجي مظلل.', hours: [8, 15], facts: [['المقاعد', '90 مقعدًا'], ['الدفع', 'نقدًا']], route: '/cafeteria', action: 'تصفح القائمة', at: [-28, 7.5, 17], view: [-14, 14, 50] },
  { id: 'admin', name: 'مبنى الإدارة', icon: 'Landmark', text: 'التسجيل وشؤون الطلبة وشباك المالية، حيث تُدفع الرسوم ويُسلَّم الوصل.', hours: [8, 14], facts: [['الطوابق', '4 طوابق'], ['شباك المالية', 'الطابق الأرضي']], route: '/activation', action: 'حالة التفعيل', at: [-28, 17.5, -37], view: [-8, 34, 8] },
]
