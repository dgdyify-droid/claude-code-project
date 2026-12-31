import { useState, type FormEvent } from 'react'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, Card, Chips, Empty, Field, Page, Qty, Sheet, Steps } from '../../components/ui'
import { type Desk } from '../../access/types'
import { DESK_COPY, itemById, itemsFor, lineTotal, ORDER_STEPS, type Order } from '../../data/catalog'
import { iqd, time, count, ago } from '../../lib/format'
import { navigate } from '../../lib/router'
import { useMe, useStore } from '../../store'
import { cartKey, placeOrder, setQty, toggleStock } from '../../store/actions'
import { SponsorBanner } from '../growth/SponsorBanner'

const EMPTY = {}
function Cart({ desk, onSent }: { desk: Desk; onSent?: () => void }) {
  const me = useMe()
  const cart = useStore((s) => s.carts[cartKey(me.id, desk)]) ?? EMPTY
  const lines = Object.entries(cart as Record<string, number>).map(([id, qty]) => ({ id, qty }))
  const [name, setName] = useState(me.name)
  const [slot, setSlot] = useState('خلال 15 دقيقة')
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  if (!lines.length) return <Empty icon="ShoppingBasket" title="سلتك فارغة">أضف منتجًا لترى المجموع وموعد الاستلام.</Empty>
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 3) return setErr('اكتب الاسم الذي ستذكره عند الاستلام.')
    if (placeOrder(desk, name, slot, note)) { onSent?.(); navigate('/orders') }
  }
  return (
    <form className="stack" onSubmit={send} noValidate>
      <ul className="list">
        {lines.map((l) => { const it = itemById(l.id)!; return <li key={l.id}><div className="grow"><b>{it.name}</b><span>{iqd(it.price * l.qty)}</span></div><Qty name={it.name} value={l.qty} onChange={(n) => setQty(l.id, n)} /></li> })}
      </ul>
      <Field label="الاسم عند الاستلام" error={err}>{(p) => <input {...p} value={name} onChange={(e) => { setName(e.target.value); setErr('') }} />}</Field>
      <div className="field"><label>وقت الاستلام</label><Chips label="وقت الاستلام" value={slot} onChange={setSlot} options={['خلال 15 دقيقة', 'الاستراحة القادمة', 'بعد الدوام'].map((v) => ({ value: v, label: v }))} /></div>
      <Field label="ملاحظة (اختياري)">{(p) => <input {...p} value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} />}</Field>
      <div className="total"><span>المجموع، يُدفع نقدًا عند الاستلام</span><strong>{iqd(lineTotal(lines))}</strong></div>
      <Btn type="submit" icon="Send" className="wide">إرسال الطلب</Btn>
    </form>
  )
}

export function Shop({ desk }: { desk: Desk }) {
  const me = useMe()
  const copy = DESK_COPY[desk]
  const items = itemsFor(desk)
  const cats = ['الكل', ...new Set(items.map((i) => i.cat))]
  const [cat, setCat] = useState('الكل')
  const [q, setQ] = useState('')
  const [sheet, setSheet] = useState(false)
  const out = useStore((s) => s.stockOut)
  const cart = (useStore((s) => s.carts[cartKey(me.id, desk)]) ?? EMPTY) as Record<string, number>
  const n = Object.values(cart).reduce((a, b) => a + b, 0)
  const list = items.filter((i) => (cat === 'الكل' || i.cat === cat) && (i.name + i.note).includes(q.trim()))
  return (
    <Page title={copy.title} sub={copy.sub}>
      <div className="shop">
        <div className="stack grid">
          <Card>
            <div className="shop-tools">
              <label className="search"><Icon name="Search" size={18} /><input type="search" placeholder="ابحث بالاسم" aria-label="ابحث عن منتج" value={q} onChange={(e) => setQ(e.target.value)} /></label>
              <Chips label="الأقسام" value={cat} onChange={setCat} options={cats.map((c) => ({ value: c, label: c }))} />
            </div>
            {list.length === 0 && <Empty icon="Search" title="لا نتائج مطابقة"><Btn size="sm" kind="soft" onClick={() => { setQ(''); setCat('الكل') }}>عرض كل الأصناف</Btn></Empty>}
            <ul className="items">
              {list.map((i) => {
                const off = out.includes(i.id)
                return (
                  <li key={i.id} className={off ? 'off' : ''}>
                    <span className="item-ico"><Icon name={i.icon} size={30} /></span>
                    <div className="item-txt"><b>{i.name}</b><small>{i.note}</small><strong>{iqd(i.price)}</strong></div>
                    {off ? <Badge>نفد</Badge> : cart[i.id] ? <Qty name={i.name} value={cart[i.id]} onChange={(v) => setQty(i.id, v)} /> : <Btn size="sm" kind="soft" icon="Plus" aria-label={`إضافة ${i.name}`} onClick={() => setQty(i.id, 1)}>أضف</Btn>}
                  </li>
                )
              })}
            </ul>
          </Card>
          {desk !== 'library' && <SponsorBanner place={desk === 'market' ? 'صفحة السوبرماركت' : 'صفحة الكافتيريا'} />}
        </div>
        <Card title="سلتك" icon="ShoppingBasket" className="cart-side"><Cart desk={desk} /></Card>
      </div>
      {n > 0 && <button type="button" className="cart-bar" onClick={() => setSheet(true)}><span>{count(n, 'قطعة واحدة', 'قطعتان', 'قطع', 'قطعة')}</span><b>عرض السلة</b><strong>{iqd(lineTotal(Object.entries(cart).map(([id, qty]) => ({ id, qty }))))}</strong></button>}
      {sheet && <Sheet title="سلتك" onClose={() => setSheet(false)}><Cart desk={desk} onSent={() => setSheet(false)} /></Sheet>}
    </Page>
  )
}

function OrderCard({ o }: { o: Order }) {
  const ready = o.status === 2
  return (
    <Card title={`${DESK_COPY[o.desk].title}، طلب ${o.no}`} icon={({ market: 'ShoppingBasket', library: 'LibraryBig', cafeteria: 'UtensilsCrossed' } as const)[o.desk]} action={<Badge tone={ready ? 'ok' : 'info'} icon={ready ? 'PackageCheck' : 'Clock'}>{ready ? 'جاهز للاستلام' : 'قيد العمل'}</Badge>}>
      <div className="grid g2">
        <Steps steps={ORDER_STEPS[o.desk]} at={o.status} times={o.times.map((t) => (t ? time(t) : undefined))} />
        <div className="stack">
          {ready && <div className="pick"><span>عند {DESK_COPY[o.desk].pickup} اذكر اسمك</span><strong>{o.name}</strong><span>وادفع نقدًا {iqd(o.total)}</span></div>}
          <ul className="ord-lines">{o.lines.map((l) => <li key={l.id}><b>{l.qty}×</b> {itemById(l.id)?.name}</li>)}</ul>
          {!ready && <p className="sub">الموعد: {o.slot}. المجموع {iqd(o.total)} نقدًا.</p>}
          {!ready && <p className="muted">للتجربة: بدّل إلى حساب مكتب الخدمات لتجهيز الطلب.</p>}
        </div>
      </div>
    </Card>
  )
}
export function OrdersPage() {
  const me = useMe()
  const mine = useStore((s) => s.orders).filter((o) => o.accountId === me.id)
  const open = mine.filter((o) => o.status < 3).sort((a, b) => b.status - a.status)
  const past = mine.filter((o) => o.status === 3)
  return (
    <Page title="طلباتي" sub="كل طلباتك من السوبرماركت والمكتبة والكافتيريا في مكان واحد.">
      {open.length === 0 && <Card><Empty icon="Package" title="لا طلبات مفتوحة"><div className="row"><Btn size="sm" onClick={() => navigate('/cafeteria')}>الكافتيريا</Btn><Btn size="sm" kind="soft" onClick={() => navigate('/library')}>المكتبة</Btn></div></Empty></Card>}
      {open.map((o) => <OrderCard key={o.id} o={o} />)}
      {past.length > 0 && <Card title="طلبات سابقة" icon="Clock"><ul className="list">{past.map((o) => <li key={o.id}><div className="grow"><b>{DESK_COPY[o.desk].title}، طلب {o.no}</b><span>{ago(o.at)}</span></div><b>{iqd(o.total)}</b><Badge tone="ok">استُلم</Badge></li>)}</ul></Card>}
    </Page>
  )
}

export function StockPage() {
  const me = useMe()
  const out = useStore((s) => s.stockOut)
  const items = itemsFor(me.desk!)
  return (
    <Page title="توفر الأصناف" sub="إيقاف الصنف يمنع طلبه فورًا في حسابات الطلبة.">
      <Card>
        <ul className="list">
          {items.map((i) => { const off = out.includes(i.id); return (
            <li key={i.id}><span className="ico"><Icon name={i.icon} /></span><div className="grow"><b>{i.name}</b><span>{i.note}، {iqd(i.price)}</span></div>
              <button type="button" role="switch" aria-checked={!off} aria-label={`توفر ${i.name}`} className="switch-btn" onClick={() => toggleStock(i.id)}><i /><span>{off ? 'نفد' : 'متوفر'}</span></button></li>
          ) })}
        </ul>
      </Card>
      <Callout>الأسعار والكميات في هذا النموذج تجريبية.</Callout>
    </Page>
  )
}
