import { useEffect, useRef, useState } from 'react'
import { routeAllowed, ROUTES } from '../../access/routes'
import { Icon } from '../../components/Icon'
import { Badge, Btn, Callout, IconBtn, Page } from '../../components/ui'
import { useTheme } from '../../components/Shell'
import { SPOTS, type Spot, type SpotId } from '../../data/campus'
import { navigate } from '../../lib/router'
import { useMe } from '../../store'
import { toast } from '../../store/toast'
import { createScene, type Projection, type TourScene } from './scene'

const isOpen = (s: Spot) => { const d = new Date(); return d.getDay() < 5 && d.getHours() >= s.hours[0] && d.getHours() < s.hours[1] }
const hour = (h: number) => `${h > 12 ? h - 12 : h}:00 ${h < 12 ? 'ص' : 'م'}`

export default function TourPage() {
  const me = useMe()
  const theme = useTheme()
  const canvas = useRef<HTMLCanvasElement>(null)
  const pins = useRef<Partial<Record<SpotId, HTMLButtonElement | null>>>({})
  const scene = useRef<TourScene | null>(null)
  const [sel, setSel] = useState<SpotId | null>(null)
  const [night, setNight] = useState(theme === 'dark')
  const [failed, setFailed] = useState(false)
  const spot = SPOTS.find((s) => s.id === sel) ?? null

  const pick = (id: SpotId | null) => {
    setSel(id)
    scene.current?.focus(id)
    toast(id ? SPOTS.find((s) => s.id === id)!.name : 'عرض الحرم كاملًا', undefined, 'info')
  }
  const pickRef = useRef(pick)
  pickRef.current = pick

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const place = (list: Projection[]) => {
      for (const p of list) {
        const el = pins.current[p.id]
        if (!el) continue
        el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`
        el.style.visibility = p.visible ? 'visible' : 'hidden'
        el.style.zIndex = String(400 - Math.round(p.depth))
      }
    }
    try {
      scene.current = createScene(canvas.current!, { night, calm, onPick: (id) => pickRef.current(id), onProject: place, onDrag: () => {} })
    } catch {
      setFailed(true)
      return
    }
    const ro = new ResizeObserver(() => scene.current?.resize())
    ro.observe(canvas.current!.parentElement!)
    return () => { ro.disconnect(); scene.current?.dispose(); scene.current = null }
    // The scene is built once; night and focus are pushed into it below.
  }, [])
  useEffect(() => { setNight(theme === 'dark') }, [theme])
  useEffect(() => { scene.current?.setNight(night) }, [night])

  const step = (d: 1 | -1) => { const i = SPOTS.findIndex((s) => s.id === sel); pick(SPOTS[(i + d + SPOTS.length) % SPOTS.length].id) }
  const route = spot?.route ? ROUTES.find((r) => r.path === spot.route) : undefined
  return (
    <Page title="جولة الحرم" sub="اسحب المشهد لتدويره، واضغط على أي مبنى لتقترب منه.">
      <div className={`tour ${night ? 'night' : ''}`}>
        <canvas ref={canvas} aria-label="نموذج ثلاثي الأبعاد للحرم الجامعي" role="img" />
        {!failed && <div className="pins">{SPOTS.map((s) => <button key={s.id} ref={(el) => { pins.current[s.id] = el }} type="button" className={`pin ${sel === s.id ? 'on' : ''}`} onClick={() => pick(s.id)} aria-pressed={sel === s.id} aria-label={s.name}><i><Icon name={s.icon} size={18} /></i><span>{s.name}</span></button>)}</div>}
        {failed && <div className="tour-fail"><Callout tone="warn">لا يدعم هذا المتصفح العرض ثلاثي الأبعاد. اختر المباني من القائمة أدناه لقراءة معلوماتها.</Callout></div>}
        <div className="tour-tools">
          <IconBtn icon={night ? 'Sun' : 'MoonStar'} label={night ? 'نهار' : 'ليل'} onClick={() => { setNight(!night); toast(night ? 'الحرم نهارًا' : 'الحرم ليلًا', undefined, 'info') }} />
          <IconBtn icon="Plus" label="تقريب" onClick={() => scene.current?.zoom(1)} />
          <IconBtn icon="Minus" label="إبعاد" onClick={() => scene.current?.zoom(-1)} />
          <IconBtn icon="RotateCcw" label="عرض الحرم كاملًا" onClick={() => pick(null)} />
        </div>
        {spot && (
          <section className="spot" aria-live="polite">
            <header><h2>{spot.name}</h2><Badge tone={isOpen(spot) ? 'ok' : 'mute'} icon="Clock">{isOpen(spot) ? 'مفتوح الآن' : 'مغلق الآن'}</Badge><IconBtn icon="X" label="إغلاق البطاقة" onClick={() => pick(null)} /></header>
            <p>{spot.text}</p>
            <dl><div><dt>الدوام</dt><dd>{hour(spot.hours[0])} إلى {hour(spot.hours[1])}</dd></div>{spot.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="row">
              {route && routeAllowed(route, me) && <Btn size="sm" onClick={() => navigate(route.path)}>{spot.action}</Btn>}
              <Btn size="sm" kind="line" onClick={() => step(1)}>المحطة التالية</Btn>
            </div>
          </section>
        )}
      </div>
      <div className="chips" role="group" aria-label="مباني الحرم">{SPOTS.map((s) => <button key={s.id} type="button" className="chip" aria-pressed={sel === s.id} onClick={() => pick(s.id)}>{s.name}</button>)}</div>
      <p className="muted">مخطط توضيحي وليس مسحًا للموقع. يُستبدل بالمخطط المعماري الفعلي عند توفره.</p>
    </Page>
  )
}
