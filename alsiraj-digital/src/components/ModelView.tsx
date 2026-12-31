import { useEffect, useRef, useState } from 'react'
import { Art, type ArtId } from './Art'

/** One of the app's own 3D models, live: it turns slowly and follows the finger. Falls back to its picture. */
export function ModelView({ id, label }: { id: ArtId; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = box.current!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let stop = () => {}
    let gone = false
    const start = async () => {
      const [{ buildModel }, { studio }] = await Promise.all([import('../three/models'), import('../three/studio')])
      if (gone) return
      const s = studio(canvas.current!, true)
      const m = buildModel(id)
      s.scene.add(m)
      const size = () => { const w = el.clientWidth, h = el.clientHeight; s.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); s.renderer.setSize(w, h, false); s.camera.aspect = w / h; s.camera.updateProjectionMatrix() }
      size()
      const ro = new ResizeObserver(size)
      ro.observe(el)
      let yaw = -0.42, pitch = 0, vy = calm ? 0 : 0.35, held: { x: number; y: number } | null = null, raf = 0, last = 0, seen = true
      const down = (e: PointerEvent) => { held = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId) }
      const move = (e: PointerEvent) => { if (!held) return; const dx = e.clientX - held.x; yaw += dx * 0.012; vy = dx * 0.7; pitch = Math.max(-0.5, Math.min(0.7, pitch + (e.clientY - held.y) * 0.007)); held = { x: e.clientX, y: e.clientY } }
      const up = () => { held = null }
      const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
      io.observe(el)
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop)
        const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t
        if (!seen || document.hidden) return
        if (!held) { vy += ((calm ? 0 : 0.35) - vy) * dt * 2.2; yaw += vy * dt; pitch += -pitch * dt * 1.2 }
        m.rotation.set(pitch, yaw, 0)
        m.position.y = calm ? 0 : Math.sin(t / 900) * 0.035
        s.renderer.render(s.scene, s.camera)
      }
      raf = requestAnimationFrame(loop)
      setLive(true)
      stop = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
        el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
        m.traverse((o) => { const x = o as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void; map?: { dispose(): void } | null } }; x.geometry?.dispose(); x.material?.map?.dispose(); x.material?.dispose() })
        s.dispose(); s.renderer.forceContextLoss()
      }
    }
    // Let the pane finish sliding in before the model is built.
    const wait = setTimeout(() => { start().catch(() => setLive(false)) }, 380)
    return () => { gone = true; clearTimeout(wait); stop() }
  }, [id])
  return (
    <div ref={box} className="model" role="img" aria-label={label}>
      <canvas ref={canvas} style={{ opacity: live ? 1 : 0 }} />
      <Art id={id} size={190} className={live ? 'gone' : ''} />
      {live && <small>اسحب المجسم لتدويره</small>}
    </div>
  )
}
