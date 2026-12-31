import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isEnrolled, type Account } from '../access/types'
import { useMe, useStore } from '../store'
import { closeGuide, guideKey } from '../store/actions'
import { Art, type ArtId } from './Art'
import { Btn } from './ui'

interface Step { at?: string; art: ArtId; title: string; text: string }
const MORE: Step = { at: 'more', art: 'gear', title: 'كل الصفحات هنا', text: 'من «المزيد» تصل إلى بقية الصفحات والإعدادات، ومنها المفقودات والموجودات.' }
const BELL: Step = { at: 'bell', art: 'bell', title: 'إشعاراتك', text: 'كل ما يخصك يصل هنا. تنبيه الإدارة يظهر على شاشتك مباشرة بشكل يناسب أهميته.' }

/** Instructions per kind of account. Steps whose target is not on screen are left out. */
function stepsFor(a: Account): Step[] {
  if (a.role === 'guest') return [
    { art: 'siraj', title: 'أهلًا بك، أنا سراج', text: 'أعرّفك على الجامعة في ثلاث خطوات قصيرة. تقدر تتخطى الكل متى شئت.' },
    { at: '/tour', art: 'campus', title: 'تجوّل في الحرم', text: 'مجسم ثلاثي الأبعاد للجامعة. اسحب لتدور، وقرّب بإصبعين، واضغط أي مبنى.' },
    { at: '/departments', art: 'cap', title: 'الأقسام والأقساط', text: 'لكل قسم مجسم وشرح وتقسيم للقسط على أربع دفعات.' },
  ]
  if (a.alumni) return [
    { art: 'f-grad', title: `مبارك التخرج، ${a.name.split(' ')[0]}`, text: 'بقي لك من المنظومة ما يفيد الخريج فقط.' },
    { at: '/alumni-card', art: 'medal', title: 'بطاقة الخريج', text: 'بطاقتك الدائمة، تعرضها متى احتجتها.' },
    { at: '/referral', art: 'gift', title: 'رمز الخصم 5%', text: 'شارك رمزك ليحصل طالب جديد على خصم.' }, MORE,
  ]
  if (isEnrolled(a)) return [
    { art: 'siraj', title: `أهلًا ${a.name.split(' ')[0]}، أنا سراج`, text: 'أدلّك على أهم الأماكن في التطبيق خلال نصف دقيقة، أو تخطَّ الكل وابدأ فورًا.' },
    { at: '/id', art: 'idcard', title: 'هويتك للبوابة', text: 'افتح الرمز عند الدخول. يتغيّر كل 30 ثانية، ولا يحمل أي رصيد.' },
    { at: 'quick', art: 'basket', title: 'خدماتك بلمسة', text: 'اطلب من السوق أو الكافتيريا أو المكتبة، واستلم الكيس جاهزًا.' },
    { at: '/group', art: 'chat', title: 'قروب قسمك', text: 'تبليغات الدكتور وواجباته وملفاته تصل هنا، وتتفاعل معها بالملصقات.' },
    { at: '/tour', art: 'campus', title: 'الحرم الجامعي', text: 'مجسم للجامعة تعرف منه أين قاعتك وأين المكتبة.' }, BELL, MORE,
  ]
  if (a.role === 'faculty') return [
    { art: 'siraj', title: 'أهلًا دكتور', text: 'هذه أهم أدواتك مع طلبتك.' },
    { at: '/group', art: 'chat', title: 'قروب القسم', text: 'انشر تبليغًا أو واجبًا أو ملفًا، وتابع عدد من شاهده.' },
    { at: '/compose', art: 'megaphone', title: 'تنبيه سريع', text: 'لتغيير القاعة أو الموعد، مع تأكيد قراءة من الطلبة.' }, BELL, MORE,
  ]
  if (a.role === 'executive') return [
    { art: 'siraj', title: 'أهلًا بك', text: 'هذه أهم أدوات الإدارة.' },
    { at: '/notify', art: 'bell', title: 'تنبيه لطالب محدد', text: 'ابحث عن الطالب واختر نمط التنبيه، ويظهر على شاشته بالنمط نفسه.' },
    { at: '/receipts', art: 'clip', title: 'مطابقة الوصولات', text: 'طابق رقم الوصل مع سجل الشباك ليتفعّل الحساب.' },
    { at: '/vault', art: 'vault', title: 'خزنة صور التخرج', text: 'لا يراها غير الإدارة التنفيذية والمالية، ولا تُصرف إلا بتوقيعين.' }, MORE,
  ]
  return [
    { art: 'siraj', title: 'أهلًا بك', text: 'لوحتك لتجهيز الطلبات وتسليمها.' },
    { at: 'board', art: 'box', title: 'الطلبات', text: 'انقل الطلب من مرحلة إلى أخرى، ويصل الطالب إشعار عند الجاهزية.' },
    { at: '/stock', art: 'clip', title: 'توفر الأصناف', text: 'أوقف الصنف النافد حتى لا يُطلب.' }, MORE,
  ]
}
/** The same place can be marked in the bottom bar, the side menu and the page: use whichever is visible. */
const find = (at?: string) => (at ? [...document.querySelectorAll<HTMLElement>(`[data-tour~="${at}"]`)].find((e) => e.getClientRects().length > 0) : undefined)

export function Coach() {
  const me = useMe()
  const guided = useStore((s) => s.guided)
  const due = !guided.includes('*') && !guided.includes(guideKey(me))
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!due) return setReady(false)
    const t = setTimeout(() => setReady(true), 650)
    return () => clearTimeout(t)
  }, [due, me.id])
  return due && ready ? <Guide key={me.id} me={me} /> : null
}

function Guide({ me }: { me: Account }) {
  const ref = useRef<HTMLDialogElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [steps] = useState(() => stepsFor(me).filter((s) => !s.at || find(s.at)))
  const [i, setI] = useState(0)
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number; top: number } | null>(null)
  const s = steps[i]
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); d.querySelector<HTMLElement>('[data-next]')?.focus(); return () => d.close() }, [])
  useLayoutEffect(() => {
    const place = () => {
      const t = find(s.at), ch = card.current?.offsetHeight ?? 220
      const vh = innerHeight
      if (!t) return setBox({ x: innerWidth / 2, y: vh / 2, w: 0, h: 0, top: Math.max(20, (vh - ch) / 2) })
      const r = t.getBoundingClientRect(), p = 5
      setBox({ x: r.left - p, y: r.top - p, w: r.width + p * 2, h: r.height + p * 2, top: r.bottom + ch + 24 < vh ? r.bottom + 16 : Math.max(16, r.top - ch - 18) })
    }
    const t = find(s.at)
    if (t && !t.closest('.tabbar, .top, .side')) t.scrollIntoView({ block: 'center' })
    place()
    addEventListener('resize', place); addEventListener('scroll', place)
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place) }
  }, [s])
  const last = i === steps.length - 1
  return (
    <dialog ref={ref} className="coach" aria-label="تعليمات الاستخدام" onCancel={(e) => { e.preventDefault(); closeGuide(true) }}>
      <div className={`coach-hole ${box?.w ? '' : 'none'}`} style={box ? { left: box.x, top: box.y, width: box.w, height: box.h } : { left: '50%', top: '50%' }} />
      <div ref={card} className="coach-card" style={{ top: box?.top ?? '35%' }}>
        <div><Art id={s.art} size={82} className="bob" /><div aria-live="polite"><h2>{s.title}</h2><p>{s.text}</p></div></div>
        <div className="row spread">
          <div className="dots" role="img" aria-label={`الخطوة ${i + 1} من ${steps.length}`}>{steps.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</div>
          <div className="row">
            {!last && <Btn size="sm" kind="line" onClick={() => closeGuide(true)}>تخطي الكل</Btn>}
            <Btn size="sm" data-next="" onClick={() => (last ? closeGuide(false) : setI(i + 1))}>{last ? 'ابدأ' : 'التالي'}</Btn>
          </div>
        </div>
      </div>
    </dialog>
  )
}
