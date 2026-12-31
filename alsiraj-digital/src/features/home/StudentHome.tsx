import { Badge, Btn, Callout, Card, Empty, Link, Meter, Stat, type Tone } from '../../components/ui'
import { can, referralRate } from '../../access/permissions'
import { isFinal, STAGE_LABEL, type Account } from '../../access/types'
import { alertReaches, CLEARANCE, lecturesFor, teachingDay } from '../../data/academics'
import { ORDER_STEPS } from '../../data/catalog'
import { days, daysUntil, iqd, pct, weekday } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { ackInstallment, readAlert } from '../../store/actions'
import type { Activation, PhotoFile } from '../../store/state'
import { OfferRail } from '../growth/Offers'
import { Art, type ArtId } from '../../components/Art'
import { deptOf } from '../../data/departments'

export const ACT: Record<Activation['status'], [Tone, string]> = { active: ['ok', 'مفعّل'], review: ['info', 'قيد المطابقة'], pending: ['warn', 'بانتظار التفعيل'] }
export const PHOTO: Record<PhotoFile['status'], [Tone, string]> = { paid: ['ok', 'الرسم مؤكد'], review: ['info', 'قيد المطابقة'], unpaid: ['warn', 'بانتظار الوصل'] }
export const greeting = () => (new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير')

const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return (h < 7 ? h + 12 : h) * 60 + m }

/** The next lecture is the largest thing on a student's screen; the rest of the day sits under it. */
export function Today({ me }: { me: Account }) {
  const alerts = useStore((s) => s.alerts)
  const at = teachingDay()
  const now = new Date()
  const isToday = new Date(at).toDateString() === now.toDateString()
  const midnight = new Date(at).setHours(0, 0, 0, 0)
  const list = lecturesFor(me.dept!, me.stage!, at)
  const change = (course: string) => alerts.find((a) => a.day === midnight && a.course === course && alertReaches(a, me) && ['room', 'cancel', 'delay'].includes(a.kind))
  const first = alerts.find((a) => alertReaches(a, me) && !a.readBy.includes(me.id) && a.kind !== 'notice')
  const on = list.filter((l) => change(l.course)?.kind !== 'cancel')
  const soon = isToday ? on.find((l) => clock(l.time) + 60 > now.getHours() * 60 + now.getMinutes()) : undefined
  const next = soon ?? on[0] ?? list[0]
  const place = (l: (typeof list)[number]) => { const c = change(l.course); return c?.kind === 'room' && c.room ? <><s>{l.room}</s> <strong>{c.room}</strong></> : c?.kind === 'cancel' ? 'أُلغيت' : l.room }
  const flag = (l: (typeof list)[number]) => { const c = change(l.course); return c && <Badge tone="gold" icon="BellRing">{c.kind === 'room' ? 'تغيّرت القاعة' : c.kind === 'delay' ? 'تغيّر الموعد' : 'ملغاة'}</Badge> }
  const rest = list.filter((l) => l !== next)
  return (
    <Card tone="navy" title={soon ? 'محاضرتك القادمة' : isToday ? 'محاضرات اليوم' : `أول محاضرة يوم ${weekday(at)}`} icon="Presentation" action={<Link to="/exams" className="quiet">الامتحانات</Link>}>
      <div className="next">
        <div className="stack-s"><time dir="ltr">{next.time}</time><b>{next.course}</b><span>{place(next)}</span>{flag(next)}</div>
        <Art id={deptOf(me.dept)?.art ?? 'cap'} size={150} />
      </div>
      {rest.length > 0 && <ol className="day">{rest.map((l) => <li key={l.course} className={change(l.course)?.kind === 'cancel' ? 'off' : ''}><time dir="ltr">{l.time}</time><div><b>{l.course}</b><span>{place(l)}</span></div>{flag(l)}</li>)}</ol>}
      {first && (
        <div className="day-alert">
          <div><b>{first.title}</b><span>{first.body}</span></div>
          <Btn size="sm" kind="gold" icon="Check" onClick={() => readAlert(first.id)}>قرأت التنبيه</Btn>
        </div>
      )}
    </Card>
  )
}

export function NextInstallment({ me }: { me: Account }) {
  const list = useStore((s) => s.installments[me.id])
  const next = list?.find((i) => !i.paidAt)
  const left = list?.filter((i) => !i.paidAt).reduce((a, i) => a + i.amount, 0) ?? 0
  const total = list?.reduce((a, i) => a + i.amount, 0) ?? 0
  if (!next) return <Card title="الأقساط" icon="CalendarDays"><Badge tone="ok">سُددت أقساط العام كاملة</Badge></Card>
  const d = daysUntil(next.due)
  return (
    <Card title="القسط القادم" icon="CalendarDays" action={<Link to="/installments" className="quiet">التفاصيل</Link>}>
      <Stat label={next.label} value={iqd(next.amount)} note={d > 0 ? `يستحق خلال ${days(d)}` : d === 0 ? 'يستحق اليوم' : `متأخر ${days(-d)}`} />
      <Meter value={pct(total - left, total)} label="المسدَّد من القسط السنوي" />
      <p className="muted">المتبقي من العام: {iqd(left)}</p>
      {next.remindedAt && (next.ackAt ? <Badge tone="ok">أكدت الاطلاع على التذكير</Badge> : <Btn size="sm" kind="soft" icon="Check" onClick={() => ackInstallment(next.no)}>اطلعت على التذكير</Btn>)}
    </Card>
  )
}

function Quick({ me }: { me: Account }) {
  const all: [string, ArtId, string, boolean][] = [
    ['/id', 'idcard', 'هويتي', true],
    ['/group', 'chat', 'القروب', can(me, 'group.view')],
    ['/market', 'basket', 'السوق', can(me, 'market.order')],
    ['/cafeteria', 'burger', 'الكافتيريا', can(me, 'campus.order')],
    ['/library', 'books', 'المكتبة', can(me, 'campus.order')],
    ['/tour', 'campus', 'الحرم', can(me, 'campus.view')],
    ['/orders', 'box', 'طلباتي', can(me, 'campus.order')],
    ['/lost', 'lost', 'المفقودات', can(me, 'lost.use')],
  ]
  return <nav className="quick" aria-label="خدمات سريعة" data-tour="quick">{all.filter((x) => x[3]).map(([to, art, t]) => <Link key={to} to={to} data-tour={to}><Art id={art} size={68} /><span>{t}</span></Link>)}</nav>
}

function ActiveOrder({ me }: { me: Account }) {
  const o = useStore((s) => s.orders.find((x) => x.accountId === me.id && x.status < 3))
  if (!o) return null
  return (
    <Card title={`طلبك رقم ${o.no}`} icon="Package" action={<Link to="/orders" className="quiet">كل الطلبات</Link>}>
      <div className="row spread"><b>{ORDER_STEPS[o.desk][o.status]}</b><Badge tone={o.status === 2 ? 'ok' : 'info'}>{o.status === 2 ? 'جاهز للاستلام' : 'قيد العمل'}</Badge></div>
      <p className="sub">{o.status === 2 ? `اذكر اسمك: ${o.name}، وادفع نقدًا ${iqd(o.total)}.` : `المبلغ عند الاستلام: ${iqd(o.total)} نقدًا.`}</p>
    </Card>
  )
}

function Graduation({ me }: { me: Account }) {
  const photo = useStore((s) => s.photo[me.id])
  const clear = useStore((s) => s.clearance[me.id])
  const done = clear ? Object.values(clear).filter((x) => x === 'done').length : 0
  const [tone, label] = PHOTO[photo?.status ?? 'unpaid']
  return (
    <Card title="طريقك إلى التخرج" icon="GraduationCap">
      <div className="grad3">
        <Link to="/grad-photo"><Art id="camera" size={64} /><b>صور التخرج</b><Badge tone={tone}>{label}</Badge></Link>
        <Link to="/clearance"><Art id="clip" size={64} /><b>إجراءات التخرج</b><Badge tone={done === CLEARANCE.length ? 'ok' : 'info'}>{done} من {CLEARANCE.length} مكتملة</Badge></Link>
        <Link to="/alumni-card"><Art id="medal" size={64} /><b>بطاقة الخريج الدائمة</b><Badge tone="gold">تصدر عند اكتمال الإجراءات</Badge></Link>
      </div>
    </Card>
  )
}

export function StudentHome() {
  const me = useMe()
  const act = useStore((s) => s.activation[me.id])
  const referral = useStore((s) => s.referrals[me.id])
  const [tone, label] = ACT[act?.status ?? 'pending']
  return (
    <>
      <div className="hello">
        <span className="avatar" aria-hidden="true"><Art id="siraj" size={46} /></span>
        <div><h1>{greeting()}، {me.name.split(' ')[0]}</h1><p>{STAGE_LABEL[me.stage!]}، {deptOf(me.dept)?.short ?? me.dept}</p></div>
        {act?.status === 'active' && <Badge tone={tone} icon="BadgeCheck">{label}</Badge>}
      </div>
      {act?.status !== 'active' && (
        <Card>
          <div className="who"><Art id="badge" size={76} /><div><div className="row"><b>التفعيل السنوي</b><Badge tone={tone}>{label}</Badge></div><span>{act?.status === 'review' ? 'وصل رقم الوصل إلى المالية، وتتغير الحالة بعد المطابقة.' : 'ادفع الرسم عند شباك المالية، ثم أدخل رقم الوصل.'}</span></div></div>
          <Btn icon="BadgeCheck" className="wide" onClick={() => navigate('/activation')}>{act?.status === 'review' ? 'متابعة الحالة' : 'إكمال التفعيل'}</Btn>
        </Card>
      )}
      <Today me={me} />
      <Quick me={me} />
      <ActiveOrder me={me} />
      <OfferRail place="home" />
      {isFinal(me) && <Graduation me={me} />}
      <div className="duo">
        <NextInstallment me={me} />
        {can(me, 'referral.use') && (
          <Card title="رمز الإحالة" icon="Gift" action={<Link to="/referral" className="quiet">التفاصيل</Link>}>
            <div className="who"><Art id="gift" size={80} /><div><b>خصم {referralRate(me)}% لطالب جديد</b><span>{referral ? 'شارك رمزك مع من يسجّل في المرحلة الأولى.' : 'ولّد رمزك وشاركه مع طالب جديد.'}</span></div></div>
            {referral && <code className="code" dir="ltr">{referral.code}</code>}
          </Card>
        )}
      </div>
    </>
  )
}

export function AlumniHome() {
  const me = useMe()
  const referral = useStore((s) => s.referrals[me.id])
  return (
    <>
      <div className="hello"><span className="avatar" aria-hidden="true"><Art id="f-grad" size={46} /></span><div><h1>أهلًا بعودتك، {me.name.split(' ')[0]}</h1><p>خريج {deptOf(me.dept)?.short ?? me.dept}</p></div></div>
      <div className="grid g2 fill">
        <Card title="رمز الخريج 5%" icon="Gift" tone="navy" action={<Link to="/referral" className="quiet">التفاصيل</Link>}>
          {referral ? <><code className="code big" dir="ltr">{referral.code}</code><p className="sub">استُخدم الرمز {referral.uses.length === 2 ? 'مرتين' : `${referral.uses.length} مرات`}. يمنح كل طالب جديد خصم 5%.</p></> : <Empty art="gift" title="لم تولّد رمزك بعد" />}
        </Card>
        <Card title="بطاقة الخريج" icon="Award" action={<Badge tone="gold">دائمة</Badge>}>
          <div className="who"><Art id="medal" size={86} /><div><b>صالحة مدى الحياة</b><span>اعرضها متى احتجت إثبات تخرجك.</span></div></div>
          <Btn kind="gold" icon="Award" className="wide" onClick={() => navigate('/alumni-card')}>افتح البطاقة</Btn>
        </Card>
        <Card title="فرص للخريجين" icon="Briefcase" optional action={<Link to="/career" className="quiet">كل الفرص</Link>}>
          <p className="sub">وظائف مفتوحة للخريجين من جهات محلية، تظهر بحسب أهليتك.</p>
          <Btn kind="soft" onClick={() => navigate('/career')}>تصفح الفرص</Btn>
        </Card>
      </div>
      <Callout>انتهت صلاحية صفحات الأقساط والتفعيل والطلبات مع التخرج، فلم تعد تظهر في حسابك.</Callout>
    </>
  )
}
