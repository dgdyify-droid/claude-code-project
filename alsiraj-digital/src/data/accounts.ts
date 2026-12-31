import type { Account } from '../access/types'

export const DEPTS = [
  'هندسة تقنيات الحاسوب',
  'تقنيات المختبرات الطبية',
  'القانون',
  'إدارة الأعمال',
  'اللغة الإنكليزية',
] as const
const [CS, LAB, LAW, BIZ] = DEPTS

/** One isolated demo account per role and stage. All people and numbers are invented. */
export const DEMO_ACCOUNTS: Account[] = [
  { id: 's1', role: 'student', stage: 1, name: 'سجاد كريم عبد الله', title: 'طالب، المرحلة الأولى', dept: LAB, uid: 'SJ26-10417', phone: '0770 555 0117', shift: 'صباحي' },
  { id: 's2', role: 'student', stage: 2, name: 'زينب عمر فاضل', title: 'طالبة، المرحلة الثانية', dept: LAW, uid: 'SJ25-20288', phone: '0780 555 0128', shift: 'صباحي' },
  { id: 's3', role: 'student', stage: 3, name: 'مصطفى أحمد خلف', title: 'طالب، المرحلة الثالثة', dept: BIZ, uid: 'SJ24-30165', phone: '0750 555 0139', shift: 'مسائي' },
  { id: 'g4', role: 'senior', stage: 4, name: 'نور ياسين محمود', title: 'المرحلة المنتهية', dept: CS, uid: 'SJ23-40092', phone: '0770 555 0140', shift: 'صباحي' },
  { id: 'al', role: 'senior', stage: 4, alumni: true, name: 'عمر خالد إبراهيم', title: 'خريج', dept: CS, uid: 'SJ22-50031', phone: '0780 555 0151', shift: 'صباحي' },
  { id: 'fc', role: 'faculty', name: 'أ.م.د. حيدر سلمان داود', title: 'أستاذ مساعد', dept: CS, uid: 'SJF-0042', phone: '0770 555 0162' },
  { id: 'ex', role: 'executive', unit: 'executive', name: 'د. سعد عبد الرحمن', title: 'رئاسة الجامعة', uid: 'SJX-0001', phone: '0770 555 0173' },
  { id: 'fi', role: 'executive', unit: 'finance', name: 'رنا محمد علي', title: 'إدارة الشؤون المالية', uid: 'SJX-0007', phone: '0770 555 0174' },
  { id: 'mk', role: 'service', desk: 'market', name: 'حسين علاء', title: 'موظف السوبرماركت', uid: 'SJS-0101', phone: '0770 555 0185' },
  { id: 'lb', role: 'service', desk: 'library', name: 'هدى جمال', title: 'موظفة المكتبة', uid: 'SJS-0102', phone: '0770 555 0186' },
  { id: 'cf', role: 'service', desk: 'cafeteria', name: 'أحمد ناظم', title: 'موظف الكافتيريا', uid: 'SJS-0103', phone: '0770 555 0187' },
]

/** Options offered by the role switcher, in the five account groups of the brief. */
export const SWITCH_GROUPS: { role: Account['role']; label: string; note: string; options: { id: string; label: string }[] }[] = [
  { role: 'student', label: 'طالب', note: 'المراحل 1 إلى 3', options: [{ id: 's1', label: 'الأولى' }, { id: 's2', label: 'الثانية' }, { id: 's3', label: 'الثالثة' }] },
  { role: 'senior', label: 'طالب منتهٍ / خريج', note: 'المرحلة المنتهية وبطاقة الخريج', options: [{ id: 'g4', label: 'منتهٍ' }, { id: 'al', label: 'خريج' }] },
  { role: 'faculty', label: 'عضو هيئة تدريسية', note: 'المحاضرات والتنبيهات', options: [{ id: 'fc', label: 'تدريسي' }] },
  { role: 'executive', label: 'الإدارة التنفيذية والمالية', note: 'صلاحية عليا وسرية', options: [{ id: 'ex', label: 'التنفيذية' }, { id: 'fi', label: 'المالية' }] },
  { role: 'service', label: 'مكتب الخدمات', note: 'تجهيز الطلبات وتسليمها', options: [{ id: 'mk', label: 'السوبرماركت' }, { id: 'lb', label: 'المكتبة' }, { id: 'cf', label: 'الكافتيريا' }] },
]
