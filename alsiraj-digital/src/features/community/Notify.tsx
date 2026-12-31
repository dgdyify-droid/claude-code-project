import { useMemo, useState } from 'react'
import { Art } from '../../components/Art'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Empty, Field, Page } from '../../components/ui'
import { isEnrolled, STAGE_LABEL } from '../../access/types'
import { deptOf } from '../../data/departments'
import { DIRECTORY, DIRECT_KIND, type DirectKind, type DirectoryRow } from '../../data/community'
import { ago } from '../../lib/format'
import { useStore } from '../../store'
import { sendDirect, signIn } from '../../store/actions'
import { toast } from '../../store/toast'

const KINDS = Object.keys(DIRECT_KIND) as DirectKind[]

/** A small phone that shows the notice exactly in the style being sent. */
function Preview({ kind, title, body }: { kind: DirectKind; title: string; body: string }) {
  const k = DIRECT_KIND[kind]
  return (
    <div className="phone" role="img" aria-label={`معاينة على هاتف الطالب بنمط ${k.label}`}>
      <div>
        <span className="ghost" /><span className="ghost big" /><span className="ghost" /><span className="ghost big" />
        <div key={kind} className={`mini m-${kind}`}>
          {kind === 'congrats' ? <Art id="f-grad" size={92} /> : <Icon name={k.icon} size={kind === 'urgent' ? 44 : 22} />}
          <b>{title || k.title}</b><span>{body || k.body}</span>
        </div>
      </div>
    </div>
  )
}

export function NotifyPage() {
  const accounts = useStore((s) => s.accounts)
  const sent = useStore((s) => s.direct)
  const people = useMemo<DirectoryRow[]>(() => [...Object.values(accounts).filter((a) => isEnrolled(a) && a.dept).map((a) => ({ id: a.id, name: a.name, dept: a.dept!, stage: a.stage!, uid: a.uid })), ...DIRECTORY], [accounts])
  const [q, setQ] = useState('')
  const [to, setTo] = useState<DirectoryRow | null>(null)
  const [kind, setKind] = useState<DirectKind>('reminder')
  const [title, setTitle] = useState(DIRECT_KIND.reminder.title)
  const [body, setBody] = useState(DIRECT_KIND.reminder.body)
  const [err, setErr] = useState<{ to?: string; title?: string; body?: string }>({})
  const list = people.filter((p) => (p.name + p.dept + p.uid).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8)
  const choose = (k: DirectKind) => {
    // Replace the text only while it is still a template, so a written message is never lost.
    if (KINDS.some((x) => DIRECT_KIND[x].title === title) || !title.trim()) setTitle(DIRECT_KIND[k].title)
    if (KINDS.some((x) => DIRECT_KIND[x].body === body) || !body.trim()) setBody(DIRECT_KIND[k].body)
    setKind(k)
  }
  const send = () => {
    const e = { to: to ? undefined : 'اختر الطالب أولًا.', title: title.trim() ? undefined : 'اكتب العنوان.', body: body.trim() ? undefined : 'اكتب نص التنبيه.' }
    setErr(e)
    if (e.to || e.title || e.body) return toast('التنبيه غير مكتمل', e.to ?? e.title ?? e.body, 'warn')
    if (sendDirect(to!, { kind, title: title.trim(), body: body.trim() })) { setTo(null); setQ('') }
  }
  return (
    <Page title="تنبيه لطالب محدد" sub="يصل إلى طالب واحد فقط، ويظهر على شاشته بالنمط الذي تختاره.">
      <div className="grid g21">
        <div className="stack grid">
          <Card title="الطالب" icon="UserRound" action={to && <Btn size="sm" kind="line" onClick={() => setTo(null)}>تغيير</Btn>}>
            {to ? <div className="who"><span className="avatar"><Icon name="UserRound" size={24} /></span><div><b>{to.name}</b><span>{to.dept}، {STAGE_LABEL[to.stage]}</span><small className="muted" dir="ltr">{to.uid}</small></div></div> : <>
              <label className="search"><Icon name="Search" size={18} /><input type="search" placeholder="الاسم أو القسم أو الرقم الجامعي" aria-label="ابحث عن طالب" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              {list.length === 0 ? <Empty icon="Search" title="لا طالب بهذا الاسم" /> : <div className="found-list">{list.map((p) => <button key={p.id} type="button" onClick={() => { setTo(p); setErr({ ...err, to: undefined }) }}><span className="ico"><Icon name="UserRound" /></span><div><b>{p.name}</b><small>{deptOf(p.dept)?.short}، {STAGE_LABEL[p.stage].replace('المرحلة ', '')}</small></div><small dir="ltr">{p.uid}</small></button>)}</div>}
              {err.to && <small className="err" role="alert">{err.to}</small>}
            </>}
          </Card>
          <Card title="نمط التنبيه" icon="BellRing">
            <div className="kinds" role="group" aria-label="نمط التنبيه">{KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)}><i className={`k-${k}`}><Icon name={DIRECT_KIND[k].icon} size={19} /></i><b>{DIRECT_KIND[k].label}</b><small>{DIRECT_KIND[k].hint}</small></button>)}</div>
            <Field label="العنوان" error={err.title}>{(p) => <input {...p} maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
            <Field label="النص" error={err.body}>{(p) => <textarea {...p} maxLength={240} value={body} onChange={(e) => setBody(e.target.value)} />}</Field>
          </Card>
        </div>
        <Card title="كما يراه الطالب" icon="Smartphone"><Preview kind={kind} title={title} body={body} /><Btn icon="Send" className="wide" onClick={send}>{to ? `إرسال إلى ${to.name.split(' ')[0]}` : 'إرسال التنبيه'}</Btn></Card>
      </div>
      <Card title="ما أُرسل" icon="ScrollText">
        {sent.length === 0 ? <Empty art="megaphone" title="لم تُرسل تنبيهات بعد" /> : (
          <ul className="list">
            {sent.map((d) => (
              <li key={d.id}>
                <span className={`ico k-${d.kind}`} style={{ color: '#fff' }}><Icon name={DIRECT_KIND[d.kind].icon} /></span>
                <div className="grow"><b>{d.title}</b><span>{d.toName}، {ago(d.at)}</span></div>
                <Badge tone={d.ackAt ? 'ok' : d.shownAt ? 'info' : 'mute'} icon={d.ackAt ? 'Check' : d.shownAt ? 'Eye' : 'Send'}>{d.ackAt ? 'أكّد الاطلاع' : d.shownAt ? 'ظهر على شاشته' : 'أُرسل'}</Badge>
                {accounts[d.to] && !d.ackAt && <Btn size="sm" kind="soft" onClick={() => signIn(d.to)}>عاينه بحسابه</Btn>}
              </li>
            ))}
          </ul>
        )}
        <Callout>في هذا النموذج يصل التنبيه داخل التطبيق. وصوله والتطبيق مغلق يحتاج خادم إشعارات في النسخة النهائية.</Callout>
      </Card>
    </Page>
  )
}
