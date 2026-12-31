import { useEffect, useState, type FormEvent } from 'react'
import { Emblem } from '../../components/Emblem'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Field, Page, Sheet, Stat } from '../../components/ui'
import { PHOTO_FEE, VAULT_PIN, type Release } from '../../data/finance'
import { ago, dateTime, iqd, latinDigits, num, pct } from '../../lib/format'
import { useCan, useMe, useStore } from '../../store'
import { rejectRelease, requestRelease, signRelease, vaultOpened, vaultTotals } from '../../store/actions'

function Lock({ onOpen }: { onOpen: () => void }) {
  const [pin, setPin] = useState('')
  const [err, setErr] = useState('')
  const go = (e: FormEvent) => {
    e.preventDefault()
    const ok = latinDigits(pin) === VAULT_PIN
    vaultOpened(ok)
    if (ok) onOpen()
    else { setErr('الرمز غير صحيح. سُجّلت المحاولة في سجل التدقيق.'); setPin('') }
  }
  return (
    <form className="card card-navy lock" onSubmit={go}>
      <Emblem />
      <Icon name="LockKeyhole" size={34} />
      <h1>خزنة صور التخرج</h1>
      <p className="sub">صفحة سرية للإدارة التنفيذية والمالية. لا يظهر وجودها لأي حساب آخر.</p>
      <Field label="رمز الصلاحية العليا" hint={`الرمز التجريبي: ${VAULT_PIN}`} error={err}>{(p) => <input {...p} type="password" inputMode="numeric" maxLength={4} autoComplete="off" dir="ltr" className="otp" value={pin} onChange={(e) => { setPin(e.target.value); setErr('') }} />}</Field>
      <Btn type="submit" kind="gold" icon="KeyRound" className="wide">فتح الخزنة</Btn>
    </form>
  )
}

function Sign({ label, s }: { label: string; s?: { by: string; at: number } }) {
  return <div className={`sign ${s ? 'on' : ''}`}><Icon name={s ? 'Check' : 'PenLine'} size={18} /><div><b>{label}</b><small>{s ? `${s.by}، ${dateTime(s.at)}` : 'لم يوقّع بعد'}</small></div></div>
}

function ReleaseRow({ r }: { r: Release }) {
  const me = useMe()
  const side = me.unit!
  const done = !!r.finance && !!r.executive
  return (
    <li className="rel">
      <div className="row spread">
        <div className="stack-s"><b>{r.title}</b><small className="muted">{r.kind}، {r.beneficiary}، فاتورة <bdi dir="ltr">{r.invoice}</bdi></small></div>
        <strong className="rel-amt">{iqd(r.amount)}</strong>
      </div>
      <div className="signs"><Sign label="توقيع المالية" s={r.finance} /><Sign label="توقيع التنفيذية" s={r.executive} /></div>
      <div className="row spread">
        {r.rejected ? <Badge tone="bad">رفضه {r.rejected.by}</Badge> : done ? <Badge tone="ok">صُرف وموثّق</Badge> : <Badge tone="warn">بانتظار التوقيع الثاني</Badge>}
        {!done && !r.rejected && (
          <div className="row">
            {!r[side] ? <Btn size="sm" icon="PenLine" onClick={() => signRelease(r.id)}>توقيع والموافقة</Btn> : <span className="muted">وقّعت أنت. لا يمكنك التوقيع عن الطرف الآخر.</span>}
            <Btn size="sm" kind="bad" onClick={() => rejectRelease(r.id)}>رفض</Btn>
          </div>
        )}
      </div>
    </li>
  )
}

function RequestSheet({ free, onClose }: { free: number; onClose: () => void }) {
  const [f, set] = useState({ title: '', beneficiary: 'المطبعة المتعاقدة', kind: 'طباعة' as Release['kind'], amount: '', invoice: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const amount = Number(latinDigits(f.amount).replace(/[,\s]/g, ''))
  const go = (e: FormEvent) => {
    e.preventDefault()
    const x: Record<string, string> = {}
    if (f.title.trim().length < 4) x.title = 'اكتب غرض الصرف.'
    if (!f.invoice.trim()) x.invoice = 'رقم الفاتورة مطلوب للتوثيق.'
    if (!(amount > 0)) x.amount = 'اكتب المبلغ بالأرقام.'
    else if (amount > free) x.amount = `أكبر من المتاح: ${iqd(free)}`
    setErr(x)
    if (!Object.keys(x).length && requestRelease({ ...f, title: f.title.trim(), invoice: f.invoice.trim(), amount })) onClose()
  }
  return (
    <Sheet title="طلب صرف جديد" onClose={onClose}>
      <form className="stack" onSubmit={go} noValidate>
        <Field label="الغرض" error={err.title}>{(p) => <input {...p} value={f.title} onChange={(e) => set({ ...f, title: e.target.value })} />}</Field>
        <div className="grid g2">
          <Field label="النوع">{(p) => <select {...p} value={f.kind} onChange={(e) => set({ ...f, kind: e.target.value as Release['kind'], beneficiary: e.target.value === 'تصوير' ? 'استوديو التصوير المتعاقد' : 'المطبعة المتعاقدة' })}><option>طباعة</option><option>تصوير</option></select>}</Field>
          <Field label="المستفيد">{(p) => <input {...p} value={f.beneficiary} onChange={(e) => set({ ...f, beneficiary: e.target.value })} />}</Field>
          <Field label="المبلغ (د.ع)" hint={`المتاح ${iqd(free)}`} error={err.amount}>{(p) => <input {...p} inputMode="numeric" value={f.amount} onChange={(e) => set({ ...f, amount: e.target.value })} />}</Field>
          <Field label="رقم الفاتورة" error={err.invoice}>{(p) => <input {...p} value={f.invoice} onChange={(e) => set({ ...f, invoice: e.target.value })} />}</Field>
        </div>
        <Btn type="submit" icon="Send">إنشاء الطلب</Btn>
      </form>
    </Sheet>
  )
}

export function VaultPage() {
  const s = useStore()
  const canRequest = useCan('vault.request')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(false)
  // Locks itself when the tab goes to the background as well as on leaving the page.
  useEffect(() => {
    const h = () => document.hidden && setOpen(false)
    document.addEventListener('visibilitychange', h)
    return () => document.removeEventListener('visibilitychange', h)
  }, [])
  if (!open) return <Lock onOpen={() => setOpen(true)} />
  const v = vaultTotals(s)
  const parts = [
    { k: 'صُرف', n: v.released, c: 'p1' },
    { k: 'بانتظار التوقيع', n: v.pending, c: 'p2' },
    { k: 'متاح', n: v.free, c: 'p3' },
  ]
  return (
    <Page title="خزنة صور التخرج" sub="المبالغ المحصّلة من المرحلة المنتهية، ومصاريف التصوير والطباعة الموثقة." action={<div className="row">{canRequest && <Btn kind="gold" icon="Plus" onClick={() => setForm(true)}>طلب صرف</Btn>}<Btn kind="soft" icon="LockKeyhole" onClick={() => setOpen(false)}>إقفال</Btn></div>}>
      <Card tone="navy">
        <div className="vault-top">
          <div className="hero-num"><span>الرصيد المتبقي</span><strong>{iqd(v.balance)}</strong></div>
          <div className="stats"><Stat label="عدد الدافعين" value={num(v.payers)} note={`${pct(v.payers, v.finals)}% من ${num(v.finals)} طالبًا`} /><Stat label="المبلغ المحصَّل" value={iqd(v.collected)} note={`${num(v.payers)} × ${iqd(PHOTO_FEE)}`} /></div>
        </div>
        <div className="seg" role="img" aria-label={parts.map((p) => `${p.k} ${iqd(p.n)}`).join('، ')}>{parts.filter((p) => p.n > 0).map((p) => <i key={p.k} className={p.c} title={`${p.k}: ${iqd(p.n)}`} style={{ flexGrow: p.n }}>{pct(p.n, v.collected) >= 9 ? `${pct(p.n, v.collected)}%` : ''}</i>)}</div>
        <ul className="legend">{parts.map((p) => <li key={p.k}><i className={p.c} />{p.k}<b>{iqd(p.n)}</b></li>)}</ul>
      </Card>
      <Card title="طلبات الصرف والمصاريف الموثقة" icon="FileCheck2">
        <Callout>لا يُصرف أي مبلغ إلا بتوقيعين من حسابين مختلفين: الإدارة المالية والإدارة التنفيذية.</Callout>
        <ul className="rels">{[...s.releases].sort((a, b) => b.at - a.at).map((r) => <ReleaseRow key={r.id} r={r} />)}</ul>
      </Card>
      <Card title="آخر نشاط في الخزنة" icon="ScrollText">
        <ul className="list">{s.audit.filter((e) => /صرف|خزنة/.test(e.action)).slice(0, 5).map((e) => <li key={e.id}><div className="grow"><b>{e.action}</b><span>{e.detail}</span></div><small className="muted">{e.actor}، {ago(e.at)}</small></li>)}</ul>
      </Card>
      {form && <RequestSheet free={v.free} onClose={() => setForm(false)} />}
    </Page>
  )
}
