import { useState } from 'react'
import { Art } from '../../components/Art'
import { Badge, Btn, Callout, Chips, Empty, Facts, Link, Page, Sheet } from '../../components/ui'
import { can } from '../../access/permissions'
import type { Offer, Place } from '../../data/growth'
import { date, iqd } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { saveOffer, tapOffer } from '../../store/actions'

const cut = (o: Offer) => (o.was ? Math.round((1 - o.price / o.was) * 100) : 0)
const useLive = () => {
  const sponsors = useStore((s) => s.sponsors)
  const offers = useStore((s) => s.offers)
  return offers.flatMap((o) => { const sp = sponsors.find((s) => s.id === o.sponsorId); return o.active && sp?.active && o.until > Date.now() ? [{ o, shop: sp.name }] : [] })
}

function OfferCard({ o, shop, onOpen }: { o: Offer; shop: string; onOpen: () => void }) {
  return (
    <button type="button" className="offer" onClick={onOpen} aria-haspopup="dialog">
      {cut(o) > 0 && <span className="cut">خصم {cut(o)}%</span>}
      <Art id={o.art} size={96} />
      <div><small>{shop}</small><b>{o.title}</b>{o.line && <small>{o.line}</small>}<span className="price"><strong>{iqd(o.price)}</strong>{o.was && <s>{iqd(o.was)}</s>}</span></div>
    </button>
  )
}
function OfferSheet({ o, shop, onClose }: { o: Offer; shop: string; onClose: () => void }) {
  const me = useMe()
  const saved = useStore((s) => s.savedOffers.includes(`${me.id}:${o.id}`))
  return (
    <Sheet title={o.title} onClose={onClose}>
      <div className="stack" style={{ justifyItems: 'center' }}><Art id={o.art} size={210} className="bob" /><span className="price"><strong style={{ fontSize: 26 }}>{iqd(o.price)}</strong>{o.was && <s>{iqd(o.was)}</s>}{cut(o) > 0 && <Badge tone="bad" icon="Tag">خصم {cut(o)}%</Badge>}</span></div>
      <Facts rows={[['المتجر', shop], ...(o.line ? [['الوصف', o.line] as [string, string]] : []), ['يسري حتى', date(o.until)]]} />
      <Callout>إعلان تجريبي، والسعر مثال وليس عرضًا قائمًا من المتجر. في النسخة النهائية يكون الشراء من المتجر مباشرة.</Callout>
      <Btn icon={saved ? 'BookmarkCheck' : 'Bookmark'} kind={saved ? 'soft' : 'main'} className="wide" onClick={() => saveOffer(o.id)}>{saved ? 'محفوظ، اضغط للإزالة' : 'احفظ العرض'}</Btn>
    </Sheet>
  )
}

/** The ads of one fixed position. Always labelled, only for students, and empty positions take no space. */
export function OfferRail({ place }: { place: Place }) {
  const me = useMe()
  const list = useLive().filter((x) => x.o.place === place)
  const [open, setOpen] = useState<string | null>(null)
  const cur = list.find((x) => x.o.id === open)
  if (!can(me, 'offer.view') || !list.length) return null
  const show = (id: string) => { tapOffer(id); setOpen(id) }
  return (
    <aside className="rail" aria-label="إعلانات المتاجر">
      <header><span className="ad">إعلان تجريبي</span><h2>عروض للطلبة</h2><Link to="/offers" className="quiet">كل العروض</Link></header>
      <ul>{list.map(({ o, shop }) => <li key={o.id}><OfferCard o={o} shop={shop} onOpen={() => show(o.id)} /></li>)}</ul>
      {cur && <OfferSheet {...cur} onClose={() => setOpen(null)} />}
    </aside>
  )
}

export function OffersPage() {
  const me = useMe()
  const list = useLive()
  const saved = useStore((s) => s.savedOffers)
  const [f, setF] = useState('all')
  const [open, setOpen] = useState<string | null>(null)
  const shops = [...new Set(list.map((x) => x.shop))]
  const shown = list.filter(({ o, shop }) => f === 'all' || (f === 'saved' ? saved.includes(`${me.id}:${o.id}`) : shop === f))
  const cur = list.find((x) => x.o.id === open)
  return (
    <Page title="عروض المتاجر" sub="أمثلة على إعلانات المتاجر للطلبة، بأسعار غير حقيقية.">
      <Chips slide label="تصفية العروض" value={f} onChange={setF} options={[{ value: 'all', label: 'الكل' }, { value: 'saved', label: 'محفوظاتي' }, ...shops.map((s) => ({ value: s, label: s }))]} />
      {shown.length === 0 ? <Empty art="tag" title={f === 'saved' ? 'لم تحفظ عرضًا بعد' : 'لا عروض حاليًا'} /> : <div className="offers">{shown.map(({ o, shop }) => <OfferCard key={o.id} o={o} shop={shop} onOpen={() => { tapOffer(o.id); setOpen(o.id) }} />)}</div>}
      <Callout>أسماء المتاجر هنا أمثلة، ولا تمثل اتفاقًا قائمًا معها.</Callout>
      {cur && <OfferSheet {...cur} onClose={() => setOpen(null)} />}
    </Page>
  )
}
