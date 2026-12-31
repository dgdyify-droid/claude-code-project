import { DEPTS } from './accounts'
import { DAY } from '../lib/format'
import type { Account, Stage } from '../access/types'

/** Four courses per stage, per department. */
export const COURSES: Record<string, [string[], string[], string[], string[]]> = {
  [DEPTS[0]]: [
    ['أساسيات الحاسوب', 'الرياضيات 1', 'الدوائر الكهربائية', 'مبادئ البرمجة'],
    ['البرمجة المتقدمة', 'الأنظمة الرقمية', 'هياكل البيانات', 'الرياضيات 2'],
    ['نظم التشغيل', 'قواعد البيانات', 'معالجات دقيقة', 'شبكات الحاسوب'],
    ['أمن الشبكات', 'الذكاء الاصطناعي', 'الأنظمة المدمجة', 'مشروع التخرج'],
  ],
  [DEPTS[1]]: [
    ['الكيمياء العامة', 'علم الأحياء', 'أمراض الدم 1', 'السلامة المختبرية'],
    ['الكيمياء الحياتية', 'الأحياء المجهرية', 'الأنسجة', 'الفسلجة'],
    ['الطفيليات', 'المناعة', 'الكيمياء السريرية', 'أمراض الدم 2'],
    ['الفيروسات', 'بنك الدم', 'الأحياء الجزيئية', 'مشروع التخرج'],
  ],
  [DEPTS[2]]: [
    ['المدخل لدراسة القانون', 'القانون الدستوري', 'تاريخ القانون', 'علم الإجرام'],
    ['القانون المدني 1', 'القانون الإداري', 'قانون العقوبات العام', 'المالية العامة'],
    ['العقود المسماة', 'المرافعات المدنية', 'القانون التجاري', 'القانون الدولي العام'],
    ['أصول المحاكمات الجزائية', 'قانون التنفيذ', 'القانون الدولي الخاص', 'بحث التخرج'],
  ],
  [DEPTS[3]]: [
    ['مبادئ الإدارة', 'مبادئ المحاسبة', 'الاقتصاد الجزئي', 'الرياضيات للأعمال'],
    ['إدارة الموارد البشرية', 'محاسبة التكاليف', 'الإحصاء', 'السلوك التنظيمي'],
    ['إدارة التسويق', 'الإدارة المالية', 'إدارة العمليات', 'بحوث العمليات'],
    ['الإدارة الاستراتيجية', 'ريادة الأعمال', 'نظم المعلومات الإدارية', 'بحث التخرج'],
  ],
  [DEPTS[4]]: [
    ['القواعد', 'الصوتيات', 'الاستيعاب', 'المحادثة'],
    ['الشعر الإنكليزي', 'الكتابة الأكاديمية', 'القواعد المتقدمة', 'المسرح'],
    ['علم اللغة', 'الرواية', 'الترجمة', 'طرائق التدريس'],
    ['الترجمة المتخصصة', 'الأدب الحديث', 'النقد الأدبي', 'بحث التخرج'],
  ],
}
const ROOMS = ['قاعة 104', 'قاعة 210', 'مختبر 2', 'القاعة الكبرى']
const SLOTS = ['8:30', '10:30', '12:30']

export interface Lecture { course: string; time: string; room: string; dept: string; stage: Stage }

/** Sunday to Thursday. Friday and Saturday roll forward to Sunday. */
export function teachingDay(now = Date.now()) {
  let t = now
  while ([5, 6].includes(new Date(t).getDay())) t += DAY
  return t
}
export function lecturesFor(dept: string, stage: Stage, at: number): Lecture[] {
  const list = COURSES[dept]?.[stage - 1] ?? COURSES[DEPTS[0]][stage - 1]
  const d = new Date(at).getDay()
  if (d > 4) return []
  return SLOTS.slice(0, d % 2 ? 2 : 3).map((time, i) => {
    const k = (d + i) % 4
    return { course: list[k], time, room: ROOMS[(k + stage) % 4], dept, stage }
  })
}
export const FACULTY_COURSES: { course: string; dept: string; stage: Stage }[] = [
  { course: 'أمن الشبكات', dept: DEPTS[0], stage: 4 },
  { course: 'نظم التشغيل', dept: DEPTS[0], stage: 3 },
  { course: 'البرمجة المتقدمة', dept: DEPTS[0], stage: 2 },
]
export function facultyWeek(now: number) {
  const base = new Date(now)
  base.setDate(base.getDate() - base.getDay() + ([5, 6].includes(base.getDay()) ? 7 : 0))
  return [0, 1, 2, 3, 4].map((i) => {
    const at = base.getTime() + i * DAY
    const slots = FACULTY_COURSES.flatMap((c) => lecturesFor(c.dept, c.stage, at).filter((l) => l.course === c.course))
    // The lecturer cannot be in two rooms at once: move clashes to the next free slot.
    const used = new Set<string>()
    const list = slots.map((l) => {
      const time = used.has(l.time) ? [...SLOTS, '2:30'].find((s) => !used.has(s))! : l.time
      used.add(time)
      return { ...l, time }
    })
    return { at, list: list.sort((a, b) => [...SLOTS, '2:30'].indexOf(a.time) - [...SLOTS, '2:30'].indexOf(b.time)) }
  })
}

export function examsFor(dept: string, stage: Stage, now: number) {
  const list = COURSES[dept]?.[stage - 1] ?? []
  let t = teachingDay(now + 16 * DAY)
  return list.map((course, i) => {
    const row = { course, at: t, time: i % 2 ? '11:30' : '9:00', room: i % 2 ? 'القاعة الكبرى' : 'قاعة 210', length: 'ساعتان' }
    t = teachingDay(t + 2 * DAY)
    return row
  })
}

export type AlertKind = 'room' | 'delay' | 'cancel' | 'task' | 'notice'
export const ALERT_KIND: Record<AlertKind, string> = { room: 'تغيير قاعة', delay: 'تغيير موعد', cancel: 'إلغاء محاضرة', task: 'واجب أو اختبار', notice: 'إعلان قسم' }
export interface Alert { id: string; kind: AlertKind; title: string; body: string; from: string; fromId?: string; dept?: string; stage?: Stage; course?: string; room?: string; at: number; day?: number; readBase: number; readBy: string[] }

export const alertReaches = (al: Alert, a: Account) => (!al.dept || al.dept === a.dept) && (!al.stage || al.stage === a.stage)

export function seedAlerts(now: number): Alert[] {
  const h = 3_600_000
  const day = teachingDay(now)
  const first = (dept: string, stage: Stage) => lecturesFor(dept, stage, day)[0]
  const room = (id: string, dept: string, stage: Stage, to: string, mins: number, readBase: number): Alert => {
    const l = first(dept, stage)
    return { id, kind: 'room', title: `تغيير قاعة ${l.course}`, body: `تُنقل محاضرة ${l.course} الساعة ${l.time} من ${l.room} إلى ${to}.`, from: 'إدارة الجداول', dept, stage, course: l.course, room: to, day: new Date(day).setHours(0, 0, 0, 0), at: now - mins * 60_000, readBase, readBy: [] }
  }
  return [
    room('a1', DEPTS[1], 1, 'مختبر 4', 25, 97),
    room('a2', DEPTS[2], 2, 'قاعة 301', 48, 52),
    room('a3', DEPTS[3], 3, 'قاعة 118', 70, 41),
    { ...room('a4', DEPTS[0], 4, 'مختبر الشبكات', 35, 38) },
    { id: 'a5', kind: 'task', title: 'تسليم تقرير أمن الشبكات', body: 'آخر موعد لتسليم تقرير المختبر الثالث يوم الأربعاء، بصيغة مطبوعة.', from: 'أ.م.د. حيدر سلمان داود', fromId: 'fc', dept: DEPTS[0], stage: 4, course: 'أمن الشبكات', at: now - 21 * h, readBase: 59, readBy: [] },
    { id: 'a6', kind: 'notice', title: 'نشر جدول الامتحانات النهائية', body: 'أصبح جدول الامتحانات النهائية للفصل الأول متاحًا لجميع الأقسام. راجع القاعات والمواعيد قبل الامتحان بيوم.', from: 'اللجنة الامتحانية', at: now - 30 * h, readBase: 1121, readBy: [] },
  ]
}

export const CLEARANCE = [
  { id: 'library', label: 'براءة ذمة المكتبة', by: 'المكتبة الجامعية', type: 'براءة ذمة' },
  { id: 'labs', label: 'براءة ذمة المختبرات', by: 'إدارة المختبرات', type: 'براءة ذمة' },
  { id: 'finance', label: 'براءة الذمة المالية', by: 'الشؤون المالية', type: 'براءة ذمة' },
  { id: 'docs', label: 'وثائق التخرج', by: 'شؤون الطلبة', type: 'وثائق' },
  { id: 'project', label: 'تأييد مناقشة المشروع', by: 'لجنة المناقشة', type: 'موافقة' },
  { id: 'head', label: 'موافقة رئيس القسم', by: 'رئاسة القسم', type: 'موافقة' },
] as const
export type ClearanceId = (typeof CLEARANCE)[number]['id']
export type ClearanceState = 'open' | 'waiting' | 'done'
