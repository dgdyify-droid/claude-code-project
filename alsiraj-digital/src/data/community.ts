import type { Account, Stage } from '../access/types'
import { DAY } from '../lib/format'
import { DEPTS } from './accounts'

/* ---------- department group: lecturers post, students react ---------- */
export type PostKind = 'announce' | 'task' | 'file'
export const POST_KIND: Record<PostKind, string> = { announce: 'تبليغ', task: 'واجب', file: 'ملف' }
/** Siraj's moods, used as stickers and reactions. */
export type FaceId = 'f-ok' | 'f-love' | 'f-ask' | 'f-luck' | 'f-grad' | 'f-wow'
export interface Post { id: string; dept: string; stage?: Stage; kind: PostKind; body: string; from: string; fromId: string; at: number; pinned?: boolean; sticker?: FaceId; image?: string; file?: { name: string; size: number }; base: Partial<Record<FaceId, number>>; reacts: Record<string, FaceId>; seenBase: number; seenBy: string[] }
export const FACES: { id: FaceId; label: string }[] = [
  { id: 'f-ok', label: 'وصلت' }, { id: 'f-love', label: 'شكرًا' }, { id: 'f-ask', label: 'عندي سؤال' }, { id: 'f-luck', label: 'بالتوفيق' }, { id: 'f-grad', label: 'مبارك' }, { id: 'f-wow', label: 'مهم' },
]
export const postReaches = (p: Post, a: Account) => p.dept === a.dept && (a.role === 'faculty' || !p.stage || p.stage === a.stage)
export const seedPosts = (now: number): Post[] => {
  const h = 3_600_000
  const p = (id: string, dept: number, hours: number, kind: PostKind, body: string, extra: Partial<Post> = {}): Post => ({ id, dept: DEPTS[dept], kind, body, from: 'أ.م.د. حيدر سلمان داود', fromId: 'fc', at: now - hours * h, base: {}, reacts: {}, seenBase: 0, seenBy: [], ...extra })
  return [
    p('g1', 3, 74, 'announce', 'أهلًا بكم في قروب قسم تقنيات صناعة الأسنان. هنا تصل التبليغات الرسمية فقط، والنشر للتدريسيين.', { pinned: true, sticker: 'f-ok', base: { 'f-ok': 118, 'f-love': 43 }, seenBase: 231 }),
    p('g2', 3, 28, 'file', 'محاضرة هذا الأسبوع مع صور خطوات النحت.', { file: { name: 'محاضرة 6 - خطوات العمل.pdf', size: 2_640_000 }, base: { 'f-love': 61, 'f-ok': 22 }, seenBase: 187 }),
    p('g3', 3, 5, 'task', 'تجلبون عدّة النحت والشمع الأزرق يوم الأحد، والتقييم داخل المختبر.', { base: { 'f-ok': 74, 'f-ask': 5 }, seenBase: 142 }),
    p('g4', 1, 9, 'announce', 'الزيارة الميدانية لصالة العمليات يوم الثلاثاء الساعة 9:00، والتجمع عند البوابة الرئيسية.', { from: 'م.د. لمى ناظم كريم', fromId: 'x1', pinned: true, base: { 'f-ok': 96, 'f-wow': 12 }, seenBase: 204 }),
    p('g5', 1, 3, 'task', 'مراجعة فصل أجهزة التخدير قبل اختبار المختبر القادم.', { from: 'م.د. لمى ناظم كريم', fromId: 'x1', sticker: 'f-luck', base: { 'f-luck': 33 }, seenBase: 121 }),
    p('g8', 1, 50, 'file', 'ملخص الجرعات والأسماء العلمية. راجعوه قبل العملي.', { from: 'م.د. لمى ناظم كريم', fromId: 'x1', file: { name: 'ملخص أدوية التخدير.pdf', size: 1_180_000 }, base: { 'f-love': 74, 'f-ok': 19 }, seenBase: 133 }),
    p('g7', 4, 53, 'file', 'نموذج خطة المشروع. املؤوه قبل المناقشة.', { from: 'م.د. ليث عباس نوري', fromId: 'x2', file: { name: 'نموذج خطة مشروع.docx', size: 86_000 }, base: { 'f-ok': 51, 'f-ask': 7 }, seenBase: 117 }),
    p('g6', 4, 12, 'announce', 'مناقشة أفكار مشاريع ريادة الأعمال بعد محاضرة يوم الاثنين في قاعة 118.', { from: 'م.د. ليث عباس نوري', fromId: 'x2', base: { 'f-ok': 48 }, seenBase: 109 }),
  ]
}

/* ---------- lost and found ---------- */
export const LOST_CATS: { id: string; label: string; icon: string }[] = [
  { id: 'card', label: 'هوية أو بطاقة', icon: 'IdCard' }, { id: 'device', label: 'جهاز', icon: 'Headphones' }, { id: 'bag', label: 'حقيبة', icon: 'Backpack' }, { id: 'keys', label: 'مفاتيح', icon: 'KeyRound' }, { id: 'book', label: 'كتاب أو دفتر', icon: 'Book' }, { id: 'other', label: 'غير ذلك', icon: 'PackageSearch' },
]
export const LOST_PLACES = ['المبنى الرئيسي', 'المبنى الشرقي', 'المبنى الغربي', 'مبنى الإدارة والاقتصاد', 'المكتبة', 'السوق والكافتيريا', 'ساحة النافورة', 'الملعب', 'موقف السيارات']
export interface LostItem { id: string; type: 'lost' | 'found'; title: string; cat: string; place: string; note: string; at: number; by?: string; image?: string; status: 'open' | 'claimed' | 'returned'; claim?: { by: string; mark: string; at: number } }
export const seedLost = (now: number): LostItem[] => [
  { id: 'L1', type: 'found', title: 'سماعات لاسلكية بيضاء', cat: 'device', place: 'المكتبة', note: 'وُجدت على طاولة المطالعة وسُلّمت إلى مكتب الأمانات.', at: now - 5 * 3_600_000, by: 'g4', status: 'open' },
  { id: 'L2', type: 'lost', title: 'مفتاح سيارة مع علاقة جلدية', cat: 'keys', place: 'موقف السيارات', note: 'سقط بين الموقف والمبنى الشرقي صباحًا.', at: now - 8 * 3_600_000, by: 's3', status: 'open' },
  { id: 'L3', type: 'found', title: 'دفتر محاضرات أزرق', cat: 'book', place: 'المبنى الغربي', note: 'فيه ملاحظات مادة المواد السنية.', at: now - DAY, by: 'fc', status: 'open' },
  { id: 'L4', type: 'found', title: 'حقيبة ظهر رمادية', cat: 'bag', place: 'السوق والكافتيريا', note: 'استلمها صاحبها من مكتب الأمانات.', at: now - 3 * DAY, status: 'returned' },
  { id: 'L5', type: 'lost', title: 'هوية جامعية', cat: 'card', place: 'ساحة النافورة', note: 'هوية المرحلة الأولى داخل حافظة شفافة.', at: now - 2 * DAY, status: 'open' },
]
/** Open reports of the opposite type with the same category: the likely match shown to the reporter. */
export const matchesFor = (item: Pick<LostItem, 'type' | 'cat' | 'id'>, all: LostItem[]) => all.filter((x) => x.id !== item.id && x.type !== item.type && x.cat === item.cat && x.status === 'open')

/* ---------- notices from the administration to one student ---------- */
export type DirectKind = 'urgent' | 'reminder' | 'info' | 'congrats'
export const DIRECT_KIND: Record<DirectKind, { label: string; hint: string; icon: string; title: string; body: string }> = {
  urgent: { label: 'عاجل', hint: 'يملأ الشاشة ولا يُغلق قبل تأكيد الاطلاع', icon: 'Siren', title: 'مراجعة عاجلة', body: 'يرجى مراجعة شؤون الطلبة اليوم قبل الساعة 1:00 ظهرًا لإكمال ملفك.' },
  reminder: { label: 'تذكير', hint: 'بطاقة كحلية تنزل من الأعلى', icon: 'Clock', title: 'تذكير بوثيقة ناقصة', body: 'بقيت صورة هوية الأحوال ضمن ملف التسجيل. سلّمها خلال هذا الأسبوع.' },
  info: { label: 'إشعار', hint: 'بطاقة سماوية هادئة', icon: 'Info', title: 'هويتك الجامعية جاهزة', body: 'يمكنك استلام النسخة المطبوعة من شعبة التسجيل في المبنى الرئيسي.' },
  congrats: { label: 'تهنئة', hint: 'تملأ الشاشة ومعها سراج', icon: 'Award', title: 'مبارك تفوقك', body: 'حصلت على المركز الأول في قسمك لهذا الفصل. نفتخر بك.' },
}
export interface Direct { id: string; to: string; toName: string; kind: DirectKind; title: string; body: string; from: string; at: number; shownAt?: number; ackAt?: number }
export interface DirectoryRow { id: string; name: string; dept: string; stage: Stage; uid: string }
/** Extra names so that searching for one student is realistic. They have no account in the prototype. */
export const DIRECTORY: DirectoryRow[] = ([
  ['كرار ليث محسن', 0, 2, 'SJ25-20431'], ['سارة مؤيد طه', 2, 1, 'SJ26-10582'], ['تبارك سمير عادل', 6, 3, 'SJ24-30214'], ['علي ماجد شاكر', 0, 1, 'SJ26-10077'], ['رسل باسم كامل', 5, 2, 'SJ25-20119'],
  ['حمزة عدنان صالح', 1, 4, 'SJ23-40155'], ['مريم سعدون حمد', 1, 1, 'SJ26-10260'], ['يوسف رعد جبار', 2, 4, 'SJ23-40071'], ['آية نبيل حسن', 3, 2, 'SJ25-20390'], ['عبد الله فراس نوري', 4, 1, 'SJ26-10644'],
] as [string, number, Stage, string][]).map(([name, d, stage, uid]) => ({ id: uid, name, dept: DEPTS[d], stage, uid }))
