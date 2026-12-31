import { useEffect, useState } from 'react'
import { Art, type ArtId } from '../../components/Art'
import { Icon } from '../../components/Icon'
import { ModelView } from '../../components/ModelView'
import { Btn, Callout, Card, Chips, Facts, Page, Sheet } from '../../components/ui'
import { isGuest } from '../../access/types'
import { SPOTS } from '../../data/campus'
import { COLLEGES, DEPARTMENTS, deptOf, type Dept } from '../../data/departments'
import { count, iqd, num } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe } from '../../store'
import { signOut } from '../../store/actions'
import { openDept, setDept, useDept } from './openDept'

const FEATURES: [ArtId, string, string][] = [
  ['idcard', 'هوية دخول رقمية', 'رمز متغيّر عند البوابة'], ['basket', 'سوق داخل الحرم', 'اطلب واستلم الكيس جاهزًا'], ['books', 'مكتبة وطباعة', 'كتب وملازم بطلب مسبق'], ['burger', 'كافتيريا', 'وجبتك جاهزة وقت الاستراحة'],
  ['chat', 'قروب لكل قسم', 'تبليغات الدكتور في مكان واحد'], ['calendar', 'أقساط واضحة', 'أربع دفعات مع تذكير'], ['lost', 'مفقودات وموجودات', 'بلاغ سريع يعيد غرضك'], ['cap', 'خدمات التخرج', 'صور وإجراءات وبطاقة خريج'],
]

export function GuestHome() {
  return (
    <>
      <section className="card card-navy hero">
        <h1>جامعة السراج الأهلية</h1>
        <p className="sub">تعرّف على الحرم والأقسام والأقساط قبل أن تسجّل. جامعة أهلية في الفلوجة، تأسست سنة 2024.</p>
        <ModelView id="campus" label="مجسم مصغّر لمبنى الجامعة" />
        <div className="row"><Btn kind="gold" icon="Building2" onClick={() => navigate('/tour')}>تجوّل في الحرم</Btn><Btn kind="soft" icon="GraduationCap" onClick={() => navigate('/departments')}>الأقسام والأقساط</Btn></div>
      </section>
      <section className="stack">
        <h2>كليات الجامعة</h2>
        <div className="depts">
          {COLLEGES.map((c) => {
            const list = DEPARTMENTS.filter((d) => d.college === c)
            return <button key={c} type="button" className="dept" onClick={() => { list.length === 1 ? openDept(list[0].name) : (setDept(null), navigate('/departments')) }}><Art id={list[0].art} size={108} /><div><b>{c}</b><small>{list.map((d) => d.short).join('، ')}</small><small>{count(list.length, 'قسم واحد', 'قسمان', 'أقسام', 'قسمًا')}، معدل القبول من {list[0].average}</small></div></button>
          })}
        </div>
      </section>
      <section className="stack">
        <h2>ميزات تنتظرك كطالب</h2>
        <ul className="feats">{FEATURES.map(([art, t, s]) => <li key={t}><Art id={art} size={78} /><b>{t}</b><span>{s}</span></li>)}</ul>
      </section>
      <Card>
        <Callout>التقديم الرسمي يكون عبر بوابة وزارة التعليم العالي والبحث العلمي، والقبول تنافسي. هذا التطبيق للتعريف ولخدمات الطلبة بعد القبول.</Callout>
        <Btn icon="UserPlus" onClick={signOut}>صرت طالبًا؟ أنشئ حسابك</Btn>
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
      <ModelView id={d.art} label={`مجسم توضيحي لقسم ${d.name}`} />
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
    <Page title="الأقسام والأقساط" sub="اضغط أي قسم لترى مجسمه وما تدرسه فيه وتقسيم القسط.">
      <Chips slide label="الكلية" value={college} onChange={setCollege} options={['الكل', ...COLLEGES].map((c) => ({ value: c, label: c.replace('كلية ', '') }))} />
      <Callout tone="warn">مبالغ الأقساط هنا تجريبية للعرض، وليست أسعار الجامعة الرسمية.</Callout>
      <div className="depts">
        {list.map((d) => (
          <button key={d.name} type="button" className="dept" onClick={() => setDept(d.name)} aria-haspopup="dialog">
            <Art id={d.art} size={108} /><div><b>{d.name}</b><small>{count(d.years, 'سنة', 'سنتان', 'سنوات', 'سنة')}، معدل من {d.average}</small><strong>{iqd(d.fee)}</strong><small>سنويًا، تجريبي</small></div>
          </button>
        ))}
      </div>
      {open && <DeptSheet key={open.name} d={open} />}
    </Page>
  )
}
