/**
 * Colleges, departments and admission averages follow the university's own site (uosj.edu.iq, read December 2026).
 * The site leaves its fee column empty, so every `fee` here is a placeholder until the finance office confirms it.
 */
export interface Dept { name: string; short: string; college: string; icon: string; years: number; average: number; fee: number; about: string; learn: string[]; work: string[]; building: 'east' | 'west' | 'law' }

const DENT = 'كلية طب الأسنان', TECH = 'كلية التقنيات الصحية والطبية', ECON = 'كلية الإدارة والاقتصاد'
export const COLLEGES = [DENT, TECH, ECON] as const

export const DEPARTMENTS: Dept[] = [
  { name: 'طب الأسنان', short: 'طب الأسنان', college: DENT, icon: 'Tooth', years: 5, average: 84.5, fee: 8_000_000, building: 'east', about: 'دراسة صحة الفم والأسنان من العلوم الأساسية إلى العمل السريري على المرضى.', learn: ['تشريح الأسنان', 'جراحة الفم', 'التقويم والتعويضات'], work: ['طبيب أسنان ممارس', 'عيادات ومراكز صحية', 'دراسات عليا'] },
  { name: 'تقنيات التخدير', short: 'التخدير', college: TECH, icon: 'HeartPulse', years: 4, average: 69.5, fee: 4_500_000, building: 'east', about: 'تحضير المريض وأجهزة التخدير ومراقبة العلامات الحيوية داخل صالة العمليات.', learn: ['أجهزة التخدير', 'أدوية التخدير', 'الإنعاش والعناية المركزة'], work: ['صالات العمليات', 'العناية المركزة', 'الطوارئ'] },
  { name: 'تقنيات الأشعة والسونار', short: 'الأشعة', college: TECH, icon: 'ScanLine', years: 4, average: 69.5, fee: 4_500_000, building: 'east', about: 'تصوير الجسم بالأشعة السينية والسونار والمقطعي والرنين، مع قواعد الوقاية من الإشعاع.', learn: ['فيزياء الأشعة', 'السونار السريري', 'المقطعي والرنين'], work: ['أقسام الأشعة', 'مراكز التصوير', 'شركات الأجهزة الطبية'] },
  { name: 'تقنيات صناعة الأسنان', short: 'صناعة الأسنان', college: TECH, icon: 'FlaskConical', years: 4, average: 69.5, fee: 4_000_000, building: 'west', about: 'تصميم الأطقم والتيجان والجسور وأجهزة التقويم وتصنيعها يدويًا ورقميًا.', learn: ['الأطقم الكاملة والجزئية', 'الخزف السني', 'التصميم الرقمي'], work: ['مختبرات الأسنان', 'مراكز التصنيع الرقمي', 'مشروع خاص'] },
  { name: 'إدارة الأعمال', short: 'إدارة الأعمال', college: ECON, icon: 'Briefcase', years: 4, average: 50, fee: 2_250_000, building: 'law', about: 'تخطيط المشاريع وقيادة الفرق والتسويق واتخاذ القرار داخل المؤسسات.', learn: ['الموارد البشرية', 'التسويق', 'ريادة الأعمال'], work: ['شركات ومصارف', 'إدارة المشاريع', 'مشروع خاص'] },
  { name: 'العلوم المالية والمصرفية', short: 'المالية والمصرفية', college: ECON, icon: 'Landmark', years: 4, average: 50, fee: 2_250_000, building: 'law', about: 'عمل المصارف والأسواق المالية وإدارة الائتمان والمخاطر.', learn: ['إدارة المصارف', 'الأسواق المالية', 'إدارة المخاطر'], work: ['المصارف', 'شركات التأمين والصيرفة', 'التحليل المالي'] },
  { name: 'المحاسبة', short: 'المحاسبة', college: ECON, icon: 'Calculator', years: 4, average: 50, fee: 2_500_000, building: 'law', about: 'تسجيل العمليات المالية وإعداد الحسابات الختامية والتكاليف والتدقيق.', learn: ['محاسبة التكاليف', 'المحاسبة الضريبية', 'التدقيق والرقابة'], work: ['مكاتب التدقيق', 'أقسام الحسابات', 'الدوائر الحكومية'] },
]
export const deptOf = (name?: string) => DEPARTMENTS.find((d) => d.name === name)
