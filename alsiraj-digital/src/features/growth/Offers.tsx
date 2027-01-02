import { useState } from 'react'
import { Icon } from '../../components/Icon'
import { Photo } from '../../components/Photo'
import { Badge, Btn, Callout, Chips, Empty, Facts, Page, Sheet } from '../../components/ui'
import { can } from '../../access/permissions'
import type { Offer, Place } from '../../data/growth'
import { date, iqd } from '../../lib/format'
import { useMe, useStore } from '../../store'
import { hideOffer, saveOffer, tapOffer } from '../../store/actions'

const cut = (o: Offer) => (o.was ? Math.round((1 - o.price / o.was) * 100) : 0)
const useLive = () => {
  const sponsors = useStore((s) => s.sponsors)
  const offers = useStore((s) => s.offers)
  return offers.flatMap((o) => { const sp = sponsors.find((s) => s.id === o.sponsorId); return o.active && sp?.active && o.until > Date.now() ? [{ o, shop: sp.name }] : [] })
}
const Price = ({ o }: { o: Offer }) => <span className="price"><strong>{iqd(o.price)}</strong>{o.was && <s>{iqd(o.was)}</s>}</span>

function OfferCard({ o, onOpen }: { o: Offer; onOpen: () => void }) {
  return (
    <button type="button" className="ad-open" onClick={onOpen} aria-haspopup="dialog">
      <Photo id={o.banner ?? o.image} />
      <div><span className="ad">إعلان تجريبي</span><b>{o.title}</b>{o.line && <small>{o.line}</small>}<Price o={o} /></div>
    </button>
  )
}
function OfferSheet({ o, shop, onClose }: { o: Offer; shop: string; onClose: () => void }) {
  const me = useMe()
  const saved = useStore((s) => s.savedOffers.includes(`${me.id}:${o.id}`))
  return (
    <Sheet title={o.title} onClose={onClose}>
      <Photo id={o.image} alt={o.title} className="big-shot" />
      <div className="row"><Price o={o} />{cut(o) > 0 && <Badge tone="info" icon="Tag">خصم {cut(o)}%</Badge>}</div>
      <Facts rows={[['المتجر', shop], ...(o.line ? [['الوصف', o.line] as [string, string]] : []), ['يسري حتى', date(o.until)]]} />
      <Callout>إعلان تجريبي، والسعر مثال وليس عرضًا قائمًا من المتجر. في النسخة النهائية يكون الشراء من المتجر مباشرة.</Callout>
      <Btn icon={saved ? 'BookmarkCheck' : 'Bookmark'} kind={saved ? 'soft' : 'main'} className="wide" onClick={() => saveOffer(o.id)}>{saved ? 'محفوظ، اضغط للإزالة' : 'احفظ العرض'}</Btn>
    </Sheet>
  )
}

/**
 * The one ad of a fixed position: still, labelled, in the flow of the page and never over it.
 * Hiding it is permanent for that student. An empty position takes no space.
 */
export function AdSlot({ place }: { place: Place }) {
  const me = useMe()
  const hidden = useStore((s) => s.hiddenOffers)
  const list = useLive().filter((x) => x.o.place === place && !hidden.includes(`${me.id}:${x.o.id}`))
  const [open, setOpen] = useState(false)
  const cur = list[0]
  if (!can(me, 'offer.view') || !cur) return null
  return (
    <aside className="ad-card" aria-label="إعلان">
      <OfferCard o={cur.o} onOpen={() => { tapOffer(cur.o.id); setOpen(true) }} />
      <button type="button" className="ad-x" aria-label="إخفاء الإعلان" title="إخفاء الإعلان" onClick={() => hideOffer(cur.o.id)}><Icon name="X" /></button>
      {open && <OfferSheet {...cur} onClose={() => setOpen(false)} />}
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
      {shown.length === 0 ? <Empty icon="Tag" title={f === 'saved' ? 'لم تحفظ عرضًا بعد' : 'لا عروض حاليًا'} /> : <div className="offers">{shown.map(({ o }) => <OfferCard key={o.id} o={o} onOpen={() => { tapOffer(o.id); setOpen(o.id) }} />)}</div>}
      <Callout>أسماء المتاجر هنا أمثلة، ولا تمثل اتفاقًا قائمًا معها.</Callout>
      {cur && <OfferSheet {...cur} onClose={() => setOpen(null)} />}
    </Page>
  )
}
