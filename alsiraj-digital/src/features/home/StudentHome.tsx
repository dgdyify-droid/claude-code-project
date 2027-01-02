import { Icon } from '../../components/Icon'
import { Rings } from '../../components/Rings'
import { Badge, Btn, Card, Empty, Link, Meter, Sec, Stat, type Tone } from '../../components/ui'
import { can, referralRate } from '../../access/permissions'
import { isFinal, STAGE_LABEL, type Account } from '../../access/types'
import { alertReaches, CLEARANCE, lecturesFor, teachingDay } from '../../data/academics'
import { ORDER_STEPS } from '../../data/catalog'
import { POST_KIND, postReaches } from '../../data/community'
import { ago, days, daysUntil, initials, iqd, pct, weekday } from '../../lib/format'
import { fileSize } from '../../lib/photo'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { ackInstallment, readAlert } from '../../store/actions'
import type { Activation, PhotoFile } from '../../store/state'
import { Lectures } from '../academics/Lectures'
import { AdSlot } from '../growth/Offers'
import { deptOf } from '../../data/departments'

export const ACT: Record<Activation['status'], [Tone, string]> = { active: ['ok', 'مفعّل'], review: ['info', 'قيد المطابقة'], pending: ['warn', 'بانتظار التفعيل'] }
export const PHOTO: Record<PhotoFile['status'], [Tone, string]> = { paid: ['ok', 'الرسم مؤكد'], review: ['info', 'قيد المطابقة'], unpaid: ['warn', 'بانتظار الوصل'] }
export const greeting = () => (new Date().getHours() < 12 ? 'صباح الخير' : 'مساء الخير')

const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return (h < 7 ? h + 12 : h) * 60 + m }

/** Today's lectures, the next one first, with any change shown on the card itself. */
function Today({ me }: { me: Account }) {
  const alerts = useStore((s) => s.alerts)
  const at = teachingDay()
  const now = new Date()
  const isToday = new Date(at).toDateString() === now.toDateString()
  const midnight = new Date(at).setHours(0, 0, 0, 0)
  const list = lecturesFor(me.dept!, me.stage!, at)
  const change = (course: string) => alerts.find((a) => a.day === midnight && a.course === course && alertReaches(a, me) && ['room', 'cancel', 'delay'].includes(a.kind))
  const first = alerts.find((a) => alertReaches(a, me) && !a.readBy.includes(me.id) && a.kind !== 'notice')
  const mins = now.getHours() * 60 + now.getMinutes()
  const next = isToday ? list.find((l) => change(l.course)?.kind !== 'cancel' && clock(l.time) + 60 > mins) : undefined
  const order = next ? [...list.slice(list.indexOf(next)), ...list.slice(0, list.indexOf(next))] : list
  return (
    <>
      <Sec title={isToday ? 'محاضرات اليوم' : `محاضرات ${weekday(at)}`} count={list.length} action={<Link to="/exams" className="quiet">الامتحانات</Link>}>
        <Lectures campus={can(me, 'campus.view')} list={order.map((l) => {
          const c = change(l.course)
          return { l, room: c?.kind === 'room' ? c.room : undefined, off: c?.kind === 'cancel', tag: c?.kind === 'room' ? 'تغيّرت القاعة' : c?.kind === 'delay' ? 'تغيّر الموعد' : c ? 'ملغاة' : l === next ? 'القادمة' : undefined }
        })} />
      </Sec>
      {first && (
        <Card className="day-alert">
          <div><b>{first.title}</b><span>{first.body}</span></div>
          <Btn size="sm" icon="Check" onClick={() => readAlert(first.id)}>قرأت التنبيه</Btn>
        </Card>
      )}
    </>
  )
}

export function NextInstallment({ me }: { me: Account }) {
  const list = useStore((s) => s.installments[me.id])
  const next = list?.find((i) => !i.paidAt)
  const left = list?.filter((i) => !i.paidAt).reduce((a, i) => a + i.amount, 0) ?? 0
  const total = list?.reduce((a, i) => a + i.amount, 0) ?? 0
  if (!next) return <Card title="الأقساط"><Badge tone="ok">سُددت أقساط العام كاملة</Badge></Card>
  const d = daysUntil(next.due)
  return (
    <Card title="القسط القادم" action={<Link to="/installments" className="quiet">التفاصيل</Link>}>
      <Stat label={next.label} value={iqd(next.amount)} note={d > 0 ? `يستحق خلال ${days(d)}` : d === 0 ? 'يستحق اليوم' : `متأخر ${days(-d)}`} />
      <Meter value={pct(total - left, total)} label="المسدَّد من القسط السنوي" />
      <p className="muted">المتبقي من العام: {iqd(left)}</p>
      {next.remindedAt && (next.ackAt ? <Badge tone="ok">أكدت الاطلاع على التذكير</Badge> : <Btn size="sm" kind="soft" icon="Check" onClick={() => ackInstallment(next.no)}>اطلعت على التذكير</Btn>)}
    </Card>
  )
}

const useFresh = (me: Account) => {
  const posts = useStore((s) => s.posts)
  return posts.filter((p) => postReaches(p, me)).sort((a, b) => b.at - a.at)
}

/** The two latest posts of the department group. */
export function Feed({ me }: { me: Account }) {
  const list = useFresh(me).filter((p) => p.body).slice(0, 2)
  if (!list.length) return null
  return (
    <Sec title="من قسمك" action={<Link to="/group" className="quiet">القروب</Link>}>
      <ul className="feed">
        {list.map((p) => (
          <li key={p.id}>
            <header><span className="avatar" aria-hidden="true">{initials(p.from)}</span><div><b>{p.from}</b><small>{ago(p.at)}، {POST_KIND[p.kind]}</small></div></header>
            <p>{p.body}</p>
            {p.file && <div className="file"><Icon name="FileText" size={24} /><div><b>{p.file.name}</b><small>{fileSize(p.file.size)}</small></div></div>}
          </li>
        ))}
      </ul>
    </Sec>
  )
}

function ActiveOrder({ me }: { me: Account }) {
  const o = useStore((s) => s.orders.find((x) => x.accountId === me.id && x.status < 3))
  if (!o) return null
  return (
    <Card title={`طلبك رقم ${o.no}`} action={<Link to="/orders" className="quiet">كل الطلبات</Link>}>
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
    <Card title="طريقك إلى التخرج">
      <div className="rows">
        <Link to="/grad-photo"><span className="ico"><Icon name="Camera" /></span><span><b>صور التخرج</b></span><Badge tone={tone}>{label}</Badge></Link>
        <Link to="/clearance"><span className="ico"><Icon name="ClipboardCheck" /></span><span><b>إجراءات التخرج</b></span><Badge tone={done === CLEARANCE.length ? 'ok' : 'info'}>{done} من {CLEARANCE.length}</Badge></Link>
        <Link to="/alumni-card"><span className="ico"><Icon name="Award" /></span><span><b>بطاقة الخريج</b><small>تصدر عند اكتمال الإجراءات</small></span><Icon name="ChevronLeft" size={18} /></Link>
      </div>
    </Card>
  )
}

export function StudentHome() {
  const me = useMe()
  const act = useStore((s) => s.activation[me.id])
  const referral = useStore((s) => s.referrals[me.id])
  const orders = useStore((s) => s.orders.filter((x) => x.accountId === me.id && x.status < 3).length)
  const fresh = useFresh(me).filter((p) => !p.seenBy.includes(me.id)).length
  const [tone, label] = ACT[act?.status ?? 'pending']
  return (
    <>
      <div className="hello">
        <div><h1>{greeting()}، {me.name.split(' ')[0]}</h1><p>{STAGE_LABEL[me.stage!]}، {deptOf(me.dept)?.short ?? me.dept}</p></div>
        {act?.status === 'active' && <Badge tone={tone} icon="BadgeCheck">{label}</Badge>}
      </div>
      {act?.status !== 'active' && (
        <Card title="التفعيل السنوي" action={<Badge tone={tone}>{label}</Badge>}>
          <p className="sub">{act?.status === 'review' ? 'وصل رقم الوصل إلى المالية، وتتغير الحالة بعد المطابقة.' : 'ادفع الرسم عند شباك المالية، ثم أدخل رقم الوصل.'}</p>
          <Btn icon="BadgeCheck" className="wide" onClick={() => navigate('/activation')}>{act?.status === 'review' ? 'متابعة الحالة' : 'إكمال التفعيل'}</Btn>
        </Card>
      )}
      <Rings items={[['/group', fresh], ['/cafeteria'], ['/library'], ['/orders', orders], ['/alerts'], ['/lost'], ['/market'], ['/offers']]} actions={[['/market', 'طلب جديد'], ['/exams', 'الامتحانات'], ['/installments', 'الأقساط'], ['/activation', 'التفعيل'], ['/tickets', 'بلاغ صيانة']]} />
      <Today me={me} />
      <ActiveOrder me={me} />
      <Feed me={me} />
      <AdSlot place="home" />
      {isFinal(me) && <Graduation me={me} />}
      <div className="duo">
        <NextInstallment me={me} />
        {can(me, 'referral.use') && (
          <Card title="رمز الإحالة" action={<Link to="/referral" className="quiet">التفاصيل</Link>}>
            <div className="stack-s"><b>خصم {referralRate(me)}% لطالب جديد</b><span className="sub">{referral ? 'شارك رمزك مع من يسجّل في المرحلة الأولى.' : 'ولّد رمزك وشاركه مع طالب جديد.'}</span></div>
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
      <div className="hello"><div><h1>أهلًا بعودتك، {me.name.split(' ')[0]}</h1><p>خريج {deptOf(me.dept)?.short ?? me.dept}</p></div></div>
      <div className="grid g2 fill">
        <Card title="رمز الخريج 5%" tone="navy" action={<Link to="/referral" className="quiet">التفاصيل</Link>}>
          {referral ? <><code className="code big" dir="ltr">{referral.code}</code><p className="sub">استُخدم الرمز {referral.uses.length === 2 ? 'مرتين' : `${referral.uses.length} مرات`}. يمنح كل طالب جديد خصم 5%.</p></> : <Empty icon="Gift" title="لم تولّد رمزك بعد" />}
        </Card>
        <Card title="بطاقة الخريج" action={<Badge tone="tint">دائمة</Badge>}>
          <p className="sub">صالحة مدى الحياة، تعرضها متى احتجت إثبات تخرجك.</p>
          <Btn icon="Award" className="wide" onClick={() => navigate('/alumni-card')}>افتح البطاقة</Btn>
        </Card>
        <Card title="فرص للخريجين" optional action={<Link to="/career" className="quiet">كل الفرص</Link>}>
          <p className="sub">وظائف مفتوحة للخريجين من جهات محلية، تظهر بحسب أهليتك.</p>
          <Btn kind="soft" onClick={() => navigate('/career')}>تصفح الفرص</Btn>
        </Card>
      </div>
      <p className="muted">انتهت صلاحية صفحات الأقساط والتفعيل والطلبات مع التخرج، فلم تعد تظهر في حسابك.</p>
    </>
  )
}
