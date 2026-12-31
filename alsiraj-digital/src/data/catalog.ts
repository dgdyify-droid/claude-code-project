import type { Desk } from '../access/types'

export interface Item { id: string; desk: Desk; name: string; note: string; price: number; cat: string; icon: string }

const m = (id: string, name: string, note: string, price: number, cat: string, icon: string): Item => ({ id: `m-${id}`, desk: 'market', name, note, price, cat, icon })
const l = (id: string, name: string, note: string, price: number, cat: string, icon: string): Item => ({ id: `l-${id}`, desk: 'library', name, note, price, cat, icon })
const c = (id: string, name: string, note: string, price: number, cat: string, icon: string): Item => ({ id: `c-${id}`, desk: 'cafeteria', name, note, price, cat, icon })

export const CATALOG: Item[] = [
  m('water', 'ماء معدني', 'قنينة 500 مل', 250, 'مشروبات', 'GlassWater'),
  m('juice', 'عصير برتقال', 'علبة 330 مل', 750, 'مشروبات', 'CupSoda'),
  m('milk', 'حليب بالشوكولاتة', 'علبة 200 مل', 500, 'مشروبات', 'Milk'),
  m('chips', 'بطاطا مقرمشة', 'كيس متوسط', 500, 'وجبات خفيفة', 'Popcorn'),
  m('cookie', 'بسكويت محشو', '6 قطع', 750, 'وجبات خفيفة', 'Cookie'),
  m('nuts', 'مكسرات مشكلة', '100 غرام', 1500, 'وجبات خفيفة', 'Nut'),
  m('note', 'دفتر جامعي', '100 ورقة مسطرة', 2000, 'قرطاسية', 'NotebookPen'),
  m('pens', 'أقلام حبر جاف', 'طقم 4 ألوان', 1250, 'قرطاسية', 'PenLine'),
  m('calc', 'حاسبة علمية', '240 دالة', 15000, 'قرطاسية', 'Calculator'),
  m('usb', 'ذاكرة USB', '32 غيغابايت', 8000, 'إلكترونيات', 'Usb'),
  m('cable', 'سلك شحن Type-C', 'طول متر', 5000, 'إلكترونيات', 'Cable'),
  m('tissue', 'مناديل جيب', '3 عبوات', 500, 'عناية شخصية', 'Layers'),

  l('net', 'ملزمة أمن الشبكات', 'هندسة تقنيات الحاسوب، المنتهية', 6000, 'ملازم', 'FileText'),
  l('os', 'ملزمة نظم التشغيل', 'هندسة تقنيات الحاسوب، الثالثة', 5500, 'ملازم', 'FileText'),
  l('civil', 'شرح القانون المدني', 'القانون، الثانية', 9000, 'كتب', 'Book'),
  l('hema', 'أساسيات أمراض الدم', 'المختبرات الطبية، الأولى', 12000, 'كتب', 'Book'),
  l('mkt', 'مبادئ التسويق', 'إدارة الأعمال، الثالثة', 8500, 'كتب', 'Book'),
  l('eng', 'مهارات الكتابة الأكاديمية', 'اللغة الإنكليزية، كل المراحل', 7000, 'كتب', 'Book'),
  l('print', 'طباعة بحث', 'حتى 50 صفحة مع تجليد حلزوني', 3500, 'خدمات طباعة', 'Printer'),
  l('poster', 'بوستر مشروع تخرج', 'قياس A1 ملوّن', 10000, 'خدمات طباعة', 'Image'),

  c('shaw', 'شاورما دجاج', 'صمون حجري مع مخلل', 3000, 'وجبات', 'Sandwich'),
  c('falafel', 'لفة فلافل', 'مع عمبة وسلطة', 1500, 'وجبات', 'Sandwich'),
  c('rice', 'رز ومرق اليوم', 'مع خبز وسلطة', 4000, 'وجبات', 'Soup'),
  c('salad', 'سلطة موسمية', 'صحن متوسط', 2000, 'وجبات', 'Salad'),
  c('tea', 'شاي عراقي', 'استكان', 250, 'مشروبات ساخنة', 'Coffee'),
  c('coffee', 'قهوة تركية', 'فنجان', 1000, 'مشروبات ساخنة', 'Coffee'),
  c('latte', 'لاتيه', 'كوب متوسط', 2500, 'مشروبات ساخنة', 'CupSoda'),
  c('kleicha', 'كليجة بالتمر', '3 قطع', 1000, 'حلويات', 'Croissant'),
  c('cake', 'كيك الشوكولاتة', 'قطعة', 2000, 'حلويات', 'CakeSlice'),
]
export const itemById = (id: string) => CATALOG.find((i) => i.id === id)
export const itemsFor = (desk: Desk) => CATALOG.filter((i) => i.desk === desk)

export type OrderStatus = 0 | 1 | 2 | 3
export const ORDER_STEPS: Record<Desk, [string, string, string, string]> = {
  market: ['أُرسل الطلب', 'قيد التجهيز', 'جاهز في كيس عند شباك الطلبات السريعة', 'استُلم ودُفع نقدًا'],
  library: ['أُرسل الطلب', 'قيد التجهيز', 'جاهز للاستلام من المكتبة', 'استُلم ودُفع نقدًا'],
  cafeteria: ['أُرسل الطلب', 'قيد التحضير', 'جاهز عند كاونتر الكافتيريا', 'استُلم ودُفع نقدًا'],
}
export const DESK_COPY: Record<Desk, { title: string; sub: string; pickup: string; tell: string }> = {
  market: { title: 'شباك الطلبات السريعة', sub: 'اطلب من السوبرماركت، ويجهَّز طلبك في كيس قبل وصولك.', pickup: 'شباك الطلبات السريعة', tell: 'اذكر اسمك عند الشباك، استلم الكيس، وادفع نقدًا.' },
  library: { title: 'المكتبة الجامعية', sub: 'احجز الكتب والملازم وخدمات الطباعة، ويصلك إشعار عند الجاهزية.', pickup: 'مكتب إعارة المكتبة', tell: 'اذكر اسمك عند مكتب الإعارة وادفع نقدًا.' },
  cafeteria: { title: 'الكافتيريا', sub: 'اطلب قبل انتهاء المحاضرة وتجاوز طابور الاستراحة.', pickup: 'كاونتر الكافتيريا', tell: 'اذكر اسمك عند الكاونتر وادفع نقدًا.' },
}

export interface Order { id: string; no: number; desk: Desk; accountId?: string; name: string; lines: { id: string; qty: number }[]; total: number; slot: string; note: string; status: OrderStatus; at: number; times: (number | undefined)[] }
export const lineTotal = (lines: Order['lines']) => lines.reduce((a, x) => a + (itemById(x.id)?.price ?? 0) * x.qty, 0)

export function seedOrders(now: number): Order[] {
  const mk = (no: number, desk: Desk, name: string, lines: [string, number][], status: OrderStatus, min: number, accountId?: string): Order => {
    const at = now - min * 60_000
    const ls = lines.map(([id, qty]) => ({ id, qty }))
    return { id: `o${no}`, no, desk, name, accountId, lines: ls, total: lineTotal(ls), slot: 'خلال 15 دقيقة', note: '', status, at, times: [0, 1, 2, 3].map((s) => (s <= status ? at + s * 4 * 60_000 : undefined)) }
  }
  return [
    mk(214, 'market', 'زينب عمر فاضل', [['m-note', 1], ['m-pens', 1], ['m-water', 2]], 2, 22, 's2'),
    mk(215, 'market', 'كرار ليث محسن', [['m-juice', 2], ['m-cookie', 1]], 1, 14),
    mk(216, 'market', 'سارة مؤيد طه', [['m-usb', 1]], 0, 6),
    mk(217, 'market', 'مصطفى أحمد خلف', [['m-chips', 1], ['m-milk', 2]], 3, 190, 's3'),
    mk(88, 'library', 'نور ياسين محمود', [['l-net', 1]], 2, 95, 'g4'),
    mk(89, 'library', 'تبارك سمير عادل', [['l-print', 2]], 1, 40),
    mk(90, 'library', 'علي ماجد شاكر', [['l-hema', 1]], 0, 12),
    mk(341, 'cafeteria', 'سجاد كريم عبد الله', [['c-falafel', 1], ['c-tea', 1]], 1, 9, 's1'),
    mk(342, 'cafeteria', 'رسل باسم كامل', [['c-latte', 2]], 0, 4),
    mk(340, 'cafeteria', 'حمزة عدنان صالح', [['c-shaw', 2]], 2, 18),
  ]
}
