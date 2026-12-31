import { FONT, paint } from '../../three/kit'
import * as THREE from 'three'

const r = (i: number) => { const v = Math.sin(i * 91.7 + 3.1) * 24634.6345; return v - Math.floor(v) }
const speckle = (c: CanvasRenderingContext2D, w: number, h: number, amount: number) => { const im = c.getImageData(0, 0, w, h); let s = 7; for (let i = 0; i < im.data.length; i += 4) { s = (s * 16807) % 2147483647; const n = (s / 2147483647 - 0.5) * amount; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n } c.putImageData(im, 0, 0) }

/** Limestone cladding in a running bond, 7.2 m to a side. The bump version is the same courses in grey. */
export const stone = (bump = false) => { const t = paint(1024, 1024, (c, w, h) => {
  const rows = 16, cols = 6, bh = h / rows, bw = w / cols
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) {
    const k = r(((x + cols) % cols) + y * 17), px = x * bw + (y % 2) * bw * 0.5
    if (bump) c.fillStyle = `rgb(${200 + k * 34},${200 + k * 34},${200 + k * 34})`; else c.fillStyle = `hsl(${39 + k * 4}, ${15 + k * 7}%, ${85 + k * 5.5}%)`
    c.fillRect(px, y * bh, bw, bh)
    c.fillStyle = bump ? '#5a5a5a' : 'rgba(134,122,102,.42)'; c.fillRect(px, y * bh, bw, bump ? 5 : 3); c.fillRect(px, y * bh, bump ? 5 : 3, bh)
    if (!bump) { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(px + 3, y * bh + 3, bw - 3, 2); c.strokeStyle = 'rgba(150,130,100,.12)'; for (let i = 0; i < 4; i++) { const yy = y * bh + r(i + k * 90) * bh; c.beginPath(); c.moveTo(px + 6, yy); c.bezierCurveTo(px + bw * 0.3, yy + 9, px + bw * 0.6, yy - 9, px + bw - 6, yy + 4); c.stroke() } }
  }
  speckle(c, w, h, bump ? 26 : 13)
}); if (bump) t.colorSpace = THREE.NoColorSpace; return t }

/** Noisy ground: asphalt, gravel, soil, and with `blades` short grass. */
export const grain = (base: string, noise: number, patch: number, blades = false) => paint(512, 512, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h)
  for (let i = 0; i < 70; i++) { const x = r(i) * w, y = r(i + 100) * h, q = 40 + r(i + 200) * 90; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); g.addColorStop(0, i % 2 ? `rgba(0,0,0,${patch * 0.5})` : `rgba(255,255,220,${patch * 0.42})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x + dx - q, y + dy - q, q * 2, q * 2) } }
  if (blades) for (let i = 0; i < 5200; i++) { const x = r(i) * w, y = r(i + 9000) * h, l = 4 + r(i + 50) * 7; c.strokeStyle = r(i + 1) > 0.5 ? 'rgba(20,50,8,.24)' : 'rgba(214,236,140,.2)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r(i + 3) - 0.5) * 6, y - l); c.stroke() }
  speckle(c, w, h, noise)
})
export const pavers = () => paint(512, 512, (c, w, h) => {
  const n = 7, s = w / n
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = r(x + y * 13); c.fillStyle = `hsl(${34 + k * 8}, ${9 + k * 6}%, ${74 + k * 6}%)`; c.fillRect(x * s, y * s, s, s); c.strokeStyle = 'rgba(95,88,74,.42)'; c.lineWidth = 2; c.strokeRect(x * s + 1, y * s + 1, s - 2, s - 2) }
  speckle(c, w, h, 20)
})
export const leaves = () => { const t = paint(256, 256, (c) => {
  for (let i = 0; i < 150; i++) { const a = r(i) * 6.283, q = Math.sqrt(r(i + 60)) * 106, x = 128 + Math.cos(a) * q, y = 128 + Math.sin(a) * q; c.save(); c.translate(x, y); c.rotate(r(i + 120) * 6.283); c.fillStyle = `hsl(${86 + r(i + 7) * 26}, ${38 + r(i + 8) * 20}%, ${26 + r(i + 9) * 22}%)`; c.beginPath(); c.ellipse(0, 0, 15 + r(i + 11) * 8, 6.5 + r(i + 12) * 3, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,210,.2)'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); c.restore() }
}); return t }
/** Rounded, blurred footprint used as a contact shadow. */
export const soft = () => paint(256, 256, (c) => { c.filter = 'blur(17px)'; c.fillStyle = 'rgba(28,24,18,.55)'; c.beginPath(); c.roundRect(34, 34, 188, 188, 10); c.fill() })
export const pitch = () => paint(600, 1000, (c, w, h) => {
  for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#4f9a3f' : '#5aa648'; c.fillRect(0, (i * h) / 10, w, h / 10) }
  speckle(c, w, h, 26); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 6; c.strokeRect(26, 26, w - 52, h - 52); c.beginPath(); c.moveTo(26, h / 2); c.lineTo(w - 26, h / 2); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 92, 0, 7); c.stroke()
  for (const s of [0, 1]) { c.strokeRect(w / 2 - 130, s ? h - 156 : 26, 260, 130); c.beginPath(); c.arc(w / 2, s ? h - 156 : 156, 56, s ? Math.PI : 0, s ? 0 : Math.PI); c.stroke() }
})
export const court = () => paint(520, 880, (c, w, h) => {
  c.fillStyle = '#a33f33'; c.fillRect(0, 0, w, h); c.fillStyle = '#c55a45'; c.fillRect(40, 40, w - 80, h - 80); speckle(c, w, h, 16)
  c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(40, 40, w - 80, h - 80); c.beginPath(); c.moveTo(40, h / 2); c.lineTo(w - 40, h / 2); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 66, 0, 7); c.stroke()
  for (const s of [0, 1]) { c.fillStyle = '#7d2c25'; c.fillRect(w / 2 - 74, s ? h - 230 : 40, 148, 190); c.strokeRect(w / 2 - 74, s ? h - 230 : 40, 148, 190); c.beginPath(); c.arc(w / 2, s ? h - 60 : 60, 190, s ? Math.PI : 0, s ? 0 : Math.PI); c.stroke() }
})

/* ---- lettering, following the photo of the gate and the roof ---- */
export const sign = (seal: HTMLImageElement) => paint(2048, 166, (c, w, h) => {
  c.fillStyle = '#1f2f8f'; c.textBaseline = 'middle'
  c.font = `800 92px ${FONT}`; c.textAlign = 'left'; c.direction = 'ltr'; c.fillText('AL - SIRAJ UNIVERSITY', 34, h * 0.6, 850)
  c.font = `800 106px ${FONT}`; c.textAlign = 'right'; c.direction = 'rtl'; c.fillText('جامعة السراج', w - 40, h * 0.56, 720)
  c.font = `600 37px ${FONT}`; c.textAlign = 'center'; c.fillText('وزارة التعليم العالي والبحث العلمي', w / 2 + 10, 24, 640)
  c.drawImage(seal, w / 2 - 50, 50, 112, 112)
})
export const redSign = () => paint(1024, 224, (c, w, h) => { c.fillStyle = 'rgba(150,24,18,.62)'; for (let y = 14; y < h - 8; y += 22) c.fillRect(8, y, w - 16, 5); c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 168px ${FONT}`; c.shadowColor = '#ff2a1c'; c.shadowBlur = 16; c.fillStyle = '#f2281b'; c.fillText('جامعة السراج', w / 2, h / 2 + 8, w - 50) })
export const crest = (seal: HTMLImageElement) => paint(256, 256, (c) => { c.fillStyle = '#e8b63a'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.drawImage(seal, 10, 10, 236, 236) })
export const flag = () => paint(480, 300, (c, w) => { c.fillStyle = '#ce1126'; c.fillRect(0, 0, w, 100); c.fillStyle = '#fff'; c.fillRect(0, 100, w, 100); c.fillStyle = '#000'; c.fillRect(0, 200, w, 100); c.fillStyle = '#007a3d'; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 74px ${FONT}`; c.fillText('الله أكبر', w / 2, 154) })

/** Lamps, blinds and dark corners seen through the glass at night, so that lit windows are not one flat colour. */
export const rooms = () => paint(512, 512, (c, w, h) => {
  let s = 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const px = (x * w) / 4, py = (y * h) / 4, k = 0.45 + r() * 0.55
    const g = c.createLinearGradient(0, py, 0, py + h / 4)
    g.addColorStop(0, `rgba(255,232,190,${k})`); g.addColorStop(0.3, `rgba(255,205,140,${k * 0.85})`); g.addColorStop(1, `rgba(120,70,30,${k * 0.6})`)
    c.fillStyle = '#1a0f06'; c.fillRect(px, py, w / 4, h / 4); c.fillStyle = g; c.fillRect(px, py, w / 4, h / 4)
    if (r() > 0.5) { c.fillStyle = 'rgba(60,36,18,.55)'; const n = 2 + Math.floor(r() * 4); for (let i = 0; i < n; i++) c.fillRect(px, py + i * 9, w / 4, 5) }
    if (r() > 0.45) { c.fillStyle = 'rgba(40,22,12,.6)'; c.fillRect(px + 14 + r() * 60, py + 74, 34, 54) }
  }
})
