import { useState } from 'react'
import { Art, type ArtId } from '../../components/Art'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Card, Chips, Empty, Link, Meter, Page, Stat, useNow } from '../../components/ui'
import { DESK_LABEL, STAGE_LABEL } from '../../access/types'
import { routesFor } from '../../access/routes'
import { audienceSize, DEPT_STATS, TOTALS } from '../../data/finance'
import { facultyWeek } from '../../data/academics'
import { itemById, ORDER_STEPS, type Order } from '../../data/catalog'
import { ago, count, iqd, iqdShort, num, pct, weekday } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { advanceOrder } from '../../store/actions'
import { greeting } from './StudentHome'

export function FacultyHome() {
  const me = useMe()
  const alerts = useStore((s) => s.alerts).filter((a) => a.fromId === me.id)
  const week = facultyWeek(Date.now())
  const today = week.find((d) => new Date(d.at).toDateString() === new Date().toDateString()) ?? week.find((d) => d.at > Date.now() && d.list.length) ?? week[0]
  return (
    <Page title={`${greeting()}، ${me.name}`} sub={`${me.title}، قسم ${me.dept}`} action={<Btn kind="gold" icon="Megaphone" onClick={() => navigate('/compose')}>تنبيه سريع</Btn>}>
      <div className="grid g21">
        <Card tone="navy" title={`محاضرات ${weekday(today.at)}`} icon="Presentation" action={<Link to="/schedule" className="quiet">الأسبوع كاملًا</Link>}>
          {today.list.length === 0 && <Empty icon="Coffee" title="لا محاضرات في هذا اليوم" />}
          <ol className="day">{today.list.map((l) => <li key={l.course}><time dir="ltr">{l.time}</time><div><b>{l.course}</b><span>{l.room}، {STAGE_LABEL[l.stage]}</span></div></li>)}</ol>
        </Card>
        <Card title="آخر التنبيهات المرسلة" icon="BellRing" optional>
          {alerts.length === 0 && <Empty icon="Megaphone" title="لم ترسل تنبيهًا بعد" />}
          <ul className="list">
            {alerts.slice(0, 3).map((a) => {
              const size = audienceSize(a.dept, a.stage)
              const read = a.readBase + a.readBy.length
              return <li key={a.id}><div className="grow"><b>{a.title}</b><span>{ago(a.at)}، قرأه {num(read)} من {num(size)}</span></div><Meter value={pct(read, size)} label="نسبة القراءة" /></li>
            })}
          </ul>
        </Card>
      </div>
      <nav className="quick" aria-label="خدمات سريعة">
        {([['/group', 'chat', 'قروب القسم'], ['/tickets', 'wrench', 'بلاغ صيانة'], ['/library', 'books', 'المكتبة'], ['/cafeteria', 'coffee', 'الكافتيريا']] as [string, ArtId, string][]).map(([to, art, t]) => <Link key={to} to={to} data-tour={to}><Art id={art} size={68} /><span>{t}</span></Link>)}
      </nav>
    </Page>
  )
}

export function DeptChart() {
  const [table, setTable] = useState(false)
  const rows = [...DEPT_STATS].sort((a, b) => pct(b.collected, b.billed) - pct(a.collected, a.billed))
  return (
    <Card title="المحصَّل من الأقساط المستحقة حسب القسم" icon="Banknote" action={<Btn size="sm" kind="soft" icon="Table2" onClick={() => setTable(!table)}>{table ? 'عرض الرسم' : 'عرض الجدول'}</Btn>}>
      {table ? (
        <div className="scroll"><table className="cards-sm">
          <thead><tr><th>القسم</th><th>المستحق</th><th>المحصَّل</th><th>المتبقي</th></tr></thead>
          <tbody>{rows.map((d) => <tr key={d.dept}><td data-l="القسم">{d.dept}</td><td className="n" data-l="المستحق">{iqd(d.billed)}</td><td className="n" data-l="المحصَّل">{iqd(d.collected)}</td><td className="n" data-l="المتبقي">{iqd(d.billed - d.collected)}</td></tr>)}</tbody>
        </table></div>
      ) : (
        <ul className="bars">
          {rows.map((d) => (
            <li key={d.dept} tabIndex={0}>
              <span>{d.dept}</span>
              <div className="bar"><i style={{ width: `${pct(d.collected, d.billed)}%` }} /></div>
              <b>{pct(d.collected, d.billed)}%</b>
              <span className="tip" role="tooltip">المحصَّل {iqd(d.collected)}<br />المتبقي {iqd(d.billed - d.collected)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function ExecutiveHome() {
  const me = useMe()
  const s = useStore()
  const activated = TOTALS.activated + s.receipts.filter((r) => r.type === 'activation' && r.status === 'confirmed').length
  const review = s.receipts.filter((r) => r.status === 'review').length
  const side = me.unit!
  const toSign = s.releases.filter((r) => !r.rejected && !r[side]).length
  const tickets = s.tickets.filter((t) => t.step < 3).length
  return (
    <Page title="الموقف المالي للعام الدراسي" sub={`${me.title}. عرض بصلاحية عليا، وكل اطلاع عليه مسجَّل.`}>
      <nav className="quick" aria-label="أدوات الإدارة">
        {([['/notify', 'bell', 'تنبيه لطالب'], ['/receipts', 'clip', 'الوصولات'], ['/vault', 'vault', 'الخزنة'], ['/growth', 'megaphone', 'الإعلانات']] as [string, ArtId, string][]).filter(([to]) => routesFor(me).some((r) => r.path === to)).map(([to, art, t]) => <Link key={to} to={to} data-tour={to}><Art id={art} size={68} /><span>{t}</span></Link>)}
      </nav>
      <div className="grid g21 fill">
        <Card tone="navy">
          <div className="hero-num"><span>حُصّل من الأقساط المستحقة</span><strong>{pct(TOTALS.collected, TOTALS.billed)}%</strong><Meter value={pct(TOTALS.collected, TOTALS.billed)} label="نسبة التحصيل" /></div>
          <div className="stats"><Stat label="المحصَّل" value={iqdShort(TOTALS.collected)} /><Stat label="المتبقي" value={iqdShort(TOTALS.billed - TOTALS.collected)} /></div>
        </Card>
        <Card title="ينتظر قرارك" icon="PenLine">
          <ul className="list todo">
            <li><Link to="/vault"><span className="grow"><b>{toSign ? count(toSign, 'طلب صرف واحد', 'طلبا صرف', 'طلبات صرف', 'طلب صرف') : 'لا طلبات صرف'}</b><span>بحاجة إلى توقيعك</span></span><Icon name="ChevronLeft" /></Link></li>
            <li><Link to="/receipts"><span className="grow"><b>{review ? count(review, 'وصل واحد', 'وصلان', 'وصولات', 'وصلًا') : 'لا وصولات'}</b><span>بانتظار المطابقة</span></span><Icon name="ChevronLeft" /></Link></li>
            {side === 'executive' && <li><Link to="/ops"><span className="grow"><b>{tickets ? count(tickets, 'بلاغ واحد', 'بلاغان', 'بلاغات', 'بلاغًا') : 'لا بلاغات'}</b><span>صيانة مفتوحة</span></span><Icon name="ChevronLeft" /></Link></li>}
          </ul>
        </Card>
      </div>
      <Card>
        <div className="stats four">
          <Stat label="التفعيل السنوي" value={`${num(activated)} طالبًا`} note={`من ${num(TOTALS.students)}، بنسبة ${pct(activated, TOTALS.students)}%`} />
          <Stat label="رسوم التفعيل" value={iqdShort(activated * 10_000)} note="10,000 د.ع لكل طالب" />
          <Stat label="المرحلة المنتهية" value={`${num(TOTALS.finals)} طالبًا`} note="ملزمون برسم صور التخرج" />
          <Stat label="خزنة صور التخرج" value={<Link to="/vault" className="quiet">مقفلة</Link>} note="تظهر أرقامها بعد إدخال الرمز" />
        </div>
      </Card>
      <DeptChart />
    </Page>
  )
}

const NEXT = [
  { label: 'ابدأ التجهيز', icon: 'Package' },
  { label: 'جاهز عند الشباك', icon: 'PackageCheck' },
  { label: 'سُلّم وقُبض نقدًا', icon: 'Banknote' },
] as const
function Ticket({ o }: { o: Order }) {
  const next = o.status < 3 ? NEXT[o.status as 0 | 1 | 2] : null
  return (
    <li className="ord">
      <div className="row spread"><b className="ord-no">{o.no}</b><small className="muted">{ago(o.at)}</small></div>
      <b>{o.name}</b>
      <ul className="ord-lines">{o.lines.map((l) => <li key={l.id}><b>{l.qty}×</b> {itemById(l.id)?.name}</li>)}</ul>
      {o.note && <p className="muted">ملاحظة: {o.note}</p>}
      <div className="row spread"><span className="sub">{iqd(o.total)} نقدًا</span></div>
      {next && <Btn size="sm" className="wide" icon={next.icon} onClick={() => advanceOrder(o.id)}>{next.label}</Btn>}
    </li>
  )
}
export function DeskHome() {
  const me = useMe()
  useNow(30_000)
  const orders = useStore((s) => s.orders).filter((o) => o.desk === me.desk)
  const [col, setCol] = useState(0)
  const cash = orders.filter((o) => o.status === 3).reduce((a, o) => a + o.total, 0)
  const names = ['طلبات جديدة', 'قيد التجهيز', 'جاهزة عند الشباك', 'سُلّمت']
  const by = (s: number) => orders.filter((o) => o.status === s)
  return (
    <Page title={`طلبات ${DESK_LABEL[me.desk!]}`} sub="اطلب من الطالب ذكر اسمه، سلّمه الكيس، ثم اقبض المبلغ نقدًا." action={<Btn kind="soft" icon="ClipboardList" onClick={() => navigate('/stock')}>توفر الأصناف</Btn>}>
      <Card>
        <div className="stats four">
          <Stat label="بانتظار البدء" value={by(0).length} /><Stat label="قيد التجهيز" value={by(1).length} /><Stat label="جاهزة للتسليم" value={by(2).length} /><Stat label="المقبوض نقدًا" value={iqd(cash)} note={by(3).length ? `من ${count(by(3).length, 'طلب واحد', 'طلبين', 'طلبات', 'طلبًا')}` : 'لا تسليم بعد'} />
        </div>
      </Card>
      <div className="only-small"><Chips slide label="حالة الطلبات" value={col} onChange={setCol} options={names.map((n, i) => ({ value: i, label: `${n} (${by(i).length})` }))} /></div>
      <div className="board" data-tour="board">
        {names.map((n, i) => (
          <section key={n} className={i === col ? 'cur' : ''} aria-label={n}>
            <header><h2>{n}</h2><Badge tone={i === 2 ? 'ok' : i === 3 ? 'mute' : 'info'} icon={i === 2 ? 'PackageCheck' : 'Package'}>{by(i).length}</Badge></header>
            {by(i).length ? <ul>{by(i).map((o) => <Ticket key={o.id} o={o} />)}</ul> : <p className="muted board-empty">لا طلبات: {ORDER_STEPS[me.desk!][i]}</p>}
          </section>
        ))}
      </div>
    </Page>
  )
}
