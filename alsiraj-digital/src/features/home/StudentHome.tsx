import { Icon, type IconName } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Empty, Link, Meter, Page, Stat, type Tone } from '../../components/ui'
import { can, referralRate } from '../../access/permissions'
import { isFinal, STAGE_LABEL, type Account } from '../../access/types'
import { alertReaches, CLEARANCE, lecturesFor, teachingDay } from '../../data/academics'
import { ORDER_STEPS } from '../../data/catalog'
import { days, daysUntil, dateFull, iqd, pct, weekday } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { ackInstallment, readAlert } from '../../store/actions'
import type { Activation, PhotoFile } from '../../store/state'
import { SponsorBanner } from '../growth/SponsorBanner'

export const ACT: Record<Activation['status'], [Tone, string]> = { active: ['ok', 'مفعّل'], review: ['info', 'قيد المطابقة'], pending: ['warn', 'بانتظار التفعيل'] }
export const PHOTO: Record<PhotoFile['status'], [Tone, string]> = { paid: ['ok', 'الرسم مؤكد'], review: ['info', 'قيد المطابقة'], unpaid: ['warn', 'بانتظار الوصل'] }
export const greeting = () => (new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير')

export function Today({ me }: { me: Account }) {
  const alerts = useStore((s) => s.alerts)
  const at = teachingDay()
  const isToday = new Date(at).toDateString() === new Date().toDateString()
  const midnight = new Date(at).setHours(0, 0, 0, 0)
  const list = lecturesFor(me.dept!, me.stage!, at)
  const change = (course: string) => alerts.find((a) => a.day === midnight && a.course === course && alertReaches(a, me) && ['room', 'cancel', 'delay'].includes(a.kind))
  const first = alerts.find((a) => alertReaches(a, me) && !a.readBy.includes(me.id) && a.kind !== 'notice')
  return (
    <Card tone="navy" title={isToday ? 'محاضرات اليوم' : `محاضرات ${weekday(at)}`} icon="Presentation" action={<Link to="/exams" className="quiet">الامتحانات</Link>}>
      <ol className="day">
        {list.map((l) => {
          const c = change(l.course)
          return (
            <li key={l.course} className={c?.kind === 'cancel' ? 'off' : ''}>
              <time dir="ltr">{l.time}</time>
              <div><b>{l.course}</b><span>{c?.kind === 'room' && c.room ? <><s>{l.room}</s> <strong>{c.room}</strong></> : c?.kind === 'cancel' ? 'أُلغيت' : l.room}</span></div>
              {c && <Badge tone="gold" icon="BellRing">{c.kind === 'room' ? 'تغيّرت القاعة' : c.kind === 'delay' ? 'تغيّر الموعد' : 'ملغاة'}</Badge>}
            </li>
          )
        })}
      </ol>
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

function Services({ me }: { me: Account }) {
  const all: [string, IconName, string, string, boolean][] = [
    ['/market', 'ShoppingBasket', 'شباك الطلبات', 'اطلب واستلم الكيس جاهزًا', can(me, 'market.order')],
    ['/cafeteria', 'UtensilsCrossed', 'الكافتيريا', 'وجبتك جاهزة وقت الاستراحة', can(me, 'campus.order')],
    ['/library', 'LibraryBig', 'المكتبة', 'كتب وملازم وطباعة', can(me, 'campus.order')],
    ['/tour', 'Building2', 'جولة الحرم', 'استكشف المباني بالأبعاد الثلاثية', true],
  ]
  return (
    <div className="services">
      {all.filter((x) => x[4]).map(([to, icon, t, s]) => (
        <Link key={to} to={to} className="service"><Icon name={icon} size={26} /><b>{t}</b><span>{s}</span></Link>
      ))}
    </div>
  )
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
        <Link to="/grad-photo"><Icon name="Camera" /><b>صور التخرج</b><Badge tone={tone}>{label}</Badge></Link>
        <Link to="/clearance"><Icon name="ClipboardCheck" /><b>إجراءات التخرج</b><Badge tone={done === CLEARANCE.length ? 'ok' : 'info'}>{done} من {CLEARANCE.length} مكتملة</Badge></Link>
        <Link to="/alumni-card"><Icon name="Award" /><b>بطاقة الخريج الدائمة</b><Badge tone="gold">تصدر عند اكتمال الإجراءات</Badge></Link>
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
    <Page title={`${greeting()}، ${me.name.split(' ')[0]}`} sub={`${STAGE_LABEL[me.stage!]}، ${me.dept}. ${dateFull(Date.now())}`} action={<Btn kind="soft" icon="QrCode" onClick={() => navigate('/id')}>هوية الدخول</Btn>}>
      {act?.status !== 'active' && (
        <Card>
          <div className="row spread">
            <div className="stack-s"><div className="row"><h2>التفعيل السنوي</h2><Badge tone={tone}>{label}</Badge></div><p className="sub">{act?.status === 'review' ? 'وصل رقم الوصل إلى المالية، وتتغير الحالة بعد المطابقة.' : 'ادفع الرسم عند شباك المالية، ثم أدخل رقم الوصل لتفعيل حسابك.'}</p></div>
            <Btn icon="BadgeCheck" onClick={() => navigate('/activation')}>{act?.status === 'review' ? 'متابعة الحالة' : 'إكمال التفعيل'}</Btn>
          </div>
        </Card>
      )}
      <div className="grid g21">
        <div className="stack grid"><Today me={me} />{isFinal(me) && <Graduation me={me} />}<Services me={me} /></div>
        <div className="stack grid">
          <NextInstallment me={me} />
          <ActiveOrder me={me} />
          {act?.status === 'active' && <Card title="التفعيل السنوي" icon="BadgeCheck" action={<Badge tone={tone}>{label}</Badge>}><p className="sub">حسابك مفعّل للعام الدراسي الحالي.</p></Card>}
          {can(me, 'referral.use') && (
            <Card title="رمز الإحالة" icon="Gift" action={<Link to="/referral" className="quiet">التفاصيل</Link>}>
              {referral ? <div className="row spread"><code className="code" dir="ltr">{referral.code}</code><span className="sub">خصم {referralRate(me)}% لطالب جديد</span></div> : <p className="sub">مرحلتك تمنح خصم {referralRate(me)}% لكل طالب جديد يسجّل برمزك.</p>}
            </Card>
          )}
        </div>
      </div>
      <SponsorBanner place="الصفحة الرئيسية" />
    </Page>
  )
}

export function AlumniHome() {
  const me = useMe()
  const referral = useStore((s) => s.referrals[me.id])
  return (
    <Page title={`أهلًا بعودتك، ${me.name.split(' ')[0]}`} sub={`خريج ${me.dept}`} action={<Btn kind="gold" icon="Award" onClick={() => navigate('/alumni-card')}>بطاقة الخريج</Btn>}>
      <div className="grid g2 fill">
        <Card title="رمز الخريج 5%" icon="Gift" tone="navy" action={<Link to="/referral" className="quiet">التفاصيل</Link>}>
          {referral ? <><code className="code big" dir="ltr">{referral.code}</code><p className="sub">استُخدم الرمز {referral.uses.length === 2 ? 'مرتين' : `${referral.uses.length} مرات`}. يمنح كل طالب جديد خصم 5%.</p></> : <Empty icon="Gift" title="لم تولّد رمزك بعد" />}
        </Card>
        <Card title="فرص للخريجين" icon="Briefcase" optional action={<Link to="/career" className="quiet">كل الفرص</Link>}>
          <p className="sub">وظائف مفتوحة للخريجين من جهات محلية، تظهر بحسب أهليتك.</p>
          <Btn kind="soft" onClick={() => navigate('/career')}>تصفح الفرص</Btn>
        </Card>
      </div>
      <Callout>انتهت صلاحية صفحات الأقساط والتفعيل والطلبات مع التخرج، فلم تعد تظهر في حسابك.</Callout>
      <SponsorBanner place="الصفحة الرئيسية" />
    </Page>
  )
}
