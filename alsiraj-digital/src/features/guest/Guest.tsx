import { useEffect, useState } from 'react'
import { Icon, type IconName } from '../../components/Icon'
import { Photo, type PhotoId } from '../../components/Photo'
import { Btn, Callout, Card, Chips, Facts, Link, Page, Sec, Sheet } from '../../components/ui'
import { isGuest } from '../../access/types'
import { SPOTS } from '../../data/campus'
import { COLLEGES, DEPARTMENTS, deptOf, type Dept } from '../../data/departments'
import { count, iqd, num } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe } from '../../store'
import { signOut } from '../../store/actions'
import { openDept, setDept, useDept } from './openDept'

const FEATURES: [IconName, string, string][] = [
  ['QrCode', 'هوية دخول رقمية', 'رمز متغيّر عند البوابة'], ['ShoppingBasket', 'سوق داخل الحرم', 'اطلب واستلم الكيس جاهزًا'], ['LibraryBig', 'مكتبة وطباعة', 'كتب وملازم بطلب مسبق'], ['UtensilsCrossed', 'كافتيريا', 'وجبتك جاهزة وقت الاستراحة'],
  ['MessagesSquare', 'قروب لكل قسم', 'تبليغات الدكتور في مكان واحد'], ['CalendarDays', 'أقساط واضحة', 'أربع دفعات مع تذكير'], ['PackageSearch', 'مفقودات وموجودات', 'بلاغ سريع يعيد غرضك'], ['GraduationCap', 'خدمات التخرج', 'صور وإجراءات وبطاقة خريج'],
]
const COLLEGE_PHOTO: Record<string, PhotoId> = { [COLLEGES[0]]: 'east', [COLLEGES[1]]: 'lab', [COLLEGES[2]]: 'law' }

export function GuestHome() {
  return (
    <>
      <section className="hero">
        <Photo id="hero" alt="منظر عام لحرم الجامعة" />
        <h1>جامعة السراج الأهلية</h1>
        <p>جامعة أهلية في الفلوجة، تأسست سنة 2024.</p>
        <div className="row"><Btn icon="Building2" onClick={() => navigate('/tour')}>تجوّل في الحرم</Btn><Btn kind="soft" onClick={() => navigate('/departments')}>الأقسام والأقساط</Btn></div>
      </section>
      <Sec title="الكليات" count={COLLEGES.length} action={<Link to="/departments" className="quiet">كل الأقسام</Link>}>
        <div className="shots">
          {COLLEGES.map((c) => {
            const list = DEPARTMENTS.filter((d) => d.college === c)
            return (
              <button key={c} type="button" className="shot-card" onClick={() => { list.length === 1 ? openDept(list[0].name) : (setDept(null), navigate('/departments')) }}>
                <Photo id={COLLEGE_PHOTO[c]} /><span className="tag">من معدل {list[0].average}</span>
                <b>{c}</b><span>{count(list.length, 'قسم واحد', 'قسمان', 'أقسام', 'قسمًا')}</span>
              </button>
            )
          })}
        </div>
      </Sec>
      <Sec title="ما يحصل عليه الطالب">
        <Card><ul className="feats">{FEATURES.map(([icon, t, s]) => <li key={t}><Icon name={icon} size={26} /><b>{t}</b><span>{s}</span></li>)}</ul></Card>
      </Sec>
      <Card>
        <p className="sub">التقديم الرسمي يكون عبر بوابة وزارة التعليم العالي والبحث العلمي. هذا التطبيق للتعريف ولخدمات الطلبة بعد القبول.</p>
        <Btn icon="UserPlus" onClick={signOut}>قُبلت في الجامعة؟ أنشئ حسابك</Btn>
      </Card>
    </>
  )
}

const RATES = [0, 2, 4, 5]
function DeptSheet({ d }: { d: Dept }) {
  const me = useMe()
  const [rate, setRate] = useState(0)
  const total = d.fee * (1 - rate / 100)
  const spot = SPOTS.find((s) => s.building === d.building)!
  return (
    <Sheet title={d.name} onClose={() => setDept(null)}>
      <Photo id={d.building} alt={spot.name} className="big-shot" />
      <p>{d.about}</p>
      <Facts rows={[['الكلية', d.college], ['مدة الدراسة', count(d.years, 'سنة', 'سنتان', 'سنوات', 'سنة')], ['أدنى معدل للتقديم', `${d.average}، والقبول تنافسي`], ['المكان في الحرم', `${spot.name} (مبدئي)`]]} />
      <div className="stack-s"><h3>ماذا تدرس</h3><ul className="tags">{d.learn.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <div className="stack-s"><h3>أين تعمل بعد التخرج</h3><ul className="tags">{d.work.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <Card>
        <div className="row spread"><h3>القسط السنوي</h3><span className="badge t-warn"><Icon name="Info" size={14} />مبلغ تجريبي</span></div>
        <div className="fee"><strong>{iqd(total)}</strong>{rate > 0 && <span>وفّرت {iqd(d.fee - total)}</span>}</div>
        <Chips label="خصم رمز الإحالة" value={rate} onChange={setRate} options={RATES.map((r) => ({ value: r, label: r ? `خصم ${r}%` : 'بلا خصم' }))} />
        <ol className="plan">{['عند التسجيل', 'الشهر 3', 'الشهر 5', 'الشهر 7'].map((w, i) => <li key={w}><small>الدفعة {i + 1}</small><b>{num(total / 4)}</b><small>{w}</small></li>)}</ol>
        <p className="muted">الأقساط الرسمية لم تُنشر على موقع الجامعة. راجع الشؤون المالية للمبلغ المعتمد.</p>
      </Card>
      <div className="row"><Btn kind="soft" icon="Building2" onClick={() => { setDept(null); navigate('/tour') }}>شاهد الحرم</Btn>{isGuest(me) && <Btn icon="UserPlus" onClick={() => { setDept(null); signOut() }}>أنشئ حساب طالب</Btn>}</div>
    </Sheet>
  )
}

export function DepartmentsPage() {
  const [college, setCollege] = useState<string>('الكل')
  const open = deptOf(useDept((s) => s.name) ?? undefined)
  useEffect(() => () => setDept(null), [])
  const list = DEPARTMENTS.filter((d) => college === 'الكل' || d.college === college)
  return (
    <Page title="الأقسام والأقساط" sub="اضغط القسم لترى ما تدرسه فيه وتقسيم القسط.">
      <Chips slide label="الكلية" value={college} onChange={setCollege} options={['الكل', ...COLLEGES].map((c) => ({ value: c, label: c.replace('كلية ', '') }))} />
      <Callout>مبالغ الأقساط هنا تجريبية للعرض، وليست أسعار الجامعة الرسمية.</Callout>
      <div className="depts">
        {list.map((d) => (
          <button key={d.name} type="button" className="dept" onClick={() => setDept(d.name)} aria-haspopup="dialog">
            <span className="ico"><Icon name={d.icon} size={25} /></span><div><b>{d.short}</b><small>{count(d.years, 'سنة', 'سنتان', 'سنوات', 'سنة')}، معدل من {d.average}</small></div><strong>{iqd(d.fee)}<small>سنويًا، تجريبي</small></strong>
          </button>
        ))}
      </div>
      {open && <DeptSheet key={open.name} d={open} />}
    </Page>
  )
}
