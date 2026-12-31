import { useState, type ReactNode } from 'react'
import { Art, type ArtId } from '../../components/Art'
import { Icon, type IconName } from '../../components/Icon'
import { Qr } from '../../components/Qr'
import { ThemeBtn } from '../../components/Shell'
import { Badge, Btn, Steps } from '../../components/ui'
import { ORDER_STEPS } from '../../data/catalog'
import { ACTIVATION_FEE } from '../../data/finance'
import { entryPass } from '../../lib/hash'
import { iqd } from '../../lib/format'
import { useMe } from '../../store'
import { finishOnboarding } from '../../store/actions'
import { toast } from '../../store/toast'

type StepProps = { done: () => void; isDone: boolean }

function PassStep({ done, isDone }: StepProps) {
  const me = useMe()
  return (
    <div className="ob-play">
      <div className={`ob-qr ${isDone ? '' : 'blur'}`}><Qr value={entryPass(me.uid, Date.now()).payload} label="رمز دخول تجريبي" /></div>
      <Btn kind={isDone ? 'soft' : 'main'} icon="QrCode" onClick={() => { done(); toast('ظهر رمز الدخول', 'يتغير الرمز كل 30 ثانية.') }}>{isDone ? 'الرمز ظاهر' : 'أظهر رمز الدخول'}</Btn>
    </div>
  )
}
function FeeStep({ done, isDone }: StepProps) {
  const [wrong, setWrong] = useState(false)
  return (
    <div className="ob-play">
      <p className="ob-q">أين تدفع رسم التفعيل البالغ {iqd(ACTIVATION_FEE)}؟</p>
      <div className="ob-choices">
        <button type="button" className={wrong ? 'no' : ''} onClick={() => { setWrong(true); toast('ليس داخل التطبيق', 'لا توجد بوابة دفع في المنظومة.', 'warn') }}><Icon name="Wallet" size={26} />داخل التطبيق</button>
        <button type="button" className={isDone ? 'yes' : ''} onClick={() => { done(); toast('صحيح', 'تدفع عند الشباك ثم تُدخل رقم الوصل هنا.') }}><Icon name="Landmark" size={26} />عند شباك المالية</button>
      </div>
    </div>
  )
}
function PickupStep({ done, isDone }: StepProps) {
  const [at, setAt] = useState(isDone ? 3 : -1)
  const labels = ['أرسل طلبًا تجريبيًا', 'جهّز الطلب', 'ضعه عند الشباك', 'استلم وادفع نقدًا']
  const go = () => {
    const n = at + 1
    setAt(n)
    toast(ORDER_STEPS.market[n])
    if (n === 3) done()
  }
  return (
    <div className="ob-play">
      <Steps steps={ORDER_STEPS.market} at={at} />
      <Btn icon={at === 3 ? 'Check' : 'ShoppingBasket'} kind={at === 3 ? 'soft' : 'main'} disabled={at === 3} onClick={go}>{labels[at + 1] ?? 'اكتمل الطلب'}</Btn>
    </div>
  )
}
function AlertStep({ done, isDone }: StepProps) {
  return (
    <div className="ob-play">
      <div className="ob-alert">
        <Badge tone={isDone ? 'ok' : 'warn'} icon={isDone ? 'Check' : 'BellRing'}>{isDone ? 'سُجّلت قراءتك' : 'تنبيه جديد'}</Badge>
        <b>تغيير قاعة</b><span>انتقلت محاضرة الساعة 10:30 إلى المختبر 4.</span>
      </div>
      <Btn icon="Check" disabled={isDone} onClick={() => { done(); toast('سُجّلت قراءتك', 'يرى التدريسي عدد من قرأ التنبيه.') }}>قرأت التنبيه</Btn>
    </div>
  )
}
function PrivacyStep({ done, isDone }: StepProps) {
  const [who, setWho] = useState<string | null>(null)
  const [seen, setSeen] = useState<string[]>([])
  const people: [string, IconName, string, string][] = [
    ['أنت', 'UserRound', 'أقساطي', 'ظاهرة لك كاملة'],
    ['التدريسي', 'Presentation', 'أقساطك', 'مخفية عنه تمامًا'],
    ['موظف الشباك', 'ShoppingBasket', 'طلبك', 'يرى الاسم ومحتوى الطلب فقط'],
  ]
  const cur = people.find((p) => p[0] === who)
  const pick = (n: string) => {
    setWho(n)
    const s = seen.includes(n) ? seen : [...seen, n]
    setSeen(s)
    if (s.length === 3 && !isDone) { done(); toast('فهمت كيف تُعزل الحسابات') }
  }
  return (
    <div className="ob-play">
      <p className="ob-q">اضغط على كل شخص لترى ما يصله عنك.</p>
      <div className="ob-choices three">{people.map(([n, ic]) => <button key={n} type="button" className={seen.includes(n) || isDone ? 'yes' : ''} aria-pressed={who === n} onClick={() => pick(n)}><Icon name={ic} size={26} />{n}</button>)}</div>
      <div className="ob-seen" aria-live="polite">{cur ? <><Icon name={cur[3].startsWith('مخفية') ? 'EyeOff' : 'Eye'} />{cur[2]}: <b>{cur[3]}</b></> : 'لم تختر أحدًا بعد'}</div>
    </div>
  )
}

const STEPS: { art: ArtId; title: string; text: string; C: (p: StepProps) => ReactNode }[] = [
  { art: 'idcard', title: 'هويتك لدخول الحرم فقط', text: 'أظهر الرمز عند البوابة. لا تحمل الهوية رصيدًا ولا محفظة ولا أي وسيلة دفع.', C: PassStep },
  { art: 'coins', title: 'التفعيل مرة كل عام دراسي', text: 'الرسم يُدفع خارج التطبيق، ثم تُدخل رقم الوصل وتتابع الحالة هنا.', C: FeeStep },
  { art: 'basket', title: 'طلبك في كيس قبل أن تصل', text: 'جرّب دورة شباك الطلبات السريعة من الإرسال إلى الاستلام.', C: PickupStep },
  { art: 'bell', title: 'التنبيه لا يضيع', text: 'كل تنبيه يحتاج تأكيد قراءة، حتى تعرف الجامعة أنه وصلك.', C: AlertStep },
  { art: 'keys', title: 'حسابك معزول عن غيرك', text: 'كل دور يرى ما يحتاجه لعمله فقط، وكل اطلاع مسجَّل.', C: PrivacyStep },
]

export function Onboarding() {
  const me = useMe()
  const [i, setI] = useState(0)
  const [done, setDone] = useState<Record<number, boolean>>({})
  const s = STEPS[i]
  const last = i === STEPS.length - 1
  return (
    <div className="welcome ob">
      <div className="amb" aria-hidden="true"><i /><i /><i /><i /></div>
      <header><b>أهلًا {me.name.split(' ')[0]}</b><div className="row"><Btn size="sm" kind="line" onClick={() => finishOnboarding(true)}>تخطي الكل</Btn><ThemeBtn /></div></header>
      <section className="ob-card" aria-label="الجولة التعريفية">
        <div className="ob-bar" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={i + 1} aria-label="تقدم الجولة">{STEPS.map((_, k) => <i key={k} className={done[k] ? 'on' : k === i ? 'cur' : ''} />)}</div>
        <div key={i} className="ob-body">
          <div className="who"><Art id={s.art} size={84} /><div><h1>{s.title}</h1></div></div>
          <p>{s.text}</p>
          <s.C done={() => setDone((d) => ({ ...d, [i]: true }))} isDone={!!done[i]} />
        </div>
        <div className="row spread">
          <Btn kind="line" disabled={i === 0} onClick={() => setI(i - 1)}>السابق</Btn>
          <Btn kind={done[i] ? 'main' : 'soft'} onClick={() => (last ? finishOnboarding() : setI(i + 1))}>{last ? 'ادخل إلى لوحتك' : done[i] ? 'التالي' : 'تخطي هذه الخطوة'}</Btn>
        </div>
      </section>
    </div>
  )
}
