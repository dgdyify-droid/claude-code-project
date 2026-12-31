import { useEffect, useRef, type CSSProperties } from 'react'
import { DIRECT_KIND, type Direct } from '../data/community'
import { dateTime } from '../lib/format'
import { ackDirect, directShown } from '../store/actions'
import { Art } from './Art'
import { Icon } from './Icon'
import { Badge, Btn } from './ui'

const COLORS = ['#ffd166', '#f0705e', '#6ea0ff', '#7be0ac', '#ffffff']

/** Shows one notice from the administration in the look its sender chose. */
export function Notice({ d, onLater }: { d: Direct; onLater: () => void }) {
  const kind = DIRECT_KIND[d.kind]
  const ref = useRef<HTMLDialogElement>(null)
  const full = d.kind === 'urgent' || d.kind === 'congrats'
  useEffect(() => { directShown(d.id) }, [d.id])
  useEffect(() => { const el = ref.current; if (!el) return; if (!el.open) el.showModal(); return () => el.close() }, [full])
  const done = () => { ackDirect(d.id); onLater() }
  const from = <small>{d.from}، {dateTime(d.at)}</small>
  if (!full) return (
    <section className={`drop d-${d.kind}`} role="alert" aria-label={kind.label}>
      <div><span className="ico"><Icon name={kind.icon} size={24} /></span><div className="stack-s"><h2>{d.title}</h2><p>{d.body}</p>{from}</div></div>
      <div className="row"><Btn size="sm" kind={d.kind === 'reminder' ? 'main' : 'gold'} icon="Check" onClick={done}>تم الاطلاع</Btn><Btn size="sm" kind="line" onClick={onLater}>لاحقًا</Btn></div>
    </section>
  )
  return (
    <dialog ref={ref} className={`full d-${d.kind}`} aria-label={kind.label} onCancel={(e) => { e.preventDefault(); if (d.kind === 'congrats') done() }}>
      {d.kind === 'congrats' && <div className="bits" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % 5], animationDelay: `${-(i * 0.41) % 3.2}s` } as CSSProperties} />)}</div>}
      <div className="full-card">
        {d.kind === 'urgent' ? <span className="siren"><Icon name="Siren" size={42} /></span> : <Art id="f-grad" size={148} className="bob" />}
        <Badge icon={d.kind === 'urgent' ? 'TriangleAlert' : 'Award'}>{d.kind === 'urgent' ? 'تنبيه عاجل من الإدارة' : 'تهنئة من الإدارة'}</Badge>
        <h1>{d.title}</h1><p>{d.body}</p>{from}
        <Btn kind="soft" className="wide" icon={d.kind === 'urgent' ? 'Check' : 'Heart'} onClick={done}>{d.kind === 'urgent' ? 'اطلعت على التنبيه' : 'شكرًا لكم'}</Btn>
      </div>
    </dialog>
  )
}
