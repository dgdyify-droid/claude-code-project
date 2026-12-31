import '../src/styles/fonts.css'
import { buildModel, MODEL_IDS } from '../src/three/models'
import { studio } from '../src/three/studio'
import type { ArtId } from '../src/components/Art'

// Development tool: renders every model to a transparent image. Run with `npm run art`.
const canvas = document.getElementById('c') as HTMLCanvasElement
const s = studio(canvas, false)
s.renderer.setPixelRatio(1)
const big = new Set<string>(['dent', 'anes', 'radi', 'dtec', 'biz', 'fin', 'acc', 'siraj', 'campus'])
const render = async (id: ArtId) => {
  await document.fonts.load("700 40px Vazirmatn").catch(() => {})
  const px = big.has(id) ? 440 : 264
  s.renderer.setSize(px * 2, px * 2)
  const m = buildModel(id)
  m.rotation.y = id.startsWith('f-') || id === 'siraj' ? -0.18 : -0.42
  s.scene.add(m)
  s.renderer.render(s.scene, s.camera)
  s.scene.remove(m)
  // Crop to the drawing, then halve for clean edges.
  const src = document.createElement('canvas'); src.width = src.height = px * 2
  const c = src.getContext('2d', { willReadFrequently: true })!; c.drawImage(canvas, 0, 0)
  const d = c.getImageData(0, 0, px * 2, px * 2).data
  let x0 = px * 2, y0 = px * 2, x1 = 0, y1 = 0
  for (let y = 0; y < px * 2; y++) for (let x = 0; x < px * 2; x++) if (d[(y * px * 2 + x) * 4 + 3] > 12) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const side = Math.max(x1 - x0, y1 - y0) + 8, out = document.createElement('canvas'); out.width = out.height = px
  const o = out.getContext('2d')!; o.imageSmoothingQuality = 'high'
  o.drawImage(src, (x0 + x1) / 2 - side / 2, (y0 + y1) / 2 - side / 2, side, side, 0, 0, px, px)
  return out.toDataURL('image/webp', 0.86)
}
Object.assign(window, { MODEL_IDS, render })
