import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Chips, Empty, Field, Page, Steps } from '../../components/ui'
import { BUILDINGS, FACILITIES, FLOORS, ISSUES, jobs, TICKET_STEPS, type Ticket } from '../../data/services'
import { ago, date, num } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { advanceTicket, applyJob, createTicket, submitRating } from '../../store/actions'
import { toast } from '../../store/toast'

export function CareerPage() {
  const me = useMe()
  const level = me.alumni ? 5 : me.stage!
  const applied = useStore((s) => s.applied)
  const [list] = useState(() => jobs(Date.now()))
  const mine = list.filter((j) => j.stages.includes(level))
  return (
    <Page title="التدريب والتوظيف" sub="تظهر الفرص المفتوحة لمرحلتك فقط." optional>
      <div className="grid g2">
        {mine.map((j) => { const on = applied.includes(`${me.id}:${j.id}`); return (
          <Card key={j.id} title={j.title} icon="Briefcase" action={<Badge tone="info" icon="Briefcase">{j.type}</Badge>}>
            <p className="sub">{j.text}</p>
            <p className="muted">{j.org}، {num(j.seats)} مقاعد، يغلق {date(j.closes)}</p>
            {on ? <Badge tone="ok">أُرسل طلبك</Badge> : <Btn icon="Send" onClick={() => applyJob(j.id, j.title)}>تقديم</Btn>}
          </Card>
        ) })}
      </div>
    </Page>
  )
}

export function RatingsPage() {
  const me = useMe()
  const ratings = useStore((s) => s.ratings)
  const rated = useStore((s) => s.rated)
  const [pick, setPick] = useState<Record<string, number>>({})
  return (
    <Page title="تقييم المرافق" sub="يُحفظ المجموع والعدد فقط. لا يرتبط تقييمك باسمك في أي سجل." optional>
      <Card>
        <ul className="list">
          {FACILITIES.map((f) => {
            const r = ratings[f.id]
            const done = rated.includes(`${me.id}:${f.id}`)
            return (
              <li key={f.id}>
                <span className="ico"><Icon name={f.icon} /></span>
                <div className="grow"><b>{f.label}</b><span>المعدل {(r.sum / r.count).toFixed(1)} من 5، {num(r.count)} تقييمًا</span></div>
                {done ? <Badge tone="ok">شكرًا، وصل تقييمك</Badge> : (
                  <div className="row">
                    <div className="stars" role="group" aria-label={`تقييم ${f.label}`}>{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} من 5`} aria-pressed={pick[f.id] === n} className={(pick[f.id] ?? 0) >= n ? 'on' : ''} onClick={() => setPick({ ...pick, [f.id]: n })}><Icon name="Star" size={24} /></button>)}</div>
                    <Btn size="sm" disabled={!pick[f.id]} onClick={() => submitRating(f.id, pick[f.id])}>إرسال</Btn>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </Card>
    </Page>
  )
}

const TicketLine = ({ t, onNext }: { t: Ticket; onNext?: () => void }) => (
  <Card title={`بلاغ ${t.no}: ${t.issue}`} icon={t.urgent ? 'Siren' : 'Wrench'} action={t.urgent && t.step < 3 ? <Badge tone="bad">طارئ</Badge> : <Badge tone={t.step === 3 ? 'ok' : 'info'}>{TICKET_STEPS[t.step]}</Badge>}>
    <p className="sub">{t.text}</p>
    <p className="muted">{t.building}، الطابق {t.floor}، {ago(t.at)}</p>
    <Steps steps={TICKET_STEPS} at={t.step} />
    {onNext && t.step < 3 && <Btn size="sm" onClick={onNext}>نقل إلى: {TICKET_STEPS[t.step + 1]}</Btn>}
  </Card>
)

export function TicketsPage() {
  const me = useMe()
  const mine = useStore((s) => s.tickets).filter((t) => t.accountId === me.id)
  const blank = { building: BUILDINGS[0], floor: FLOORS[0], issue: ISSUES[0], urgent: false, text: '' }
  const [f, set] = useState(blank)
  const [err, setErr] = useState('')
  const go = (e: FormEvent) => {
    e.preventDefault()
    if (f.text.trim().length < 8) { setErr('صف المشكلة بجملة قصيرة، مع رقم القاعة إن وُجد.'); return toast('الوصف مطلوب', undefined, 'warn') }
    if (createTicket({ ...f, text: f.text.trim() })) set(blank)
  }
  return (
    <Page title="بلاغات الصيانة" sub="حدد المبنى والطابق ونوع العطل، وتابع البلاغ حتى إنجازه." optional>
      <div className="grid g21">
        <Card title="بلاغ جديد" icon="Wrench">
          <form className="stack" onSubmit={go} noValidate>
            <div className="grid g2">
              <Field label="المبنى">{(p) => <select {...p} value={f.building} onChange={(e) => set({ ...f, building: e.target.value })}>{BUILDINGS.map((b) => <option key={b}>{b}</option>)}</select>}</Field>
              <Field label="الطابق">{(p) => <select {...p} value={f.floor} onChange={(e) => set({ ...f, floor: e.target.value })}>{FLOORS.map((b) => <option key={b}>{b}</option>)}</select>}</Field>
            </div>
            <div className="field"><label>نوع العطل</label><Chips label="نوع العطل" value={f.issue} onChange={(v) => set({ ...f, issue: v })} options={ISSUES.map((i) => ({ value: i, label: i }))} /></div>
            <Field label="وصف المشكلة" error={err}>{(p) => <textarea {...p} maxLength={200} value={f.text} onChange={(e) => { set({ ...f, text: e.target.value }); setErr('') }} />}</Field>
            <label className="check"><input type="checkbox" checked={f.urgent} onChange={(e) => set({ ...f, urgent: e.target.checked })} /><span>حالة طارئة فيها خطر على السلامة</span></label>
            {f.urgent && <Callout tone="bad">ابتعد عن مكان الخطر وأبلغ أمن الحرم مباشرة الآن. البلاغ الإلكتروني للتوثيق ولا يغني عن ذلك.</Callout>}
            <Btn type="submit" icon="Send">إرسال البلاغ</Btn>
          </form>
        </Card>
        <div className="stack grid">{mine.length === 0 ? <Card><Empty icon="TicketCheck" title="لا بلاغات باسمك">تظهر هنا حالة كل بلاغ ترسله.</Empty></Card> : mine.map((t) => <TicketLine key={t.id} t={t} />)}</div>
      </div>
    </Page>
  )
}

export function OpsPage() {
  const tickets = useStore((s) => s.tickets)
  const ratings = useStore((s) => s.ratings)
  const list = [...tickets].sort((a, b) => a.step - b.step || Number(b.urgent) - Number(a.urgent) || b.at - a.at)
  return (
    <Page title="المرافق والبلاغات" sub="البلاغات المفتوحة أولًا، ثم رأي الطلبة المجهول في المرافق." optional>
      <div className="grid g2">{list.map((t) => <TicketLine key={t.id} t={t} onNext={() => advanceTicket(t.id)} />)}</div>
      <Card title="معدل تقييم المرافق من 5" icon="Star">
        <ul className="bars">{[...FACILITIES].sort((a, b) => ratings[a.id].sum / ratings[a.id].count - ratings[b.id].sum / ratings[b.id].count).map((f) => { const r = ratings[f.id]; const v = r.sum / r.count; return <li key={f.id} tabIndex={0}><span>{f.label}</span><div className="bar"><i style={{ width: `${v * 20}%` }} /></div><b>{v.toFixed(1)}</b><span className="tip" role="tooltip">{num(r.count)} تقييمًا مجهولًا</span></li> })}</ul>
      </Card>
    </Page>
  )
}
