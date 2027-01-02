import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Chips, Empty, Field, Page, Segs, Sheet } from '../../components/ui'
import { LOST_CATS, LOST_PLACES, matchesFor, type LostItem } from '../../data/community'
import { ago, count } from '../../lib/format'
import { shrink } from '../../lib/photo'
import { useMe, useStore } from '../../store'
import { claimItem, reportItem, settleItem } from '../../store/actions'

const iconOf = (cat: string) => LOST_CATS.find((c) => c.id === cat)?.icon ?? 'PackageSearch'
type Kind = LostItem['type']

function Report({ first, onClose }: { first: Kind; onClose: () => void }) {
  const all = useStore((s) => s.lost)
  const [type, setType] = useState<Kind>(first)
  const [cat, setCat] = useState('')
  const [title, setTitle] = useState('')
  const [place, setPlace] = useState(LOST_PLACES[0])
  const [note, setNote] = useState('')
  const [image, setImage] = useState<string | undefined>()
  const [err, setErr] = useState<{ cat?: string; title?: string }>({})
  const near = cat ? matchesFor({ id: '', type, cat }, all) : []
  const send = (e: FormEvent) => {
    e.preventDefault()
    const x = { cat: cat ? undefined : 'اختر نوع الغرض.', title: title.trim().length < 3 ? 'اكتب وصفًا قصيرًا، مثل: مفتاح مع علاقة سوداء.' : undefined }
    setErr(x)
    if (x.cat || x.title) return
    if (reportItem({ type, cat, title: title.trim(), place, note: note.trim(), image })) onClose()
  }
  return (
    <Sheet title={type === 'lost' ? 'أبلغ عن مفقود' : 'سجّل ما وجدته'} onClose={onClose}>
      <form className="stack" onSubmit={send} noValidate>
        <Segs label="نوع البلاغ" value={type} onChange={setType} options={[{ value: 'lost', label: 'ضاع مني', icon: 'Search' }, { value: 'found', label: 'وجدته', icon: 'PackageCheck' }]} />
        <div className="cat-pick" role="group" aria-label="نوع الغرض">{LOST_CATS.map((c) => <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => { setCat(c.id); setErr({ ...err, cat: undefined }) }}><Icon name={c.icon} size={26} />{c.label}</button>)}</div>
        {err.cat && <small className="err" role="alert">{err.cat}</small>}
        {near.length > 0 && <Callout tone="tint">يوجد {count(near.length, 'بلاغ مشابه', 'بلاغان مشابهان', 'بلاغات مشابهة', 'بلاغًا مشابهًا')}: {near.map((n) => n.title).join('، ')}</Callout>}
        <Field label="وصف الغرض" error={err.title}>{(p) => <input {...p} maxLength={60} value={title} onChange={(e) => { setTitle(e.target.value); setErr({ ...err, title: undefined }) }} />}</Field>
        <Field label={type === 'lost' ? 'أين تتوقع أنه ضاع' : 'أين وجدته'}>{(p) => <select {...p} value={place} onChange={(e) => setPlace(e.target.value)}>{LOST_PLACES.map((x) => <option key={x}>{x}</option>)}</select>}</Field>
        <Field label="تفاصيل (اختياري)" hint={type === 'found' ? 'لا تكتب العلامة المميزة هنا. اسأل عنها من يطالب بالغرض.' : undefined}>{(p) => <textarea {...p} maxLength={160} value={note} onChange={(e) => setNote(e.target.value)} />}</Field>
        <div className="row"><label className="btn btn-soft btn-sm"><Icon name="ImagePlus" size={16} /><span>{image ? 'تغيير الصورة' : 'إضافة صورة'}</span><input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImage(await shrink(f, 640).catch(() => undefined)) }} /></label>{image && <span className="extra"><img className="shot" src={image} alt="صورة الغرض" /></span>}</div>
        <Btn type="submit" icon="Send" className="wide">{type === 'lost' ? 'نشر البلاغ' : 'تسجيل الموجود'}</Btn>
      </form>
    </Sheet>
  )
}

function Claim({ item, onClose }: { item: LostItem; onClose: () => void }) {
  const [mark, setMark] = useState('')
  const [err, setErr] = useState('')
  const found = item.type === 'found'
  return (
    <Sheet title={found ? 'هذا الغرض لي' : 'وجدت هذا الغرض'} onClose={onClose}>
      <form className="stack" noValidate onSubmit={(e) => { e.preventDefault(); if (found && mark.trim().length < 4) return setErr('اكتب علامة لا يعرفها إلا صاحب الغرض.'); claimItem(item.id, mark.trim()); onClose() }}>
        <div className="who"><span className="ico"><Icon name={iconOf(item.cat)} size={22} /></span><div><b>{item.title}</b><span>{item.place}</span></div></div>
        {found ? <Field label="العلامة المميزة" hint="مثل خدش أو ملصق أو اسم مكتوب. تصل إلى من وجد الغرض فقط." error={err}>{(p) => <textarea {...p} maxLength={120} value={mark} onChange={(e) => { setMark(e.target.value); setErr('') }} />}</Field> : <Callout>سلّم الغرض إلى مكتب الأمانات في المبنى الرئيسي. يصل صاحبه إشعار ليراجع المكتب.</Callout>}
        <Btn type="submit" icon="Check" className="wide">{found ? 'إرسال المطالبة' : 'أبلغ صاحبه'}</Btn>
      </form>
    </Sheet>
  )
}

function Row({ x, onClaim }: { x: LostItem; onClaim: (x: LostItem) => void }) {
  const me = useMe()
  const mine = x.by === me.id
  const claimed = x.claim?.by === me.id
  return (
    <li className={x.status === 'returned' ? 'done' : ''}>
      {x.image ? <img src={x.image} alt={x.title} /> : <span className="ico"><Icon name={iconOf(x.cat)} size={30} /></span>}
      <div>
        <div className="row"><b>{x.title}</b></div>
        <div className="row"><Badge tone={x.status === 'returned' ? 'ok' : x.type === 'lost' ? 'warn' : 'info'} icon={x.status === 'returned' ? 'Check' : x.type === 'lost' ? 'Search' : 'PackageCheck'}>{x.status === 'returned' ? 'عاد إلى صاحبه' : x.type === 'lost' ? 'مفقود' : 'موجود'}</Badge>{mine && <Badge tone="tint" icon="UserRound">بلاغك</Badge>}</div>
        <small className="muted">{x.place}، {ago(x.at)}</small>
        {x.note && <p>{x.note}</p>}
      </div>
      {x.status !== 'returned' && (
        <footer>
          {!mine && x.status === 'open' && <Btn size="sm" kind="soft" icon={x.type === 'found' ? 'PackageCheck' : 'Check'} onClick={() => onClaim(x)}>{x.type === 'found' ? 'هذا لي' : 'وجدته'}</Btn>}
          {!mine && x.status === 'claimed' && <p className="muted">{claimed ? (x.type === 'found' ? 'أُرسلت علامتك المميزة، بانتظار التأكيد.' : 'أُبلغ صاحب الغرض، سلّمه إلى مكتب الأمانات.') : 'توجد مطالبة قيد المراجعة.'}</p>}
          {mine && x.claim && x.type === 'found' && <><Callout tone="tint">العلامة التي ذكرها المطالب: {x.claim.mark}</Callout><div className="row"><Btn size="sm" icon="Check" onClick={() => settleItem(x.id, true)}>العلامة مطابقة</Btn><Btn size="sm" kind="line" onClick={() => settleItem(x.id, false)}>غير مطابقة</Btn></div></>}
          {mine && x.claim && x.type === 'lost' && <Callout tone="ok">وُجد غرضك. راجع مكتب الأمانات في المبنى الرئيسي.</Callout>}
          {mine && !(x.claim && x.type === 'found') && <Btn size="sm" kind="line" icon="Check" onClick={() => settleItem(x.id, true)}>{x.type === 'lost' ? 'استلمته، أغلق البلاغ' : 'أُعيد إلى صاحبه'}</Btn>}
        </footer>
      )}
    </li>
  )
}

export function LostPage() {
  const me = useMe()
  const all = useStore((s) => s.lost)
  const [tab, setTab] = useState<Kind | 'mine'>('found')
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [form, setForm] = useState<Kind | null>(null)
  const [claim, setClaim] = useState<LostItem | null>(null)
  const list = all.filter((x) => (tab === 'mine' ? x.by === me.id || x.claim?.by === me.id : x.type === tab) && (cat === 'all' || x.cat === cat) && (x.title + x.place + x.note).includes(q.trim())).sort((a, b) => Number(a.status === 'returned') - Number(b.status === 'returned') || b.at - a.at)
  return (
    <Page title="المفقودات والموجودات" sub="بلّغ عما ضاع منك، أو سجّل ما وجدته. التسليم في مكتب الأمانات بالمبنى الرئيسي.">
      <div className="row"><Btn icon="Search" onClick={() => setForm('lost')}>ضاع مني شيء</Btn><Btn kind="tint" icon="PackageCheck" onClick={() => setForm('found')}>وجدت شيئًا</Btn></div>
      <Segs label="القائمة" value={tab} onChange={setTab} options={[{ value: 'found', label: 'الموجودات' }, { value: 'lost', label: 'المفقودات' }, { value: 'mine', label: 'بلاغاتي' }]} />
      <label className="search"><Icon name="Search" size={18} /><input type="search" placeholder="ابحث باسم الغرض أو المكان" aria-label="ابحث في البلاغات" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <Chips slide label="نوع الغرض" value={cat} onChange={setCat} options={[{ value: 'all', label: 'كل الأنواع' }, ...LOST_CATS.map((c) => ({ value: c.id, label: c.label }))]} />
      {list.length === 0 ? <Empty pose="sit" title={tab === 'mine' ? 'لا بلاغات باسمك' : 'لا نتائج هنا'}>{tab === 'mine' ? 'عندما تضيف بلاغًا أو تطالب بغرض يظهر هنا.' : 'جرّب نوعًا آخر أو أضف بلاغًا.'}</Empty> : <ul className="lost">{list.map((x) => <Row key={x.id} x={x} onClaim={setClaim} />)}</ul>}
      <Callout>لا تظهر أسماء أصحاب البلاغات ولا أرقام هواتفهم لبقية الحسابات.</Callout>
      {form && <Report first={form} onClose={() => setForm(null)} />}
      {claim && <Claim item={claim} onClose={() => setClaim(null)} />}
    </Page>
  )
}
