import { useEffect, useRef, useState } from 'react'
import seal from '../../assets/seal.png'
import { routeAllowed, ROUTES } from '../../access/routes'
import { Icon } from '../../components/Icon'
import { Photo } from '../../components/Photo'
import { Badge, Btn, Callout, Chips, IconBtn } from '../../components/ui'
import { useTheme } from '../../components/Shell'
import { SPOTS, type Spot, type SpotId } from '../../data/campus'
import { DEPARTMENTS } from '../../data/departments'
import { navigate } from '../../lib/router'
import { useMe } from '../../store'
import { openDept } from '../guest/openDept'
import { TourLoading } from './Loading'
import { useSpot } from './openSpot'
import type { Projection, TourScene } from './scene'

const isOpen = (s: Spot) => { const d = new Date(); return d.getDay() < 5 && d.getHours() >= s.hours[0] && d.getHours() < s.hours[1] }
const hour = (h: number) => `${h > 12 ? h - 12 : h} ${h < 12 ? 'ص' : 'م'}`

export default function TourPage() {
  const me = useMe()
  const theme = useTheme()
  const canvas = useRef<HTMLCanvasElement>(null)
  const pins = useRef<Partial<Record<SpotId, HTMLButtonElement | null>>>({})
  const scene = useRef<TourScene | null>(null)
  const [sel, setSel] = useState<SpotId | null>(null)
  const [night, setNight] = useState(theme === 'dark')
  const [state, setState] = useState<'load' | 'ready' | 'failed'>('load')
  const [auto, setAuto] = useState(false)
  const spot = SPOTS.find((s) => s.id === sel) ?? null

  const pick = (id: SpotId | null) => { setSel(id); scene.current?.focus(id) }
  const live = useRef({ pick, night })
  live.current = { pick, night }

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let gone = false
    let shown = false
    const place = (list: Projection[]) => {
      if (!shown) { shown = true; setState('ready') }
      for (const p of list) {
        const el = pins.current[p.id]
        if (!el) continue
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`
        // a pin never sits under the buttons at the top, unless it is the chosen one
        el.style.visibility = p.visible && (p.y > 176 || el.classList.contains('on')) ? 'visible' : 'hidden'
        el.style.zIndex = String(400 - Math.round(p.depth))
      }
    }
    const ro = new ResizeObserver(() => scene.current?.resize())
    const start = async () => {
      const img = new Image()
      img.src = seal
      const [{ createScene }] = await Promise.all([import('./scene'), img.decode(), document.fonts.load("800 40px Own, Vazirmatn", 'جامعة').catch(() => {})])
      if (gone || !canvas.current) return
      scene.current = createScene(canvas.current, { night: live.current.night, calm, seal: img, onPick: (id) => { setAuto(false); live.current.pick(id) }, onProject: place, onDrag: () => setAuto(false) })
      ro.observe(canvas.current.parentElement!)
    }
    // The page appears first, then the campus is built, so the tab never feels stuck.
    const t = setTimeout(() => start().catch(() => { if (!gone) setState('failed') }), 420)
    return () => { gone = true; clearTimeout(t); ro.disconnect(); scene.current?.dispose(); scene.current = null }
  }, [])
  useEffect(() => { setNight(theme === 'dark') }, [theme])
  useEffect(() => { scene.current?.setNight(night) }, [night])
  useEffect(() => { const id = useSpot.getState().id; if (state === 'load' || !id) return; useSpot.setState({ id: null }); pick(id) }, [state])
  const dock = useRef<HTMLDivElement>(null)
  useEffect(() => { dock.current?.querySelector('.chips [aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }, [sel])
  useEffect(() => {
    if (!auto) return
    const i = SPOTS.findIndex((s) => s.id === sel)
    const t = setTimeout(() => { if (i === SPOTS.length - 1) { setAuto(false); pick(null) } else pick(SPOTS[i + 1].id) }, sel ? 6000 : 0)
    return () => clearTimeout(t)
  }, [auto, sel])

  const depts = spot?.building ? DEPARTMENTS.filter((d) => d.building === spot.building) : []
  const route = spot?.route ? ROUTES.find((r) => r.path === spot.route) : undefined
  return (
    <div className={`tour ${night ? 'night' : ''} ${state === 'ready' ? 'ready' : ''}`}>
      <h1 className="vh">الحرم الجامعي</h1>
      <canvas ref={canvas} aria-label="مجسم ثلاثي الأبعاد لحرم جامعة السراج" />
      <TourLoading />
      <div className="pins">
        {SPOTS.map((s) => <button key={s.id} type="button" ref={(el) => { pins.current[s.id] = el }} className={`pin ${sel === s.id ? 'on' : ''}`} aria-label={s.name} aria-pressed={sel === s.id} onClick={() => { setAuto(false); pick(s.id) }}><i><Icon name={s.icon} size={18} /></i><span>{s.name}</span></button>)}
      </div>
      <button type="button" className={`tour-auto ${auto ? 'on' : ''}`} aria-pressed={auto} disabled={state !== 'ready'} onClick={() => { if (auto) return setAuto(false); setSel(null); setAuto(true) }}><Icon name={auto ? 'Pause' : 'Play'} size={18} />{auto ? 'إيقاف' : 'جولة تلقائية'}</button>
      <div className="tour-tools">
        <IconBtn icon={night ? 'Sun' : 'Moon'} label={night ? 'عرض نهاري' : 'عرض ليلي'} onClick={() => setNight(!night)} />
        <IconBtn icon="Plus" label="تقريب" onClick={() => scene.current?.zoom(1)} />
        <IconBtn icon="Minus" label="إبعاد" onClick={() => scene.current?.zoom(-1)} />
        {spot && <IconBtn icon="RotateCcw" label="عرض الحرم كاملًا" onClick={() => { setAuto(false); pick(null) }} />}
      </div>
      {state === 'failed' && <div className="tour-fail"><Callout tone="warn">متصفحك لا يعرض المجسمات. تصفح المباني من القائمة أدناه.</Callout></div>}
      {!spot && state === 'ready' && <p className="tour-note"><span>المجسم وفق مخطط الجامعة، وتوزيع الاستخدامات مبدئي</span></p>}
      <div className="dock" ref={dock}>
        {spot && (
          <section className="spot" key={spot.id} aria-live="polite">
            <header><Photo id={spot.id} className="thumb" /><div><h2>{spot.name}</h2><Badge tone={isOpen(spot) ? 'ok' : 'mute'} icon="Clock">{isOpen(spot) ? 'مفتوح الآن' : 'مغلق الآن'}، {hour(spot.hours[0])} إلى {hour(spot.hours[1])}</Badge></div><IconBtn icon="X" label="إغلاق البطاقة" onClick={() => { setAuto(false); pick(null) }} /></header>
            <p>{spot.text}</p>
            {depts.length > 0 && <div className="row">{depts.map((d) => <button key={d.name} type="button" className="chip" onClick={() => openDept(d.name)}>{d.short}</button>)}</div>}
            {route && routeAllowed(route, me) && <Btn size="sm" onClick={() => navigate(route.path)}>{spot.action}</Btn>}
          </section>
        )}
        <Chips label="مباني الحرم" slide value={sel ?? ('' as SpotId)} onChange={(id) => { setAuto(false); pick(id) }} options={SPOTS.map((s) => ({ value: s.id, label: s.name }))} />
      </div>
    </div>
  )
}
