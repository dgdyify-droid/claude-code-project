import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Chips, Empty, Field, Meter, Page } from '../../components/ui'
import { STAGE_LABEL, type Stage } from '../../access/types'
import { DIRECT_KIND } from '../../data/community'
import { audienceSize } from '../../data/finance'
import { ALERT_KIND, alertReaches, examsFor, FACULTY_COURSES, facultyWeek, teachingDay, type AlertKind } from '../../data/academics'
import { ago, date, num, pct, weekday, days, daysUntil } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { readAlert, sendAlert } from '../../store/actions'
import { toast } from '../../store/toast'

export function AlertsPage() {
  const me = useMe()
  const mine = useStore((s) => s.alerts).filter((a) => alertReaches(a, me))
  const [f, setF] = useState<'all' | 'new' | 'notice'>('all')
  const isRead = (id: string) => mine.find((a) => a.id === id)!.readBy.includes(me.id)
  const list = mine.filter((a) => (f === 'all' ? true : f === 'new' ? !isRead(a.id) : a.kind === 'notice'))
  const direct = useStore((s) => s.direct).filter((d) => d.to === me.id)
  return (
    <Page title="التنبيهات والإعلانات" sub="تغييرات الجدول والقاعات وإعلانات قسمك، مع تأكيد قراءة لكل تنبيه." optional>
      {direct.length > 0 && (
        <Card title="من إدارة الجامعة إليك" icon="ShieldCheck">
          <ul className="notes">{direct.map((d) => <li key={d.id} className={`n-${d.kind}`}><div className="note"><i><Icon name={DIRECT_KIND[d.kind].icon} /></i><b>{d.title}</b><span>{d.body}</span><small>{d.from}، {ago(d.at)}{d.ackAt ? '، أكدت الاطلاع' : ''}</small></div></li>)}</ul>
        </Card>
      )}
      <Card>
        <Chips slide label="تصفية" value={f} onChange={setF} options={[{ value: 'all', label: 'الكل' }, { value: 'new', label: `غير المقروءة (${mine.filter((a) => !isRead(a.id)).length})` }, { value: 'notice', label: 'إعلانات القسم' }]} />
        {list.length === 0 && <Empty art="bell" title="لا تنبيهات هنا" />}
        <ul className="list">
          {list.map((a) => (
            <li key={a.id}>
              <span className="ico"><Icon name={a.kind === 'notice' ? 'Megaphone' : a.kind === 'task' ? 'NotebookPen' : 'BellRing'} /></span>
              <div className="grow"><b>{a.title}</b><p>{a.body}</p><span>{ALERT_KIND[a.kind]}، {a.from}، {ago(a.at)}</span></div>
              {isRead(a.id) ? <Badge tone="ok">سُجّلت قراءتك</Badge> : <Btn size="sm" icon="Check" onClick={() => readAlert(a.id)}>قرأت التنبيه</Btn>}
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  )
}

const TEXT: Record<Exclude<AlertKind, 'notice'>, (c: string, r: string) => string> = {
  room: (c, r) => `تُنقل محاضرة ${c} القادمة إلى ${r}.`,
  delay: (c) => `تبدأ محاضرة ${c} القادمة متأخرة نصف ساعة عن موعدها.`,
  cancel: (c) => `أُلغيت محاضرة ${c} القادمة، ويُعلن موعد التعويض لاحقًا.`,
  task: (c) => `اختبار قصير في ${c} بداية المحاضرة القادمة.`,
}
export function ComposePage() {
  const alerts = useStore((s) => s.alerts)
  const me = useMe()
  const [kind, setKind] = useState<Exclude<AlertKind, 'notice'>>('room')
  const [ci, setCi] = useState(0)
  const [room, setRoom] = useState('قاعة 301')
  const [body, setBody] = useState<string | null>(null)
  const c = FACULTY_COURSES[ci]
  const text = body ?? TEXT[kind](c.course, room)
  const size = audienceSize(c.dept, c.stage)
  const next = facultyWeek(Date.now()).find((d) => d.at >= new Date().setHours(0, 0, 0, 0) && d.list.some((l) => l.course === c.course))
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim().length < 8) return toast('نص التنبيه قصير', 'اكتب ما يحتاج الطالب معرفته.', 'warn')
    if (sendAlert({ kind, body: text.trim(), dept: c.dept, stage: c.stage, course: c.course, room: kind === 'room' ? room : undefined, day: kind === 'task' ? undefined : new Date(next?.at ?? teachingDay()).setHours(0, 0, 0, 0) })) setBody(null)
  }
  const sent = alerts.filter((a) => a.fromId === me.id)
  return (
    <Page title="إرسال تنبيه سريع" sub="اختر النوع والمادة، ويُكتب النص لك. يصل فورًا إلى طلبة المادة فقط." optional>
      <div className="grid g21">
        <Card>
          <form className="stack" onSubmit={send}>
            <div className="field"><label>نوع التنبيه</label><Chips label="نوع التنبيه" value={kind} onChange={(v) => { setKind(v); setBody(null) }} options={(['room', 'delay', 'cancel', 'task'] as const).map((k) => ({ value: k, label: ALERT_KIND[k] }))} /></div>
            <div className="field"><label>المادة</label><Chips label="المادة" value={ci} onChange={(v) => { setCi(v); setBody(null) }} options={FACULTY_COURSES.map((x, i) => ({ value: i, label: x.course }))} /></div>
            {kind === 'room' && <Field label="القاعة الجديدة">{(p) => <select {...p} value={room} onChange={(e) => { setRoom(e.target.value); setBody(null) }}>{['قاعة 301', 'قاعة 118', 'مختبر 4', 'مختبر الخزف', 'القاعة الكبرى'].map((r) => <option key={r}>{r}</option>)}</select>}</Field>}
            <Field label="نص التنبيه" hint={`${text.length} من 180 حرفًا`}>{(p) => <textarea {...p} maxLength={180} value={text} onChange={(e) => setBody(e.target.value)} />}</Field>
            <Btn type="submit" icon="Send">إرسال إلى {num(size)} طالبًا</Btn>
          </form>
        </Card>
        <Card title="كما يراه الطالب" icon="Eye">
          <div className="ob-alert"><Badge tone="info" icon="BellRing">{ALERT_KIND[kind]}</Badge><b>{c.course}</b><span>{text}</span><small className="muted">{me.name}</small></div>
          <p className="muted">المستلمون: {STAGE_LABEL[c.stage]}، {c.dept}</p>
        </Card>
      </div>
      <Card title="التسليم والقراءة" icon="BadgeCheck">
        {sent.length === 0 && <Empty icon="Megaphone" title="لم ترسل تنبيهًا بعد" />}
        <ul className="list">
          {sent.map((a) => { const s = audienceSize(a.dept, a.stage); const r = a.readBase + a.readBy.length; return (
            <li key={a.id}><div className="grow"><b>{a.title}</b><p>{a.body}</p><span>{ago(a.at)}</span></div><div className="receipt"><div className="row spread"><small>وصل إلى {num(s)}</small><small>قرأه {num(r)}</small></div><Meter value={pct(r, s)} label="نسبة القراءة" /></div></li>
          ) })}
        </ul>
      </Card>
    </Page>
  )
}

export function SchedulePage() {
  const week = facultyWeek(Date.now())
  return (
    <Page title="محاضراتي" sub="جدول الأسبوع الدراسي من الأحد إلى الخميس." optional action={<Btn kind="gold" icon="Megaphone" onClick={() => navigate('/compose')}>تنبيه عن تغيير</Btn>}>
      <div className="week">
        {week.map((d) => (
          <Card key={d.at} title={weekday(d.at)} action={<small className="muted">{date(d.at)}</small>} tone={new Date(d.at).toDateString() === new Date().toDateString() ? 'navy' : undefined}>
            {d.list.length === 0 && <p className="muted">لا محاضرات</p>}
            <ol className="day">{d.list.map((l) => <li key={l.course}><time dir="ltr">{l.time}</time><div><b>{l.course}</b><span>{l.room}، {STAGE_LABEL[l.stage]}</span></div></li>)}</ol>
          </Card>
        ))}
      </div>
    </Page>
  )
}

export function ExamsPage() {
  const me = useMe()
  const faculty = me.role === 'faculty'
  const [stage, setStage] = useState<Stage>(faculty ? 4 : me.stage!)
  const rows = examsFor(me.dept!, stage, Date.now())
  return (
    <Page title="جدول الامتحانات" sub={`${me.dept}، امتحانات نهاية الفصل الأول.`} optional>
      {faculty && <Card><Chips label="المرحلة" value={stage} onChange={(s) => { setStage(s); toast(`جدول ${STAGE_LABEL[s]}`, undefined, 'info') }} options={([1, 2, 3, 4] as Stage[]).map((s) => ({ value: s, label: STAGE_LABEL[s] }))} /></Card>}
      <Card title={STAGE_LABEL[stage]} icon="BookOpenCheck">
        <ul className="exams">
          {rows.map((r) => (
            <li key={r.course}><div className="cal"><small>{weekday(r.at)}</small><strong>{new Date(r.at).getDate()}</strong><small>{date(r.at).replace(/^\d+\s*/, '')}</small></div><div className="grow"><b>{r.course}</b><span>{r.time}، {r.room}، {r.length}</span></div><Badge tone="info" icon="Clock">بعد {days(daysUntil(r.at))}</Badge></li>
          ))}
        </ul>
        <Callout>احضر قبل الامتحان بربع ساعة، ومعك هوية الدخول.</Callout>
      </Card>
    </Page>
  )
}
