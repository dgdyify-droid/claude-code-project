import * as THREE from 'three'
import type { ArtId } from '../components/Art'
import { ball, blob, FONT, kit, limb, paint, smin, type Kit, type Sdf, type Vec } from './kit'

const heart = () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.75, 0, -0.55, 0.55, -0.25, 0.5); s.bezierCurveTo(-0.08, 0.48, 0, 0.32, 0, 0.26); s.bezierCurveTo(0, 0.32, 0.08, 0.48, 0.25, 0.5); s.bezierCurveTo(0.55, 0.55, 0.75, 0, 0, -0.5); return s }
const starPts = (R: number, r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q] })
const tooth = (): Sdf => {
  const parts: [Sdf, number][] = [[ball([0, 0.3, 0], 1, [0.8, 0.52, 0.7]), 0], ...([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).flatMap(([a, b]): [Sdf, number][] => [[ball([a * 0.42, 0.66, b * 0.34], 0.3), 0.22], [limb([a * 0.42, 0, b * 0.32], [a * 0.5, -1.02, b * 0.34], 0.32, 0.1), 0.34]])]
  return (x, y, z) => parts.reduce((d, [f, k]) => (k ? smin(d, f(x, y, z), k) : f(x, y, z)), 9)
}

/** The mascot: a brass lantern named Siraj, the meaning of the university's name. */
function lantern(k: Kit, mood: 'hi' | 'ok' | 'love' | 'ask' | 'luck' | 'grad' | 'wow') {
  const { M } = k
  k.lathe(M.gold, [[0, -1.32], [0.62, -1.32], [0.7, -1.22], [0.6, -1.1], [0.46, -1.0], [0.52, -0.9]])
  k.lathe(M.glow, [[0.5, -0.92], [0.82, -0.62], [0.98, -0.15], [0.9, 0.32], [0.62, 0.66], [0.44, 0.74]])
  k.lathe(M.navy, [[0.54, 0.7], [0.72, 0.76], [0.62, 0.9], [0.42, 1.08], [0.2, 1.2], [0, 1.24]])
  k.ring(M.gold, 0.56, 0.05, [0, 0.72, 0], [Math.PI / 2, 0, 0]); k.ring(M.gold, 0.54, 0.05, [0, -0.92, 0], [Math.PI / 2, 0, 0])
  if (mood !== 'grad') k.ring(M.gold, 0.2, 0.05, [0, 1.38, 0])
  const eye = (x: number) => {
    if (mood === 'love') { const h = k.ext(M.red, heart(), 0.08, [x, 0.06, 0.93], [0, x * 0.55, 0], 0.04); h.scale.setScalar(0.42); return }
    if (mood === 'ok' || mood === 'luck' || mood === 'grad') return void k.ring(M.navy, 0.13, 0.045, [x, -0.02, 0.92], [0, x * 0.5, 0], Math.PI)
    const s = mood === 'wow' ? 0.17 : 0.13
    k.sph(M.dark, s, [x, 0.04, 0.88], [1, 1.25, 0.6]); k.sph(M.white, s * 0.34, [x + 0.04, 0.12, 0.97])
  }
  eye(-0.33); eye(0.33)
  if (mood === 'wow') k.sph(M.dark, 0.12, [0, -0.32, 0.93], [0.9, 1.25, 0.5])
  else if (mood === 'ask') k.tube(M.dark, [[-0.12, -0.28, 0.96], [0.02, -0.25, 0.98], [0.14, -0.31, 0.96]], 0.04)
  else k.ring(M.dark, 0.17, 0.045, [0, -0.2, 0.96], [0, 0, Math.PI], Math.PI)
  for (const s of [-1, 1]) k.sph(M.coral, 0.1, [s * 0.56, -0.2, 0.76], [1, 0.7, 0.4])
  const arm = (s: number, to: Vec) => { k.tube(M.gold, [[s * 0.88, -0.28, 0.1], [(s * 0.88 + to[0]) / 2 + s * 0.14, (to[1] - 0.28) / 2 - 0.1, 0.24], to], 0.075); k.sph(M.white, 0.16, to) }
  if (mood === 'hi') { arm(1, [1.36, 0.62, 0.3]); arm(-1, [-1.2, -0.72, 0.3]) }
  if (mood === 'ok') { arm(1, [1.2, -0.05, 0.55]); arm(-1, [-1.16, -0.74, 0.3]); k.cyl(M.green, 0.42, 0.42, 0.14, [1.22, 0.38, 0.6], [Math.PI / 2, 0, 0]); k.tube(M.white, [[1.04, 0.38, 0.7], [1.17, 0.25, 0.7], [1.42, 0.54, 0.7]], 0.055) }
  if (mood === 'love') { arm(1, [0.42, -0.72, 0.95]); arm(-1, [-0.42, -0.72, 0.95]); const h = k.ext(M.red, heart(), 0.2, [0, -0.62, 1.08], [0, 0, 0], 0.08); h.scale.setScalar(0.62) }
  if (mood === 'ask') { arm(1, [0.62, -0.56, 0.96]); arm(-1, [-1.2, -0.7, 0.3]); k.tube(M.royal, [[0.86, 1.2, 0.3], [0.92, 1.52, 0.3], [1.22, 1.6, 0.3], [1.38, 1.36, 0.3], [1.16, 1.12, 0.3], [1.12, 0.92, 0.3]], 0.09); k.sph(M.royal, 0.12, [1.12, 0.66, 0.3]) }
  if (mood === 'luck') { arm(1, [1.3, 0.72, 0.3]); arm(-1, [-1.3, 0.72, 0.3]); k.ext(M.gold, starPts(0.3, 0.13), 0.08, [1.34, 1.18, 0.3], [0, 0, 0.2], 0.04); k.ext(M.sky, starPts(0.22, 0.1), 0.08, [-1.34, 1.14, 0.3], [0, 0, -0.2], 0.04) }
  if (mood === 'grad') { arm(1, [1.18, -0.2, 0.5]); arm(-1, [-1.2, -0.7, 0.3]); capHat(k, [0, 1.3, 0], 0.95); k.cyl(M.ivory, 0.13, 0.13, 0.9, [1.26, 0.02, 0.6], [0.2, 0, 0.5]); k.ring(M.red, 0.14, 0.035, [1.26, 0.02, 0.6], [Math.PI / 2 + 0.2, 0.5, 0]) }
  if (mood === 'wow') { arm(1, [1.18, -0.15, 0.4]); arm(-1, [-1.18, -0.15, 0.4]); for (const [x, y] of [[-1.1, 1.0], [0.0, 1.8], [1.1, 1.0]]) k.cap(M.coral, 0.07, 0.24, [x, y, 0.2], [0, 0, -x * 0.7]) }
}
function capHat(k: Kit, at: Vec, s: number) {
  const g = k.group(at); g.scale.setScalar(s)
  k.lathe(k.M.navy, [[0.56, -0.22], [0.6, 0], [0.56, 0.12], [0, 0.14]], [0, 0, 0], undefined, g)
  k.box(k.M.navy, [1.75, 0.09, 1.75], [0, 0.18, 0], 0.04, [0, Math.PI / 4, 0], g)
  k.sph(k.M.gold, 0.07, [0, 0.25, 0], [1, 0.6, 1], g)
  k.tube(k.M.gold, [[0, 0.25, 0], [0.5, 0.26, 0.35], [0.86, 0.2, 0.42], [0.9, -0.15, 0.44]], 0.03, false, g)
  k.lathe(k.M.gold, [[0.05, 0.12], [0.08, 0], [0.13, -0.24], [0, -0.25]], [0.9, -0.2, 0.44], undefined, g)
}
const screen = (draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) => paint(512, 340, (c, w, h) => { c.fillStyle = '#0d1030'; c.fillRect(0, 0, w, h); draw(c, w, h) })

const B: Record<ArtId, (k: Kit) => void> = {
  /* ---------- departments ---------- */
  dent: (k) => {
    k.put(blob(tooth(), [-1.15, -1.35, -1.05], [1.15, 1.15, 1.05], 60), k.m(0xfafbff, { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1 }), [-0.15, 0, 0])
    const g = k.group([1.05, -0.05, 0.75], [0.1, 0, -0.5])
    k.cyl(k.M.steel, 0.36, 0.36, 0.09, [0, 0.95, 0], [Math.PI / 2 - 0.3, 0, 0]); g.add(k.root.children.at(-1)!)
    k.cyl(k.M.sky, 0.29, 0.29, 0.03, [0, 0.96, 0.045], [Math.PI / 2 - 0.3, 0, 0]); g.add(k.root.children.at(-1)!)
    k.cap(k.M.steel, 0.045, 1.5, [0, -0.15, 0], undefined, g); k.cap(k.M.royal, 0.08, 0.7, [0, -0.72, 0], undefined, g)
    k.ext(k.M.gold, starPts(0.24, 0.07), 0.05, [-1.12, 0.95, 0.4], [0, 0, 0.1], 0.03)
  },
  anes: (k) => {
    k.box(k.M.white, [2.5, 1.75, 0.34], [0, 0.45, 0], 0.16); k.box(k.M.navy, [2.24, 1.48, 0.06], [0, 0.45, 0.17], 0.03)
    k.print(screen((c, w) => {
      const wave = (y: number, col: string, f: (t: number) => number) => { c.strokeStyle = col; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); for (let x = 0; x <= w * 0.66; x += 2) c.lineTo(20 + x, y - f((x % 112) / 112)); c.stroke() }
      wave(92, '#4be3a0', (t) => (t > 0.4 && t < 0.46 ? -12 : t >= 0.46 && t < 0.53 ? 62 * (1 - Math.abs(t - 0.495) / 0.035) : t >= 0.53 && t < 0.58 ? -18 : t > 0.7 && t < 0.86 ? 11 * Math.sin(((t - 0.7) / 0.16) * Math.PI) : 0))
      wave(190, '#63b2ff', (t) => 34 * Math.sin(Math.PI * Math.min(1, t * 2)) * (t < 0.5 ? 1 : 0)); wave(286, '#ffd166', (t) => 26 * Math.sin(t * Math.PI * 2))
      c.font = `700 66px ${FONT}`; c.textAlign = 'right'; c.fillStyle = '#4be3a0'; c.fillText('78', w - 22, 110); c.fillStyle = '#63b2ff'; c.fillText('99', w - 22, 208); c.fillStyle = '#ffd166'; c.fillText('14', w - 22, 304)
    }), 2.14, 1.4, [0, 0.45, 0.207], undefined, 0.75)
    k.cyl(k.M.steel, 0.1, 0.1, 0.6, [0, -0.7, 0]); k.box(k.M.royal, [1.3, 0.16, 0.8], [0, -1.02, 0], 0.07)
    const g = k.group([0.95, -0.72, 0.85], [0, 0, 1.05])
    for (const [mat, r, l, y] of [[k.M.glass, 0.21, 0.95, 0], [k.M.coral, 0.17, 0.42, -0.2], [k.M.white, 0.06, 0.6, 0.72], [k.M.steel, 0.022, 0.6, -0.85]] as const) k.cap(mat, r, l, [0, y, 0], undefined, g)
    k.box(k.M.white, [0.62, 0.07, 0.24], [0, 0.56, 0], 0.03, undefined, g); k.box(k.M.white, [0.4, 0.07, 0.3], [0, 1.06, 0], 0.03, undefined, g)
  },
  radi: (k) => {
    k.box(k.M.royal, [2.05, 2.5, 0.26], [-0.2, 0.1, 0], 0.16)
    k.print(paint(420, 520, (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 330); g.addColorStop(0, '#2d5aa8'); g.addColorStop(1, '#081028'); c.fillStyle = g; c.fillRect(0, 0, w, h)
      c.strokeStyle = 'rgba(214,234,255,.85)'; c.lineCap = 'round'
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const y = 120 + i * 38, r = 118 - Math.abs(i - 4) * 9; c.lineWidth = 13; c.globalAlpha = 0.82; c.beginPath(); c.moveTo(w / 2 + s * 14, y - 18); c.bezierCurveTo(w / 2 + s * r, y - 34, w / 2 + s * (r + 42), y + 26, w / 2 + s * (r * 0.62), y + 46); c.stroke() }
      c.globalAlpha = 1; for (let i = 0; i < 13; i++) { c.fillStyle = 'rgba(232,244,255,.92)'; c.beginPath(); c.roundRect(w / 2 - 15, 66 + i * 30, 30, 22, 7); c.fill() }
      c.lineWidth = 17; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 14, 88); c.quadraticCurveTo(w / 2 + s * 90, 58, w / 2 + s * 165, 92); c.stroke() }
      c.fillStyle = 'rgba(190,215,255,.34)'; c.beginPath(); c.ellipse(w / 2 - 36, 300, 62, 84, 0.5, 0, 7); c.fill()
    }), 1.78, 2.22, [-0.2, 0.1, 0.135], undefined, 0.6)
    k.box(k.M.white, [0.7, 0.2, 0.34], [-0.2, 1.42, 0], 0.09)
    const g = k.group([1.05, -0.55, 0.6], [0.15, -0.2, -0.32])
    k.put(blob((x, y, z) => smin(limb([0, -0.55, 0], [0, 0.35, 0], 0.17, 0.2)(x, y, z), ball([0, 0.62, 0], 1, [0.42, 0.2, 0.2])(x, y, z), 0.3), [-0.6, -0.9, -0.4], [0.6, 0.95, 0.4], 34), k.M.white, undefined, undefined, g)
    k.box(k.M.teal, [0.66, 0.12, 0.26], [0, 0.78, 0], 0.06, undefined, g); k.tube(k.M.navy, [[0, -0.7, 0], [0.05, -1.05, 0], [-0.35, -1.2, 0.05], [-0.9, -1.02, 0.1], [-1.3, -1.12, 0]], 0.05, false, g)
  },
  dtec: (k) => {
    const arc = (a: number, r = 1): Vec => [Math.sin(a) * 1.12 * r, 0, Math.cos(a) * 1.2 * r - 0.35]
    const n = 40, line = Array.from({ length: n }, (_, i) => arc(-1.75 + (3.5 * i) / (n - 1)))
    const g = k.group([0, 0.05, 0], [0.34, 0, 0])
    k.tube(k.M.pink, line.map(([x, , z]) => [x, -0.34, z]), 0.36, false, g); k.tube(k.M.pink, line.map(([x, , z]) => [x, -0.12, z]), 0.24, false, g)
    for (const e of [0, n - 1]) k.sph(k.M.pink, 0.36, [line[e][0], -0.34, line[e][2]], undefined, g)
    for (let i = 0; i < 12; i++) {
      const a = -1.62 + (3.24 * i) / 11, back = Math.abs(i - 5.5) > 3, [x, , z] = arc(a)
      const t = k.put(blob((X, Y, Z) => back ? smin(smin(ball([0, 0, 0], 1, [0.19, 0.24, 0.2])(X, Y, Z), ball([0.07, 0.17, 0.07], 0.1)(X, Y, Z), 0.1), ball([-0.07, 0.17, -0.07], 0.1)(X, Y, Z), 0.1) : ball([0, 0.05, 0], 1, [0.17, 0.31, 0.12])(X, Y, Z), [-0.32, -0.4, -0.32], [0.32, 0.45, 0.32], 18), i === 8 ? k.M.gold : k.M.white, [x, 0.17, z], [0, a, 0], g)
      t.scale.setScalar(1.1)
    }
    const h = k.group([0.0, 0.98, -0.2], [0, 0.4, -0.95]); k.cap(k.M.steel, 0.05, 1.5, [0, 0, 0], undefined, h); k.cap(k.M.royal, 0.11, 0.8, [0, 0.35, 0], undefined, h); k.ext(k.M.steel, [[-0.05, 0], [0.05, 0], [0.13, -0.3], [0, -0.42], [-0.08, -0.3]], 0.03, [0, -0.76, 0], undefined, 0.015, h)
  },
  biz: (k) => {
    const h = [0.7, 1.15, 1.65, 2.2]; h.forEach((y, i) => k.box(i === 3 ? k.M.gold : i % 2 ? k.M.royal : k.M.sky, [0.42, y, 0.42], [-1.15 + i * 0.58, y / 2 - 1.15, -0.55], 0.09))
    k.tube(k.M.coral, [[-1.35, -0.05, -0.1], [-0.6, 0.42, -0.1], [-0.05, 0.4, -0.1], [0.72, 1.35, -0.1]], 0.07); k.ext(k.M.coral, [[0, 0.34], [0.3, -0.16], [-0.3, -0.16]], 0.1, [0.82, 1.47, -0.1], [0, 0, -0.75], 0.05)
    k.box(k.M.wood, [1.7, 1.1, 0.5], [0.42, -0.6, 0.45], 0.14); k.box(k.M.navy, [1.74, 0.14, 0.54], [0.42, -0.5, 0.45], 0.05); k.box(k.M.gold, [0.26, 0.26, 0.6], [0.42, -0.52, 0.45], 0.06); k.tube(k.M.navy, [[0.12, -0.06, 0.45], [0.14, 0.16, 0.45], [0.42, 0.2, 0.45], [0.7, 0.16, 0.45], [0.72, -0.06, 0.45]], 0.06)
  },
  fin: (k) => {
    k.box(k.M.stone, [2.6, 0.18, 1.5], [0, -1.05, 0], 0.05); k.box(k.M.white, [2.3, 0.18, 1.3], [0, -0.88, 0], 0.05); k.box(k.M.royal, [1.7, 1.2, 0.8], [0, -0.2, -0.1], 0.06)
    for (let i = 0; i < 4; i++) { const x = -0.87 + i * 0.58; k.cyl(k.M.white, 0.14, 0.17, 1.2, [x, -0.2, 0.45]); k.box(k.M.white, [0.42, 0.1, 0.42], [x, 0.44, 0.45], 0.04) }
    k.box(k.M.white, [2.4, 0.2, 1.35], [0, 0.58, 0], 0.05); k.ext(k.M.white, [[-1.22, 0], [1.22, 0], [0, 0.72]], 1.2, [0, 0.72, 0], undefined, 0.05); k.cyl(k.M.gold, 0.19, 0.19, 0.08, [0, 0.98, 0.68], [Math.PI / 2, 0, 0])
    for (const [x, z, n] of [[1.2, 0.95, 5], [0.72, 1.18, 3]]) for (let i = 0; i < n; i++) k.cyl(k.M.gold, 0.27, 0.27, 0.11, [x + (i % 2) * 0.025, -1.08 + i * 0.115, z])
  },
  acc: (k) => {
    const g = k.group([-0.15, 0, 0], [-0.32, 0, 0])
    k.box(k.M.white, [1.75, 2.35, 0.34], [0, 0, 0], 0.18, undefined, g); k.box(k.M.navy, [1.42, 0.56, 0.06], [0, 0.72, 0.17], 0.03, undefined, g)
    k.print(paint(420, 150, (c, w, h) => { c.fillStyle = '#c8f3dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#143a35'; c.font = `700 92px ${FONT}`; c.textAlign = 'right'; c.fillText('2,500', w - 22, 108) }), 1.3, 0.44, [0, 0.72, 0.207], undefined, 0.25, g)
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) k.box(c === 3 ? (r === 3 ? k.M.coral : k.M.royal) : k.M.sky, [0.29, 0.26, 0.14], [-0.54 + c * 0.36, 0.18 - r * 0.35, 0.2], 0.06, undefined, g)
    const p = k.group([1.15, -0.1, 0.5], [0, 0, -0.35]); k.cyl(k.M.gold, 0.1, 0.1, 1.5, [0, 0, 0]); p.add(k.root.children.at(-1)!); k.lathe(k.M.steel, [[0, -0.3], [0.03, -0.2], [0.1, 0]], [0, -0.74, 0], undefined, p); k.cap(k.M.navy, 0.11, 0.3, [0, 0.72, 0], undefined, p)
    for (let i = 0; i < 3; i++) k.cyl(k.M.gold, 0.3, 0.3, 0.12, [-1.05, -1.02 + i * 0.125, 0.75])
  },

  /* ---------- services ---------- */
  idcard: (k) => {
    const g = k.group([0, -0.25, 0], [0, 0, 0.08]); k.box(k.M.royal, [1.7, 2.2, 0.12], [0, 0, 0], 0.06, undefined, g)
    k.print(paint(400, 520, (c, w, h) => { const l = c.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#3a66e0'); l.addColorStop(1, '#1f2258'); c.fillStyle = l; c.beginPath(); c.roundRect(0, 0, w, h, 34); c.fill(); c.fillStyle = '#f3d078'; c.beginPath(); c.roundRect(130, 44, 140, 150, 26); c.fill(); c.fillStyle = '#23265c'; c.beginPath(); c.arc(200, 102, 30, 0, 7); c.fill(); c.beginPath(); c.ellipse(200, 190, 54, 44, 0, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(110, 222, 180, 20, 10); c.fill(); c.beginPath(); c.roundRect(110, 276, 180, 200, 20); c.fill(); c.fillStyle = '#17193a'; for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) if ((i * 7 + j * 5 + i * j) % 3) c.fillRect(126 + i * 21.5, 292 + j * 21.5, 19, 19) }), 1.62, 2.1, [0, 0, 0.066], undefined, 0.12, g)
    k.box(k.M.steel, [0.36, 0.3, 0.1], [0, 1.18, 0], 0.05, undefined, g); k.tube(k.M.gold, [[-0.06, 1.3, 0], [-0.62, 1.95, -0.15], [0, 2.2, -0.3], [0.62, 1.95, -0.15], [0.06, 1.3, 0]], 0.06, false, g)
  },
  campus: (k) => {
    k.cyl(k.M.green, 1.6, 1.68, 0.2, [0, -1.02, 0]); k.box(k.M.stone, [0.7, 0.05, 1.5], [0, -0.9, 0.8], 0.02)
    const win = k.M.dark
    for (const s of [-1, 1]) { const g = k.group([s * 0.74, 0, 0], [0, -s * 0.42, 0]); k.box(k.M.stone, [0.86, 1.9, 0.9], [0, 0, 0], 0.09, undefined, g); k.box(k.M.white, [0.94, 0.14, 0.98], [0, 0.98, 0], 0.05, undefined, g); for (let f = 0; f < 3; f++) for (const x of [-0.2, 0.2]) k.box(win, [0.15, 0.36, 0.05], [x, -0.52 + f * 0.56, 0.45], 0.02, undefined, g) }
    k.cyl(k.M.royal, 0.52, 0.52, 1.7, [0, -0.1, 0.12]); for (let i = 0; i < 4; i++) k.ring(k.M.white, 0.525, 0.018, [0, -0.7 + i * 0.4, 0.12], [Math.PI / 2, 0, 0])
    k.box(k.M.white, [1.0, 0.12, 0.7], [0, -0.52, 0.6], 0.05); k.box(k.M.red, [1.15, 0.24, 0.08], [0, 1.14, 0.35], 0.03); k.cyl(k.M.gold, 0.2, 0.2, 0.07, [0, 1.42, 0.35], [Math.PI / 2, 0, 0])
    for (const [x, z, r] of [[-1.25, 0.75, 0.27], [1.22, 0.8, 0.3], [-0.85, 1.12, 0.19], [0.82, 1.18, 0.18]]) { k.cyl(k.M.wood, 0.05, 0.06, 0.3, [x, -0.8, z]); k.put(blob((X, Y, Z) => smin(ball([0, 0, 0], 1)(X, Y, Z), ball([0.6, 0.35, 0.2], 0.6)(X, Y, Z), 0.3), [-1.3, -1.3, -1.3], [1.6, 1.6, 1.3], 18), k.M.green, [x, -0.6 + r * 0.6, z]).scale.setScalar(r) }
  },
  chat: (k) => {
    k.box(k.M.royal, [2.1, 1.35, 0.5], [-0.25, 0.4, 0], 0.4); k.ext(k.M.royal, [[-0.24, 0.2], [0.3, 0.2], [-0.32, -0.36]], 0.24, [-0.85, -0.38, 0], undefined, 0.07)
    for (let i = 0; i < 3; i++) k.sph(k.M.white, 0.14, [-0.75 + i * 0.5, 0.42, 0.26], [1, 1, 0.6])
    k.box(k.M.white, [1.5, 0.95, 0.44], [0.68, -0.6, 0.5], 0.32); k.ext(k.M.white, [[-0.3, 0.2], [0.24, 0.2], [0.32, -0.3]], 0.2, [1.05, -1.1, 0.5], undefined, 0.06); const h = k.ext(k.M.coral, heart(), 0.12, [0.68, -0.6, 0.76], undefined, 0.06); h.scale.setScalar(0.5)
  },
  basket: (k) => {
    k.box(k.M.ivory, [0.5, 1.0, 0.4], [-0.42, 0.28, -0.12], 0.06, [0, 0.3, 0.08]); k.box(k.M.coral, [0.5, 0.36, 0.42], [-0.42, 0.42, -0.12], 0.05, [0, 0.3, 0.08])
    k.lathe(k.M.teal, [[0, -0.5], [0.22, -0.5], [0.24, 0.1], [0.2, 0.3], [0.09, 0.45], [0.09, 0.62], [0, 0.62]], [0.22, 0.45, 0]); k.cyl(k.M.white, 0.11, 0.11, 0.12, [0.22, 1.12, 0]); k.sph(k.M.red, 0.28, [0.68, 0.22, 0.12]); k.cap(k.M.green, 0.03, 0.1, [0.68, 0.52, 0.12], [0, 0, 0.3])
    const w = (y: number) => 0.92 + (y + 1) * 0.16
    for (const y of [-0.92, -0.62, -0.32, -0.02]) { const a = w(y); k.tube(k.M.royal, [[-a, y, 0.55], [0, y, 0.68], [a, y, 0.55], [a + 0.08, y, 0], [a, y, -0.55], [0, y, -0.68], [-a, y, -0.55], [-a - 0.08, y, 0]], y > -0.1 ? 0.11 : 0.055, true) }
    for (let i = 0; i < 7; i++) { const x = -0.84 + i * 0.28; for (const s of [-1, 1]) k.cap(k.M.sky, 0.05, 0.85, [x * 1.07, -0.48, s * (0.64 - Math.abs(x) * 0.12)], [0, 0, -x * 0.14]) }
    k.box(k.M.royal, [1.8, 0.1, 1.1], [0, -0.95, 0], 0.05); k.tube(k.M.navy, [[-0.95, 0, 0.1], [-0.8, 0.95, 0.35], [0, 1.28, 0.5], [0.8, 0.95, 0.35], [0.95, 0, 0.1]], 0.08)
  },
  books: (k) => {
    const bk = (mat: THREE.Material, w: number, t: number, d: number, at: Vec, rot: Vec) => { const g = k.group(at, rot); k.box(k.M.ivory, [w - 0.1, t * 0.72, d - 0.12], [0.04, 0, 0], 0.02, undefined, g); for (const s of [-1, 1]) k.box(mat, [w, t * 0.15, d], [0, s * t * 0.43, 0], 0.03, undefined, g); k.box(mat, [0.12, t, d], [-w / 2 + 0.03, 0, 0], 0.05, undefined, g) }
    bk(k.M.navy, 2.0, 0.42, 1.4, [0, -0.95, 0], [0, 0.12, 0]); bk(k.M.coral, 1.8, 0.36, 1.25, [0.05, -0.55, 0], [0, -0.16, 0]); bk(k.M.royal, 1.7, 0.42, 1.2, [-0.05, -0.15, 0], [0, 0.22, 0])
    const g = k.group([0.1, 0.5, 0.05], [0.2, 0.1, 0]); for (const s of [-1, 1]) { k.ext(k.M.white, [[0, 0], [s * 0.45, 0.16], [s * 1.0, 0.1], [s * 1.0, 0.02], [s * 0.45, 0.06], [0, -0.1]], 1.15, [0, 0.1, 0], undefined, 0.03, g); k.box(k.M.gold, [1.05, 0.06, 1.3], [s * 0.52, 0.0, 0], 0.03, [0, 0, s * 0.06], g) }
  },
  box: (k) => { k.box(k.m(0xd9a566, { roughness: 0.7, clearcoat: 0.1 }), [1.9, 1.5, 1.6], [0, -0.1, 0], 0.08); k.box(k.M.ivory, [0.42, 1.53, 1.63], [0, -0.1, 0], 0.06); k.box(k.M.royal, [0.62, 0.42, 0.06], [0.58, -0.42, 0.8], 0.03); k.cyl(k.M.green, 0.42, 0.42, 0.14, [0.85, 0.75, 0.75], [Math.PI / 2, 0, 0]); k.tube(k.M.white, [[0.67, 0.76, 0.85], [0.8, 0.62, 0.85], [1.05, 0.92, 0.85]], 0.055) },
  tag: (k) => {
    const g = k.group([0, 0, 0], [0, 0, -0.5]), s = new THREE.Shape(); s.moveTo(-0.75, -1.1); s.lineTo(0.75, -1.1); s.lineTo(0.75, 0.55); s.lineTo(0.3, 1.1); s.lineTo(-0.3, 1.1); s.lineTo(-0.75, 0.55); s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0.72, 0.16, 0, 7, true) as THREE.Path)
    k.ext(k.M.coral, s, 0.2, undefined, undefined, 0.09, g); k.ring(k.M.gold, 0.2, 0.06, [0, 0.72, 0.18], undefined, undefined, g); k.tube(k.M.navy, [[0, 0.72, 0.1], [0.2, 1.3, 0.3], [-0.2, 1.7, 0.1], [-0.6, 1.5, 0]], 0.045, false, g)
    k.cap(k.M.white, 0.075, 0.9, [0, -0.4, 0.22], [0, 0, -0.6], g); for (const x of [-1, 1]) k.ring(k.M.white, 0.15, 0.065, [x * 0.33, -0.4 - x * 0.28, 0.22], undefined, undefined, g)
  },
  badge: (k) => { const s = new THREE.Shape(); s.moveTo(0, 1.25); s.quadraticCurveTo(0.6, 0.95, 1.05, 0.9); s.quadraticCurveTo(1.15, -0.5, 0, -1.25); s.quadraticCurveTo(-1.15, -0.5, -1.05, 0.9); s.quadraticCurveTo(-0.6, 0.95, 0, 1.25); k.ext(k.M.gold, s, 0.3, undefined, undefined, 0.1); const i = k.ext(k.M.royal, s, 0.3, [0, 0.02, 0.12], undefined, 0.06); i.scale.set(0.82, 0.82, 1); k.tube(k.M.white, [[-0.45, 0.05, 0.42], [-0.12, -0.32, 0.42], [0.5, 0.42, 0.42]], 0.12); for (const [x, y] of [[-0.45, 0.05], [0.5, 0.42]]) k.sph(k.M.white, 0.12, [x, y, 0.42]) },
  calendar: (k) => { k.box(k.M.white, [2.1, 1.9, 0.36], [0, -0.1, 0], 0.18); k.box(k.M.royal, [2.12, 0.56, 0.4], [0, 0.62, 0], 0.18); for (const x of [-0.55, 0.55]) k.cap(k.M.steel, 0.08, 0.32, [x, 0.92, 0.05]); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) k.box(r === 1 && c === 2 ? k.M.gold : k.M.sky, [0.33, 0.27, 0.08], [-0.66 + c * 0.44, 0.06 - r * 0.38, 0.19], 0.05); for (let i = 0; i < 3; i++) k.cyl(k.M.gold, 0.36, 0.36, 0.13, [1.0, -1.02 + i * 0.135, 0.55]) },
  camera: (k) => { k.box(k.M.navy, [2.3, 1.45, 0.7], [0, -0.1, 0], 0.2); k.box(k.M.royal, [2.32, 0.5, 0.72], [0, 0.22, 0], 0.1); k.box(k.M.navy, [0.8, 0.4, 0.6], [0, 0.72, 0], 0.13); k.cyl(k.M.steel, 0.62, 0.62, 0.3, [0, -0.1, 0.42], [Math.PI / 2, 0, 0]); k.cyl(k.M.dark, 0.5, 0.5, 0.36, [0, -0.1, 0.45], [Math.PI / 2, 0, 0]); k.sph(k.M.glass, 0.4, [0, -0.1, 0.55], [1, 1, 0.4]); k.sph(k.M.white, 0.07, [-0.14, 0.06, 0.74]); k.cyl(k.M.coral, 0.13, 0.13, 0.14, [0.8, 0.68, 0]); k.box(k.M.white, [0.34, 0.2, 0.06], [-0.78, 0.3, 0.35], 0.03) },
  medal: (k) => { for (const s of [-1, 1]) k.ext(s > 0 ? k.M.royal : k.M.navy, [[-0.24, 0], [0.24, 0], [0.24, 1.5], [-0.24, 1.5]], 0.07, [s * 0.38, -0.02, -0.1 + s * 0.05], [0, 0, -s * 0.4], 0.02); k.cyl(k.M.gold, 0.88, 0.88, 0.22, [0, -0.52, 0.1], [Math.PI / 2, 0, 0]); k.ring(k.M.gold, 0.8, 0.08, [0, -0.52, 0.22]); k.ext(k.M.ivory, starPts(0.52, 0.23), 0.08, [0, -0.54, 0.26], undefined, 0.05) },
  gift: (k) => { k.box(k.M.royal, [1.8, 1.3, 1.5], [0, -0.4, 0], 0.09); k.box(k.M.sky, [2.0, 0.42, 1.7], [0, 0.4, 0], 0.09); k.box(k.M.gold, [0.36, 1.32, 1.53], [0, -0.4, 0], 0.05); k.box(k.M.gold, [0.38, 0.45, 1.73], [0, 0.4, 0], 0.05); k.box(k.M.gold, [2.03, 0.45, 0.36], [0, 0.4, 0], 0.05); for (const s of [-1, 1]) k.tube(k.M.gold, [[0, 0.64, 0], [s * 0.5, 1.12, 0.05], [s * 0.82, 0.92, 0.05], [s * 0.5, 0.68, 0.05]], 0.1, true); k.sph(k.M.gold, 0.17, [0, 0.72, 0.03]) },
  bell: (k) => { k.lathe(k.M.gold, [[0, 0.98], [0.34, 0.92], [0.62, 0.6], [0.72, 0.1], [0.8, -0.35], [1.06, -0.68], [1.04, -0.82], [0, -0.8]]); k.sph(k.M.navy, 0.26, [0, -0.92, 0]); k.ring(k.M.gold, 0.16, 0.07, [0, 1.12, 0]); k.sph(k.M.red, 0.32, [0.72, 0.75, 0.5]); for (const s of [-1, 1]) k.ring(k.M.sky, 1.2, 0.05, [0, 0.1, 0], [0, 0, s > 0 ? -0.35 : Math.PI - 0.35], 0.7) },
  clip: (k) => { k.box(k.M.wood, [1.8, 2.35, 0.16], [0, -0.05, 0], 0.08); k.box(k.M.white, [1.52, 1.98, 0.06], [0, -0.14, 0.1], 0.03); k.box(k.M.steel, [0.8, 0.3, 0.24], [0, 1.02, 0.08], 0.09); [0.45, -0.05, -0.55].forEach((y, i) => { k.box(i < 2 ? k.M.green : k.M.sky, [0.28, 0.28, 0.1], [0.46, y, 0.14], 0.08); if (i < 2) k.tube(k.M.white, [[0.37, y, 0.22], [0.44, y - 0.07, 0.22], [0.56, y + 0.08, 0.22]], 0.03); k.cap(k.M.royal, 0.05, 0.6, [-0.2, y, 0.13], [0, 0, Math.PI / 2]) }); const g = k.group([0.95, -0.55, 0.5], [0, 0, -0.45]); k.cap(k.M.gold, 0.11, 1.1, [0, 0, 0], undefined, g); k.lathe(k.M.ivory, [[0, -0.28], [0.03, -0.2], [0.1, 0.02]], [0, -0.62, 0], undefined, g); k.cap(k.M.coral, 0.12, 0.12, [0, 0.62, 0], undefined, g) },
  star: (k) => { k.ext(k.M.gold, starPts(1.2, 0.62), 0.26, undefined, undefined, 0.16); k.sph(k.M.dark, 0.09, [-0.26, 0.08, 0.32], [1, 1.3, 0.5]); k.sph(k.M.dark, 0.09, [0.26, 0.08, 0.32], [1, 1.3, 0.5]); k.ring(k.M.dark, 0.14, 0.04, [0, -0.1, 0.3], [0, 0, Math.PI], Math.PI) },
  wrench: (k) => { const g = k.group([0, 0, 0], [0, 0, -0.75]); k.box(k.M.steel, [0.36, 1.9, 0.2], [0, -0.2, 0], 0.09, undefined, g); k.ring(k.M.steel, 0.36, 0.15, [0, 1.02, 0], [0, 0, 2.2], 4.9, g); k.ring(k.M.steel, 0.24, 0.13, [0, -1.2, 0], undefined, undefined, g); const h = k.group([0.05, 0, 0.25], [0, 0, 0.75]); k.cap(k.M.coral, 0.2, 0.75, [0, -0.75, 0], undefined, h); k.cap(k.M.steel, 0.065, 1.1, [0, 0.35, 0], undefined, h); k.box(k.M.steel, [0.2, 0.24, 0.07], [0, 1.0, 0], 0.03, undefined, h) },
  megaphone: (k) => { const g = k.group([0, 0.05, 0], [0, 0.5, 0.28]); k.lathe(k.M.royal, [[0.3, -0.7], [0.42, 0], [0.72, 0.6], [1.0, 0.92], [0.92, 0.95], [0.6, 0.6], [0.24, -0.7]], [0.4, 0, 0], [0, 0, -Math.PI / 2], g); k.lathe(k.M.white, [[0, -0.55], [0.3, -0.5], [0.34, 0], [0.3, 0.2]], [-0.45, 0, 0], [0, 0, -Math.PI / 2], g); k.sph(k.M.gold, 0.3, [1.05, 0, 0], [0.6, 1, 1], g); k.box(k.M.navy, [0.3, 0.85, 0.26], [-0.35, -0.6, 0], 0.11, [0, 0, 0.25], g); for (const [y, r] of [[0.62, 0.35], [0, 0], [-0.62, -0.35]]) k.cap(k.M.coral, 0.07, 0.32, [1.75, y, 0], [0, 0, Math.PI / 2 + r], g) },
  lost: (k) => { k.box(k.M.wood, [1.7, 0.95, 1.2], [-0.2, -0.65, -0.1], 0.08); k.box(k.M.dark, [1.5, 0.1, 1.0], [-0.2, -0.17, -0.1], 0.03); for (const s of [-1, 1]) k.box(k.M.wood, [1.7, 0.08, 0.55], [-0.2, -0.1, -0.1 + s * 0.82], 0.03, [s * 0.5, 0, 0]); k.box(k.M.royal, [0.5, 0.7, 0.4], [-0.6, 0.05, -0.1], 0.1, [0, 0.3, 0.2]); k.sph(k.M.coral, 0.28, [0.1, 0.02, 0]); const g = k.group([0.68, 0.45, 0.85], [0, 0, 0.6]); k.ring(k.M.gold, 0.55, 0.1, [0, 0.3, 0], undefined, undefined, g); const l = k.sph(k.M.glass, 0.5, [0, 0.3, 0], [1, 1, 0.16], g); l.castShadow = false; k.cap(k.M.navy, 0.12, 0.7, [0, -0.78, 0], undefined, g) },
  gear: (k) => { const s = new THREE.Shape(); for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, r = i % 5 < 2 ? 1.15 : 0.88; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0) } s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, 0.42, 0, Math.PI * 2, true) as THREE.Path); k.ext(k.M.sky, s, 0.34, undefined, undefined, 0.08); k.ring(k.M.royal, 0.56, 0.1, [0, 0, 0.24]) },
  keys: (k) => { k.ring(k.M.steel, 0.5, 0.07, [0, 0.75, 0]); for (const [a, mat] of [[-0.32, k.M.gold], [0.38, k.M.steel]] as const) { const g = k.group([0, 0.4, a * 0.4], [0, 0, a]); k.ring(mat, 0.3, 0.12, [0, -0.2, 0], undefined, undefined, g); k.box(mat, [0.17, 1.2, 0.12], [0, -1.05, 0], 0.05, undefined, g); k.box(mat, [0.3, 0.13, 0.11], [0.15, -1.3, 0], 0.04, undefined, g); k.box(mat, [0.24, 0.13, 0.11], [0.13, -1.53, 0], 0.04, undefined, g) } k.box(k.M.royal, [0.55, 0.85, 0.14], [0.98, 0.15, 0.1], 0.1, [0, 0, 0.5]) },
  vault: (k) => { k.box(k.M.navy, [2.2, 2.1, 1.3], [0, 0, 0], 0.17); k.box(k.M.royal, [1.8, 1.7, 0.2], [0, 0, 0.62], 0.12); k.ring(k.M.gold, 0.45, 0.08, [0.1, 0, 0.78]); for (let i = 0; i < 3; i++) k.cap(k.M.gold, 0.055, 0.85, [0.1, 0, 0.8], [0, 0, (i * Math.PI) / 3]); k.sph(k.M.gold, 0.16, [0.1, 0, 0.82]); for (const y of [-0.5, 0.5]) k.cap(k.M.steel, 0.09, 0.3, [-0.92, y, 0.7]); for (const x of [-0.75, 0.75]) k.box(k.M.steel, [0.36, 0.18, 0.8], [x, -1.1, 0], 0.06) },
  coins: (k) => { for (const [x, z, n] of [[-0.75, -0.1, 7], [0.1, -0.35, 11], [0.85, 0.15, 5]]) for (let i = 0; i < n; i++) k.cyl(i === n - 1 ? k.M.gold : k.M.gold, 0.42, 0.42, 0.16, [x + Math.sin(i * 2.1) * 0.03, -1 + i * 0.168, z]); k.cyl(k.M.gold, 0.5, 0.5, 0.16, [0.05, -0.55, 0.78], [Math.PI / 2 - 0.25, 0, 0]); k.ext(k.M.ivory, starPts(0.26, 0.12), 0.04, [0.05, -0.54, 0.88], [-0.25, 0, 0], 0.03) },
  cap: (k) => { capHat(k, [0, 0.35, 0], 1.25); k.cyl(k.M.ivory, 0.2, 0.2, 1.7, [0.15, -0.75, 0.75], [0, 0.2, Math.PI / 2 - 0.12]); k.ring(k.M.red, 0.21, 0.05, [0.15, -0.75, 0.75], [0, Math.PI / 2 + 0.2, 0]) },

  /* ---------- products and lost items ---------- */
  bag: (k) => { k.box(k.M.royal, [1.65, 2.05, 0.85], [0, -0.1, 0], 0.36); k.box(k.M.navy, [1.35, 0.85, 0.4], [0, -0.58, 0.42], 0.16); k.box(k.M.gold, [0.9, 0.06, 0.05], [0, -0.32, 0.63], 0.02); k.tube(k.M.gold, [[-0.72, 0.1, 0.36], [-0.5, 0.72, 0.4], [0, 0.88, 0.4], [0.5, 0.72, 0.4], [0.72, 0.1, 0.36]], 0.035); k.tube(k.M.navy, [[-0.26, 0.9, 0], [-0.22, 1.2, 0], [0.22, 1.2, 0], [0.26, 0.9, 0]], 0.075); for (const s of [-1, 1]) k.tube(k.M.navy, [[s * 0.5, 0.75, -0.4], [s * 1.0, 0.2, -0.55], [s * 0.9, -0.7, -0.45], [s * 0.6, -0.95, -0.35]], 0.1); k.sph(k.M.gold, 0.13, [0, -0.62, 0.64], [1, 1, 0.5]) },
  phones: (k) => { k.tube(k.M.navy, [[-0.98, -0.2, 0], [-0.98, 0.5, 0], [-0.55, 1.05, 0], [0, 1.2, 0], [0.55, 1.05, 0], [0.98, 0.5, 0], [0.98, -0.2, 0]], 0.12); for (const s of [-1, 1]) { k.cyl(k.M.royal, 0.52, 0.52, 0.3, [s * 1.02, -0.42, 0], [0, 0, Math.PI / 2]); k.cyl(k.M.dark, 0.46, 0.46, 0.24, [s * 0.8, -0.42, 0], [0, 0, Math.PI / 2]); k.ring(k.M.gold, 0.32, 0.04, [s * 1.18, -0.42, 0], [0, Math.PI / 2, 0]) } },
  laptop: (k) => { k.box(k.M.steel, [2.5, 0.12, 1.65], [0, -0.75, 0.35], 0.05); k.box(k.M.dark, [2.15, 0.03, 0.8], [0, -0.68, 0.12], 0.01); k.box(k.M.steel, [0.7, 0.02, 0.4], [0, -0.68, 0.86], 0.01); const g = k.group([0, -0.7, -0.45], [-0.24, 0, 0]); k.box(k.M.steel, [2.5, 1.65, 0.1], [0, 0.83, 0], 0.05, undefined, g); k.print(screen((c, w, h) => { const l = c.createLinearGradient(0, 0, w, h); l.addColorStop(0, '#3b6bf0'); l.addColorStop(0.6, '#23265c'); l.addColorStop(1, '#e9b949'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.88)'; for (const [x, y, a, b] of [[40, 46, 200, 110], [260, 46, 212, 60], [260, 122, 212, 34], [40, 176, 130, 118], [190, 176, 282, 118]]) { c.beginPath(); c.roundRect(x, y, a, b, 14); c.fill() } }), 2.32, 1.48, [0, 0.84, 0.054], undefined, 0.5, g) },
  watch: (k) => { for (const s of [-1, 1]) k.box(k.M.navy, [0.8, 1.0, 0.18], [0, s * 1.02, -0.14], 0.09, [s * 0.3, 0, 0]); k.box(k.M.steel, [1.35, 1.6, 0.42], [0, 0, 0], 0.2); k.print(paint(300, 360, (c, w, h) => { c.fillStyle = '#0b0d26'; c.beginPath(); c.roundRect(0, 0, w, h, 54); c.fill(); c.lineCap = 'round'; for (const [r, col, e] of [[104, '#f0705e', 4.6], [78, '#4be3a0', 3.6], [52, '#6ea0ff', 5.2]] as const) { c.lineWidth = 19; c.strokeStyle = col; c.beginPath(); c.arc(w / 2, 196, r, -1.57, -1.57 + e); c.stroke() } c.fillStyle = '#fff'; c.font = `700 48px ${FONT}`; c.textAlign = 'center'; c.fillText('10:30', w / 2, 60) }), 1.16, 1.4, [0, 0, 0.215], undefined, 0.6); k.cyl(k.M.gold, 0.11, 0.11, 0.12, [0.72, 0.28, 0], [0, 0, Math.PI / 2]) },
  burger: (k) => { const bun = k.m(0xe09a4a, { roughness: 0.45 }); k.lathe(bun, [[0, -0.95], [0.95, -0.92], [1.12, -0.74], [1.08, -0.5], [0, -0.48]]); k.lathe(k.M.wood, [[0, -0.46], [1.12, -0.44], [1.18, -0.28], [1.1, -0.12], [0, -0.1]]).material = k.m(0x6d3c22, { roughness: 0.6 }); k.box(k.m(0xffc53d), [1.75, 0.07, 1.75], [0, -0.05, 0], 0.03, [0, 0.4, 0]); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.sph(k.M.green, 0.24, [Math.cos(a) * 1.0, 0.06 + (i % 2) * 0.05, Math.sin(a) * 1.0], [1, 0.36, 1]) } k.cyl(k.M.red, 0.98, 0.98, 0.14, [0, 0.16, 0]); k.lathe(bun, [[1.08, 0.24], [1.14, 0.4], [0.98, 0.76], [0.56, 1.02], [0, 1.1]]); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.16 + (i / 26) * 0.72; k.sph(k.M.ivory, 0.055, [Math.cos(a) * r, 1.09 - r * r * 0.5, Math.sin(a) * r], [1, 0.6, 1.5]) } },
  coffee: (k) => { k.lathe(k.M.white, [[0, -1.1], [0.55, -1.1], [0.62, -1.0], [0.82, 0.55], [0.84, 0.62], [0, 0.62]]); k.lathe(k.M.royal, [[0.665, -0.6], [0.72, -0.55], [0.79, 0.02], [0.745, 0.08]]); k.lathe(k.M.navy, [[0.9, 0.58], [0.92, 0.7], [0.8, 0.78], [0.74, 0.96], [0, 0.98]]); k.ext(k.M.gold, starPts(0.26, 0.11), 0.05, [0, -0.26, 0.75], [-0.1, 0, 0], 0.03); for (const s of [-1, 1]) k.tube(k.M.white, [[s * 0.22, 1.18, 0], [s * 0.22 + 0.12, 1.36, 0], [s * 0.22 - 0.1, 1.56, 0], [s * 0.22 + 0.04, 1.76, 0]], 0.05) },

  siraj: (k) => lantern(k, 'hi'), 'f-ok': (k) => lantern(k, 'ok'), 'f-love': (k) => lantern(k, 'love'), 'f-ask': (k) => lantern(k, 'ask'), 'f-luck': (k) => lantern(k, 'luck'), 'f-grad': (k) => lantern(k, 'grad'), 'f-wow': (k) => lantern(k, 'wow'),
}
export const MODEL_IDS = Object.keys(B) as ArtId[]

/** Builds one model, centred and scaled to fit a unit-radius view. */
export function buildModel(id: ArtId): THREE.Group {
  const k = kit()
  B[id](k)
  k.root.updateMatrixWorld(true)
  const b = new THREE.Box3().setFromObject(k.root, true), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3())
  const out = new THREE.Group()
  k.root.position.copy(c).negate()
  out.add(k.root)
  out.scale.setScalar(2 / Math.hypot(s.x, s.y, s.z * 0.5))
  return out
}
