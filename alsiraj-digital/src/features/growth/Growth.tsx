import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Field, Page, Sheet, Steps } from '../../components/ui'
import { BOOTHS, PLACE_LABEL, SCHOOL_STEPS, type Place } from '../../data/growth'
import { count, iqd, latinDigits, num } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { addOffer, advanceSchool, joinExpo, toggleOffer, toggleSlot, toggleSponsor } from '../../store/actions'
import { Photo } from '../../components/Photo'
import { shrink } from '../../lib/photo'
import { AdSlot } from './Offers'

const EXAMPLE = 'الأسماء هنا أمثلة وردت في وصف المشروع، ولا تمثل اتفاقيات رعاية قائمة.'

export function PartnersPage() {
  const me = useMe()
  const expo = useStore((s) => s.expo)
  const sponsors = useStore((s) => s.sponsors).filter((s) => s.active)
  const mine = BOOTHS.filter((b) => expo.includes(`${me.id}:${b.id}`))
  return (
    <Page title="المعرض والرعاة" sub="معرض السراج للشركات والفرص داخل الحرم، وعروض الشركاء للطلبة." optional>
      <AdSlot place="home" />
      <div className="grid g21">
        <Card title="مخطط أجنحة المعرض" action={<Badge tone="info" icon="Ticket">{mine.length ? count(mine.length, 'جناح واحد', 'جناحان', 'أجنحة', 'جناحًا') : 'اختر أجنحتك'}</Badge>}>
          <div className="booths">{BOOTHS.map((b) => { const on = expo.includes(`${me.id}:${b.id}`); return <button key={b.id} type="button" aria-pressed={on} onClick={() => joinExpo(b.id, b.label)}><strong dir="ltr">{b.label}</strong><span>{b.field}</span><small>{on ? 'في جولتك' : 'أضف إلى جولتك'}</small></button> })}<div className="aisle">ممر الزوار</div></div>
        </Card>
        <Card title="عروض الشركاء">
          <ul className="list">{sponsors.map((s) => <li key={s.id}><div className="grow"><b>{s.name}</b><span>{s.line}</span></div></li>)}</ul>
          <Callout>{EXAMPLE}</Callout>
        </Card>
      </div>
    </Page>
  )
}

function OfferForm({ onClose }: { onClose: () => void }) {
  const sponsors = useStore((s) => s.sponsors)
  const [f, setF] = useState({ sponsorId: sponsors[0].id, title: '', line: '', price: '', was: '', image: '', place: 'home' as Place })
  const [err, setErr] = useState<{ title?: string; price?: string; was?: string; image?: string }>({})
  const int = (s: string) => Number(latinDigits(s).replace(/[^\d]/g, ''))
  const send = (e: FormEvent) => {
    e.preventDefault()
    const x = { title: f.title.trim().length < 3 ? 'اكتب اسم المنتج.' : undefined, price: int(f.price) > 0 ? undefined : 'اكتب السعر بالدينار.', was: f.was && int(f.was) <= int(f.price) ? 'السعر السابق يجب أن يكون أعلى من السعر الحالي.' : undefined, image: f.image ? undefined : 'أضف صورة المنتج.' }
    setErr(x)
    if (x.title || x.price || x.was || x.image) return
    if (addOffer({ sponsorId: f.sponsorId, title: f.title.trim(), line: f.line.trim(), price: int(f.price), was: f.was ? int(f.was) : undefined, image: f.image, place: f.place })) onClose()
  }
  return (
    <Sheet title="إعلان جديد" onClose={onClose}>
      <form className="stack" onSubmit={send} noValidate>
        <Field label="المتجر">{(p) => <select {...p} value={f.sponsorId} onChange={(e) => setF({ ...f, sponsorId: e.target.value })}>{sponsors.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>}</Field>
        <Field label="اسم المنتج" error={err.title}>{(p) => <input {...p} maxLength={32} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
        <Field label="وصف قصير (اختياري)">{(p) => <input {...p} maxLength={44} value={f.line} onChange={(e) => setF({ ...f, line: e.target.value })} />}</Field>
        <Field label="السعر بالدينار" error={err.price}>{(p) => <input {...p} inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />}</Field>
        <Field label="السعر قبل الخصم (اختياري)" error={err.was}>{(p) => <input {...p} inputMode="numeric" value={f.was} onChange={(e) => setF({ ...f, was: e.target.value })} />}</Field>
        <Field label="مكان الظهور">{(p) => <select {...p} value={f.place} onChange={(e) => setF({ ...f, place: e.target.value as Place })}>{(Object.keys(PLACE_LABEL) as Place[]).map((k) => <option key={k} value={k}>{PLACE_LABEL[k]}</option>)}</select>}</Field>
        <div className="field"><span className="label">صورة المنتج</span><div className="row"><label className="btn btn-soft btn-sm"><Icon name="ImagePlus" size={16} /><span>{f.image ? 'تغيير الصورة' : 'اختيار صورة'}</span><input type="file" accept="image/*" hidden onChange={async (e) => { const x = e.target.files?.[0]; if (x) { const image = await shrink(x, 720).catch(() => ''); setF((v) => ({ ...v, image })); setErr((v) => ({ ...v, image: image ? undefined : 'تعذّر فتح الصورة.' })) } }} /></label>{f.image && <Photo id={f.image} className="thumb" alt="صورة المنتج" />}</div>{err.image && <small className="err" role="alert">{err.image}</small>}</div>
        <Btn type="submit" icon="Check" className="wide">إظهار الإعلان للطلبة</Btn>
      </form>
    </Sheet>
  )
}

export function GrowthPage() {
  const { sponsors, schools, slots, offers } = useStore()
  const [form, setForm] = useState(false)
  return (
    <Page title="الإعلانات والشراكات" sub="أماكن الإعلان داخل التطبيق، والمدارس الثانوية الشريكة، وخانات حملات المؤثرين." optional>
      <Card title="إعلانات المنتجات" action={<Btn size="sm" icon="Plus" onClick={() => setForm(true)}>إعلان جديد</Btn>}>
        <p className="sub">تظهر في أربعة أماكن ثابتة: {Object.values(PLACE_LABEL).join('، ')}. كل إعلان يحمل علامة تميزه عن محتوى الجامعة.</p>
        <ul className="list">
          {offers.map((o) => (
            <li key={o.id}><Photo id={o.image} className="thumb" /><div className="grow"><b>{o.title}</b><span>{sponsors.find((s) => s.id === o.sponsorId)?.name}، {iqd(o.price)}، {PLACE_LABEL[o.place]}</span><small className="muted">{num(o.taps)} مشاهدة للتفاصيل، {num(o.saves)} حفظ</small></div><button type="button" role="switch" aria-checked={o.active} aria-label={`إظهار ${o.title}`} className="switch-btn" onClick={() => toggleOffer(o.id)}><i /><span>{o.active ? 'ظاهر' : 'موقوف'}</span></button></li>
          ))}
        </ul>
      </Card>
      <Card title="المتاجر والرعاة">
        <ul className="list">
          {sponsors.map((s) => (
            <li key={s.id}><span className={`swatch sp-${s.tone}`} /><div className="grow"><b>{s.name}</b><span>{s.kind}، {count(offers.filter((o) => o.sponsorId === s.id).length, 'إعلان واحد', 'إعلانان', 'إعلانات', 'إعلانًا')}</span></div><button type="button" role="switch" aria-checked={s.active} aria-label={`إظهار إعلانات ${s.name}`} className="switch-btn" onClick={() => toggleSponsor(s)}><i /><span>{s.active ? 'ظاهرة' : 'موقوفة'}</span></button></li>
          ))}
        </ul>
        <Callout>{EXAMPLE}</Callout>
      </Card>
      <Card title="المدارس الثانوية الشريكة">
        <div className="grid g2">
          {schools.map((s) => (
            <div key={s.id} className="school">
              <div className="row spread"><div className="stack-s"><b>{s.name}</b><small className="muted">{s.area}</small></div><Badge tone="info" icon="UsersRound">{s.leads ? `${s.leads} مهتمًا` : 'لا مهتمين بعد'}</Badge></div>
              <Steps steps={SCHOOL_STEPS} at={s.step} />
              {s.step < 3 && <Btn size="sm" kind="soft" onClick={() => advanceSchool(s.id)}>نقل إلى: {SCHOOL_STEPS[s.step + 1]}</Btn>}
            </div>
          ))}
        </div>
      </Card>
      <Card title="خانات حملات المؤثرين المحليين">
        <p className="sub">تُدار الخانات بحسب المجال والموسم، دون أسماء أشخاص.</p>
        <ul className="list">
          {slots.map((s) => <li key={s.id}><span className="ico"><Icon name="Megaphone" /></span><div className="grow"><b>{s.field}</b><span>{s.output}، {s.period}</span></div><Badge tone={s.booked ? 'tint' : 'ok'} icon={s.booked ? 'LockKeyhole' : 'Check'}>{s.booked ? 'محجوزة' : 'شاغرة'}</Badge><Btn size="sm" kind="soft" onClick={() => toggleSlot(s.id)}>{s.booked ? 'إخلاء' : 'حجز'}</Btn></li>)}
        </ul>
      </Card>
      {form && <OfferForm onClose={() => setForm(false)} />}
    </Page>
  )
}
