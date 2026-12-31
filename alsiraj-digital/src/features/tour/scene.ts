import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { SPOTS, type SpotId } from '../../data/campus'
import { paint, type Vec } from '../../three/kit'
import { grain, leaves, stone, pavers, soft, court, pitch, sign, redSign, crest, flag, rooms } from './textures'

export interface Projection { id: SpotId; x: number; y: number; visible: boolean; depth: number }
export interface TourScene {
  focus(id: SpotId | null): void
  zoom(step: 1 | -1): void
  setNight(on: boolean): void
  resize(): void
  dispose(): void
}
export interface TourOptions { night: boolean; calm: boolean; seal: HTMLImageElement; onPick: (id: SpotId) => void; onProject: (p: Projection[]) => void; onDrag: () => void }

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
const UP = V(0, 1, 0)
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }

export function createScene(canvas: HTMLCanvasElement, opts: TourOptions): TourScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  const small = Math.min(screen.width, screen.height) < 700
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 1, 700)
  const controls = new OrbitControls(camera, canvas)
  Object.assign(controls, { enablePan: false, enableDamping: true, dampingFactor: 0.06, maxPolarAngle: 1.46, minDistance: 18, maxDistance: 230, autoRotate: !opts.calm, autoRotateSpeed: 0.35 })
  const trash: { dispose(): void }[] = [controls]
  const keep = <T extends { dispose(): void }>(x: T) => (trash.push(x), x)

  /* ---- materials: every wall texture is in metres, so stone courses line up between buildings ---- */
  const tex = (t: THREE.Texture, metres: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres); return keep(t) }
  const std = (o: THREE.MeshStandardMaterialParameters) => keep(new THREE.MeshStandardMaterial({ roughness: 0.86, envMapIntensity: 0.5, vertexColors: true, ...o }))
  const st = tex(stone(), 7.2), stB = tex(stone(true), 7.2)
  const glow = tex(rooms(), 1); glow.repeat.set(1 / 13, 1 / 15.2)
  const M = {
    stone: std({ map: st, bumpMap: stB, bumpScale: 1.6 }), trim: std({ color: 0xf4f1ea, roughness: 0.7 }), base: std({ color: 0xa79f90 }), roof: std({ map: tex(grain('#dedad1', 22, 0.07), 6) }),
    frame: std({ color: 0x2b3040, roughness: 0.4, metalness: 0.5 }), glass: std({ color: 0x5b7f9e, roughness: 0.07, metalness: 0.85, envMapIntensity: 1.35, emissive: 0x000000 }), lit: std({ color: 0x5b7f9e, roughness: 0.07, metalness: 0.85, envMapIntensity: 1.35, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 0 }),
    pave: std({ map: tex(pavers(), 4.2) }), asphalt: std({ map: tex(grain('#6d6d6c', 34, 0.07), 6), roughness: 0.95 }), grass: std({ map: tex(grain('#7dab4b', 36, 0.13, true), 8), roughness: 1, envMapIntensity: 0.25 }), field: std({ map: tex(grain('#8fae5c', 40, 0.12, true), 24), roughness: 1, envMapIntensity: 0.2 }),
    line: std({ color: 0xf4f4ef, roughness: 0.8 }), curb: std({ color: 0xd9d6cd }), iron: std({ color: 0x1c1e24, roughness: 0.45, metalness: 0.7 }), blue: std({ color: 0x23379c, roughness: 0.4 }), red: std({ color: 0xc4362c, roughness: 0.6 }), wood: std({ color: 0x8f6a45 }), awning: std({ color: 0x2f5bd7, roughness: 0.7 }),
    lamp: std({ color: 0xfff2d6, emissive: 0xffcf87, emissiveIntensity: 0 }), hedge: std({ map: tex(grain('#5f8f40', 34, 0.3, true), 1.6), roughness: 1 }), dry: std({ color: 0xcdbb98, map: tex(grain('#ffffff', 30, 0.05), 14), roughness: 1, envMapIntensity: 0.25 }), city: std({ color: 0xd8d0c0 }),
  }
  type Mat = keyof typeof M

  /* ---- batching: thousands of parts become one draw call per material ---- */
  const bins = new Map<string, { mat: THREE.Material; geos: THREE.BufferGeometry[]; cast: boolean }>()
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), n3 = new THREE.Vector3(), p3 = new THREE.Vector3()
  const frame: THREE.Matrix4[] = [new THREE.Matrix4()]
  const inside = (x: number, z: number, ry: number, fn: () => void) => { frame.push(frame.at(-1)!.clone().multiply(m4.compose(V(x, 0, z), q.setFromAxisAngle(UP, ry), V(1, 1, 1)).clone())); fn(); frame.pop() }
  const add = (mat: Mat, src: THREE.BufferGeometry, at: Vec = [0, 0, 0], rot: Vec = [0, 0, 0], cast = true, shade = false) => {
    const g = src.index ? src.toNonIndexed() : src
    g.applyMatrix4(m4.compose(V(...at), q.setFromEuler(new THREE.Euler(...rot)), V(1, 1, 1)))
    g.applyMatrix4(frame.at(-1)!)
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      p3.fromBufferAttribute(p, i); n3.fromBufferAttribute(n, i)
      if (Math.abs(n3.y) > 0.7) { uv[i * 2] = p3.x; uv[i * 2 + 1] = p3.z } else { const l = Math.hypot(n3.x, n3.z) || 1; uv[i * 2] = (p3.x * n3.z - p3.z * n3.x) / l; uv[i * 2 + 1] = p3.y }
      // Walls darken towards the ground, the way daylight falls off near paving.
      const k = shade ? THREE.MathUtils.lerp(0.74, 1.04, Math.min(1, Math.max(0, p3.y) / 7)) : 1
      col[i * 3] = k; col[i * 3 + 1] = k * (shade ? 0.995 : 1); col[i * 3 + 2] = k * (shade ? 0.985 : 1)
    }
    const o = new THREE.BufferGeometry()
    o.setAttribute('position', p); o.setAttribute('normal', n); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const key = `${mat}:${cast}`
    if (!bins.has(key)) bins.set(key, { mat: M[mat], geos: [], cast })
    bins.get(key)!.geos.push(o)
  }
  const box = (mat: Mat, w: number, h: number, d: number, x = 0, y = 0, z = 0, r = 0.12, ry = 0, cast = true) => {
    const rad = Math.min(r, w / 2.01, h / 2.01, d / 2.01)
    add(mat, rad > 0.02 ? new RoundedBoxGeometry(w, h, d, 2, rad) : new THREE.BoxGeometry(w, h, d), [x, y + h / 2, z], [0, ry, 0], cast, mat === 'stone')
  }
  const cyl = (mat: Mat, r1: number, r2: number, h: number, x: number, y: number, z: number, seg = 20, cast = true) => add(mat, new THREE.CylinderGeometry(r1, r2, h, seg), [x, y + h / 2, z], undefined, cast)
  const flat = (mat: Mat, w: number, d: number, x: number, z: number, y: number, ry = 0) => add(mat, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), [x, y, z], [0, ry, 0], false)
  const disc = (mat: Mat, r0: number, r1: number, x: number, z: number, y: number) => add(mat, new THREE.RingGeometry(r0, r1, 72).rotateX(-Math.PI / 2), [x, y, z], undefined, false)
  const lathe = (mat: Mat, pts: [number, number][], x: number, z: number, y = 0, seg = 56) => add(mat, new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), [x, y, z])
  /** Soft contact shadow on the ground around a footprint. */
  const softMat = keep(new THREE.MeshBasicMaterial({ map: keep(soft()), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  const contacts: THREE.BufferGeometry[] = []
  const contact = (w: number, d: number, x: number, z: number, ry = 0, spread = 3.4) => contacts.push(new THREE.PlaneGeometry(w + spread * 2, d + spread * 2).rotateX(-Math.PI / 2).rotateY(ry).translate(x, 0.075, z))

  /* ---- picking volumes ---- */
  const pickables: THREE.Mesh[] = []
  const hit = (id: SpotId, w: number, h: number, d: number, x: number, z: number) => { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d))); m.position.set(x, h / 2, z); m.userData.spot = id; m.visible = false; m.updateMatrixWorld(); pickables.push(m) }

  /* ---- window: reveal, frame, glass and sill, all bevelled ---- */
  let wins = 0
  const windowAt = (x: number, y: number, z: number, ry: number, w: number, h: number) => {
    const c = Math.cos(ry), s = Math.sin(ry), off = (d: number, u = 0): [number, number] => [x + s * d + c * u, z + c * d - s * u]
    const [fx, fz] = off(0.02), [gx, gz] = off(0.13), [sx, sz] = off(0.2)
    box('frame', w + 0.24, h + 0.24, 0.24, fx, y - 0.12, fz, 0.05, ry, false)
    box(rnd(wins++) > 0.42 ? 'lit' : 'glass', w, h, 0.06, gx, y, gz, 0.01, ry, false)
    if (w > 1) { const [mx, mz] = off(0.18); box('frame', 0.08, h, 0.05, mx, y, mz, 0.01, ry, false) }
    box('trim', w + 0.6, 0.16, 0.34, sx, y - 0.3, sz, 0.06, ry)
  }

  /* ---- a teaching block: stone body, projecting bays, pilasters, cornice, roof plant ---- */
  const block = (w: number, d: number, h: number, bays: number[], doorAt: 1 | -1) => {
    const fh = h / 3
    box('base', w + 0.5, 0.7, d + 0.5, 0, 0, 0, 0.1); box('stone', w, h, d, 0, 0, 0, 0.22)
    const face = (len: number, dist: number, ry: number, deep: number[]) => {
      const c = Math.cos(ry), s = Math.sin(ry), at = (u: number, out: number): [number, number] => [s * (dist + out) + c * u, c * (dist + out) - s * u]
      const step = 3.2, n = Math.floor((len - 2) / step)
      for (const b of deep) { const [x, z] = at(b, 0.35); box('stone', step * 2 - 0.35, h + 0.5, 1.0, x, 0, z, 0.2, ry); const [cx, cz] = at(b, 0.4); box('trim', step * 2 + 0.2, 0.45, 1.5, cx, h + 0.45, cz, 0.12, ry) }
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * step, out = deep.some((b) => Math.abs(u - b) < step) ? 0.87 : 0.02
        for (let f = 0; f < 3; f++) { const [x, z] = at(u, out); windowAt(x, f * fh + fh * 0.3, z, ry, 1.35, fh * 0.52) }
      }
      for (let i = 0; i <= n; i++) { const u = (i - n / 2) * step; if (deep.some((b) => Math.abs(u - b) < step * 0.95)) continue; const [x, z] = at(u, 0.05); box('stone', 0.5, h - 0.1, 0.4, x, 0.1, z, 0.1, ry) }
      for (const y of [fh, fh * 2]) { const [x, z] = at(0, 0.04); box('trim', len - 0.3, 0.2, 0.22, x, y - 0.1, z, 0.07, ry, false) }
    }
    face(w, d / 2, 0, bays); face(w, d / 2, Math.PI, bays); face(d, w / 2, Math.PI / 2, []); face(d, w / 2, -Math.PI / 2, [])
    box('trim', w + 0.7, 0.42, d + 0.7, 0, h - 0.05, 0, 0.14)
    for (const s of [-1, 1]) { box('stone', w + 0.2, 0.95, 0.4, 0, h + 0.3, s * (d / 2 - 0.1), 0.1); box('stone', 0.4, 0.95, d - 0.2, s * (w / 2 - 0.1), h + 0.3, 0, 0.1); box('trim', w + 0.4, 0.16, 0.6, 0, h + 1.22, s * (d / 2 - 0.1), 0.06); box('trim', 0.6, 0.16, d - 0.4, s * (w / 2 - 0.1), h + 1.22, 0, 0.06) }
    box('roof', w - 0.8, 0.1, d - 0.8, 0, h + 0.36, 0, 0)
    for (let i = 0; i < 6; i++) { const x = -w * 0.36 + (i * w) / 7, z = (i % 2 ? 1 : -1) * d * 0.2; box('trim', 1.7, 1.0, 1.2, x, h + 0.55, z, 0.1); cyl('frame', 0.42, 0.42, 0.08, x, h + 1.54, z) }
    box('stone', 4.6, 2.2, 3.6, w * 0.3, h + 0.4, 0, 0.15); box('trim', 5, 0.25, 4, w * 0.3, h + 2.6, 0, 0.1)
    // Entrance towards the courtyard or the parking strip.
    const dz = doorAt * (d / 2 + 0.9); box('trim', 5.4, 0.3, 2.6, 0, 3.4, dz + doorAt * 0.7, 0.12); box('lit', 3.4, 3, 0.12, 0, 0.35, dz + doorAt * 0.02, 0.02, 0, false); for (const x of [-2.3, 2.3]) cyl('trim', 0.2, 0.24, 3.2, x, 0.2, dz + doorAt * 1.6); box('curb', 7, 0.18, 3.6, 0, 0.02, dz + doorAt * 1.2, 0.06)
  }

  /* ---- ground ---- */
  const land = new THREE.Mesh(keep(new THREE.CircleGeometry(420, 64).rotateX(-Math.PI / 2)), M.dry)
  { const g = land.geometry, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)) }
  land.position.y = -0.12; land.receiveShadow = true; scene.add(land)
  flat('pave', 158, 118, 8, -3, 0)
  const lawn = (x: number, z: number, w: number, d: number, hedge = true) => { box('curb', w + 0.7, 0.26, d + 0.7, x, -0.04, z, 0.1, 0, false); flat('grass', w, d, x, z, 0.24); if (hedge) for (const s of [-1, 1]) { box('hedge', w - 1.2, 0.7, 0.7, x, 0.2, z + s * (d / 2 - 0.7), 0.3); box('hedge', 0.7, 0.7, d - 2.6, x + s * (w / 2 - 0.7), 0.2, z, 0.3) } }
  // Courtyard: lawns around the fountain, as on the plan.
  lawn(-26, -7, 26, 9); lawn(26, -7, 26, 9); lawn(-26, -25, 26, 9); lawn(26, -25, 26, 9); lawn(-11, -31, 8, 7, false); lawn(11, -31, 8, 7, false)
  // Front strip: one-way road with parking on both sides of the gate.
  flat('asphalt', 146, 9, 6, 45, 0.02); flat('asphalt', 18, 18, 0, 49, 0.025)
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 15; i++) flat('line', 0.14, 5, s * (15 + i * 3.4), 37.6, 0.035)
  for (const s of [-1, 1]) flat('asphalt', 51, 5.4, s * 39.5, 37.6, 0.02)
  flat('asphalt', 9, 96, -66, -4, 0.02); for (let i = 0; i < 20; i++) flat('line', 4.6, 0.14, -58.6, 34 - i * 3.6, 0.035); flat('asphalt', 5.4, 70, -58.6, -1, 0.02)
  // City road, its planted median, and the approach.
  flat('asphalt', 460, 11, 0, 78, 0); flat('asphalt', 460, 11, 0, 94, 0); box('curb', 460, 0.24, 4, 0, 0, 86, 0.1, 0, false); flat('grass', 459, 3.4, 0, 86, 0.25)
  for (let i = -26; i <= 26; i++) { flat('line', 3.6, 0.18, i * 8, 78, 0.02); flat('line', 3.6, 0.18, i * 8 + 3, 94, 0.02) }
  for (const s of [-1, 1]) flat('asphalt', 9.4, 20, s * 8.6, 65, 0.015)
  for (const s of [-1, 1]) { box('curb', 58, 0.26, 12.6, s * 45.5, -0.04, 64.6, 0.1, 0, false); flat('grass', 57.4, 12, s * 45.5, 64.6, 0.24); for (let i = 0; i < 15; i++) add('hedge', new THREE.IcosahedronGeometry(0.85 + rnd(i) * 0.35, 2), [s * (19.5 + i * 3.8), 0.75, 60.6 + Math.sin(i * 0.9) * 0.8]) }
  for (const [x, z, w, d] of [[-126, 10, 86, 116], [-126, -98, 90, 70], [134, -96, 90, 66], [142, 30, 78, 76], [0, -110, 128, 74], [-70, 128, 120, 52], [80, 128, 120, 52]] as const) flat('field', w, d, x, z, -0.05)

  /* ---- perimeter wall: stone piers with iron railings ---- */
  const wall = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), n = Math.round(len / 6)
    box('stone', len, 0.9, 0.5, (x0 + x1) / 2, 0, (z0 + z1) / 2, 0.08, ry); box('iron', len, 0.09, 0.09, (x0 + x1) / 2, 2.25, (z0 + z1) / 2, 0, ry, false); box('iron', len, 0.09, 0.09, (x0 + x1) / 2, 1.1, (z0 + z1) / 2, 0, ry, false)
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; box('stone', 0.8, 2.5, 0.8, x, 0, z, 0.1); box('trim', 1.05, 0.2, 1.05, x, 2.5, z, 0.07) }
    for (let i = 0; i < len / 0.55; i++) { const k = (i * 0.55) / len; box('iron', 0.05, 1.3, 0.05, x0 + (x1 - x0) * k, 0.95, z0 + (z1 - z0) * k, 0, ry, false) }
  }
  wall(-71, 56, -16.5, 56); wall(16.5, 56, 87, 56); wall(-71, 56, -71, -62); wall(87, 56, 87, -62); wall(-71, -62, 87, -62)

  /* ---- gate, from the photo: three stone piers, a deep beam with the name, the blue panel ---- */
  inside(0, 56, 0, () => {
    for (const s of [-1, 1]) { box('stone', 4.4, 6.4, 3, s * 14, 0, 0, 0.16); box('base', 4.7, 0.6, 3.3, s * 14, 0, 0, 0.1) }
    box('stone', 5.6, 6.4, 3, 0, 0, 0, 0.16); box('base', 5.9, 0.6, 3.3, 0, 0, 0, 0.1); box('trim', 4.3, 5, 0.2, 0, 0.7, 1.5, 0.08); box('blue', 3.8, 4.5, 0.2, 0, 0.95, 1.58, 0.05)
    box('stone', 33.4, 2.6, 3.6, 0, 6.2, 0, 0.2); box('trim', 34, 0.34, 4.1, 0, 6.05, 0, 0.12); box('trim', 34, 0.42, 4.2, 0, 8.72, 0, 0.14); box('stone', 13, 1.1, 2.6, 0, 9.0, 0, 0.18); box('trim', 13.5, 0.26, 3, 0, 10.05, 0, 0.1)
    for (const s of [-1, 1]) {
      for (const leaf of [0, 1]) { // Iron gates standing open.
        const x = s * (leaf ? 11.6 : 3.0), dir = leaf ? -1 : 1
        for (let i = 0; i < 9; i++) { const h = 3.3 + Math.sin((i / 8) * Math.PI * 0.5) * 0.7; box('iron', 0.07, h, 0.07, x + s * dir * 0.1, 0.2, -1.6 - i * 0.44, 0) }
        for (const y of [0.35, 1.7, 3.2]) box('iron', 0.09, 0.1, 3.9, x + s * dir * 0.1, y, -3.4, 0)
      }
      box('lamp', 0.5, 0.18, 0.5, s * 7.2, 5.85, 0, 0.05, 0, false)
    }
    // Planted bed in front, with marigolds.
    box('curb', 5.4, 0.35, 15, 0, 0, 11, 0.12); box('hedge', 4.7, 0.42, 14.2, 0, 0.12, 11, 0.12)
  })
  contact(36, 4, 0, 56)
  hit('gate', 34, 10.5, 6, 0, 56)
  const signs = new THREE.Group(); scene.add(signs)
  const board = (t: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry = 0, glow = 0) => { keep(t); const mat = keep(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, alphaTest: 0.05, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow })); const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), mat); m.position.set(x, y, z); m.rotation.y = ry; signs.add(m); return mat }
  const gateSign = board(sign(opts.seal), 31, 2.5, 0, 7.45, 57.86)

  /* ---- main building, from the photo: two canted stone towers around a curved glass front ---- */
  const roofSign: THREE.MeshStandardMaterial[] = []
  const tower = (h: number, s: number, floors: number) => {
    const sh = new THREE.Shape([[-3.6, -4.6], [2.4, -4.6], [4.6, -1.4], [4.6, 3.4], [1.6, 5.4], [-3.6, 4.2]].map(([x, z]) => new THREE.Vector2(x * s, -z)))
    add('stone', new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 2, curveSegments: 4 }).rotateX(-Math.PI / 2), [s * 7.2, 0, 0], undefined, true, true)
    const cap = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelSize: 0.42, bevelThickness: 0.12, bevelSegments: 2 }).rotateX(-Math.PI / 2)
    add('trim', cap, [s * 7.2, h + 0.1, 0]); add('roof', new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), [s * 7.2, h + 0.66, 0], undefined, false)
    const fh = h / floors
    // One window column on a face running from a to b, k of the way along it.
    const column = (a: [number, number], b: [number, number], k: number, wide = 1.05) => {
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, ry = Math.atan2(nx * s, nz), x = s * (7.2 + a[0] + dx * k + nx * 0.17), z = a[1] + dz * k + nz * 0.17
      for (let f = 0; f < floors; f++) windowAt(x, f * fh + fh * 0.3, z, ry, wide, fh * 0.56)
      for (let f = 1; f < floors; f++) box('trim', l - 0.3, 0.16, 0.16, s * (7.2 + (a[0] + b[0]) / 2 + nx * 0.17), f * fh - 0.08, (a[1] + b[1]) / 2 + nz * 0.17, 0.05, ry, false)
    }
    column([-3.6, 4.2], [1.6, 5.4], 0.34); column([-3.6, 4.2], [1.6, 5.4], 0.74); column([1.6, 5.4], [4.6, 3.4], 0.5, 1.2); column([4.6, 3.4], [4.6, -1.4], 0.3); column([4.6, 3.4], [4.6, -1.4], 0.7)
    for (const [x, z, r] of [[1.6, 5.4, 0.3], [4.6, 3.4, 0.8]]) box('stone', 0.9, h + 1.3, 0.9, s * (7.2 + x - 0.12), 0, z - 0.12, 0.16, s * r)
  }
  const glassFront = (r: number, h: number, z: number, y = 0) => {
    const a0 = -0.72, a1 = 0.72
    add('lit', new THREE.CylinderGeometry(r, r, h, 40, 1, true, a0, a1 - a0), [0, y + h / 2, z], undefined, false)
    for (let i = 0; i <= 9; i++) { const a = a0 + ((a1 - a0) * i) / 9; box('frame', 0.13, h, 0.2, Math.sin(a) * (r + 0.05), y, z + Math.cos(a) * (r + 0.05), 0.03, a) }
    for (let i = 0; i <= Math.round(h / 1.55); i++) add('frame', new THREE.TorusGeometry(r + 0.05, 0.06, 6, 40, a1 - a0).rotateX(Math.PI / 2).rotateY(-Math.PI / 2 + a1), [0, y + Math.min(h, i * 1.55), z], undefined, false)
    add('trim', new THREE.CylinderGeometry(r + 0.3, r + 0.3, 0.5, 40, 1, false, a0, a1 - a0), [0, y + h + 0.2, z])
  }
  inside(0, 15, 0, () => {
    box('stone', 13, 14.2, 7, 0, 0, -1.6, 0.2); box('trim', 13.4, 0.4, 7.4, 0, 14.2, -1.6, 0.12); tower(15.4, 1, 4); tower(15.4, -1, 4); glassFront(5.7, 12.6, 1.2, 1.2)
    box('trim', 9.6, 0.42, 5, 0, 3.6, 8.6, 0.16); for (const x of [-4, 4]) cyl('trim', 0.28, 0.34, 3.6, x, 0, 10.4); box('lit', 4.6, 2.9, 0.12, 0, 0.35, 7.06, 0.02, 0, false); for (let i = 0; i < 3; i++) box('curb', 11 - i, 0.16, 6 - i, 0, i * 0.14, 9.2, 0.05)
    // Roof frame that carries the red letters and the round crest.
    for (const x of [-5.6, -2.2, 2.2, 5.6]) box('iron', 0.14, 4.2, 0.14, x, 14.5, 1.9, 0); for (const y of [16, 18.6]) box('iron', 11.6, 0.12, 0.12, 0, y, 1.9, 0); cyl('iron', 0.09, 0.11, 6.4, 0, 18.6, 1.6)
    glassFront(4.4, 9, -8, 0.6)
  })
  roofSign.push(board(redSign(), 11.4, 2.5, 0, 17.3, 17.12, 0, 0.85), board(crest(opts.seal), 2.3, 2.3, 0, 20.1, 17.2, 0, 0.12))
  contact(25, 12, 0, 15); hit('main', 25, 21, 16, 0, 16)
  const flagTex = keep(flag()), flagGeo = keep(new THREE.PlaneGeometry(3.4, 2.1, 16, 6)), flagMesh = new THREE.Mesh(flagGeo, keep(new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 })))
  flagMesh.position.set(1.8, 23.9, 16.6); scene.add(flagMesh)
  const flagX = Float32Array.from({ length: flagGeo.attributes.position.count }, (_, i) => flagGeo.attributes.position.getX(i))

  /* ---- teaching blocks ---- */
  inside(-37, 14, 0, () => block(42, 15, 11.4, [-12.8, 12.8], 1)); contact(42, 15, -37, 14); hit('west', 43, 13, 17, -37, 14)
  inside(37, 14, 0, () => block(42, 15, 11.4, [-12.8, 12.8], 1)); contact(42, 15, 37, 14); hit('east', 43, 13, 17, 37, 14)
  inside(-31, -45, 0, () => block(42, 13, 11.4, [-9.6, 9.6], 1)); contact(42, 13, -31, -45); hit('law', 43, 13, 15, -31, -45)
  inside(31, -45, 0, () => block(42, 13, 11.4, [-9.6, 9.6], 1)); contact(42, 13, 31, -45); hit('library', 43, 13, 15, 31, -45)
  inside(0, -45, 0, () => { box('stone', 12, 11, 7, 0, 0, -1.4, 0.2); box('trim', 12.4, 0.4, 7.4, 0, 11, -1.4, 0.12); inside(0, 0, 0, () => { for (const s of [-1, 1]) { box('stone', 3.6, 12.4, 7.4, s * 5.4, 0, 0.6, 0.24, s * 0.5); box('trim', 4, 0.4, 7.8, s * 5.4, 12.4, 0.6, 0.12, s * 0.5) } }); glassFront(4.6, 10, 0.6, 0.6) }); contact(16, 9, 0, -45)

  /* ---- market and cafeteria ---- */
  inside(61, -24, 0, () => {
    box('base', 14.5, 0.6, 21.5, 0, 0, 0, 0.1); box('stone', 14, 7.6, 21, 0, 0, 0, 0.2); box('trim', 14.6, 0.4, 21.6, 0, 7.5, 0, 0.14); box('roof', 13, 0.1, 20, 0, 7.92, 0, 0)
    for (let i = 0; i < 6; i++) windowAt(-7.02, 4.6, -8.2 + i * 3.3, -Math.PI / 2, 1.6, 1.8)
    for (let i = 0; i < 4; i++) box('lit', 0.12, 2.7, 3.7, -7.05, 0.4, -7.4 + i * 4, 0.02, 0, false)
    for (let i = 0; i < 18; i++) add(i % 2 ? 'line' : 'awning', new THREE.BoxGeometry(2.6, 0.09, 1.02), [-8.1, 3.55, -8.7 + i * 1.02], [0, 0, 0.3])
    box('trim', 0.8, 0.2, 3.6, -7.5, 1.3, 8.3, 0.06); box('lit', 0.12, 1.5, 3.2, -7.08, 1.5, 8.3, 0.02, 0, false)
    for (const z of [-7.6, -3.6, 0.4, 4.4]) { cyl('line', 0.85, 0.85, 0.08, -11.6, 0.85, z); cyl('iron', 0.06, 0.06, 2.6, -11.6, 0, z, 8); add('awning', new THREE.ConeGeometry(1.75, 0.7, 24), [-11.6, 2.85, z]); for (const a of [0.4, 2.5, 4.6]) { cyl('wood', 0.28, 0.26, 0.5, -11.6 + Math.cos(a) * 1.35, 0, z + Math.sin(a) * 1.35, 14) } }
  })
  contact(14, 21, 61, -24); hit('market', 20, 9, 22, 59, -24)

  /* ---- pitch, stand and basketball court ---- */
  const print = (t: THREE.Texture, w: number, d: number, x: number, z: number, y: number) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), keep(new THREE.MeshStandardMaterial({ map: keep(t), roughness: 0.95, envMapIntensity: 0.3 }))); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m) }
  print(pitch(), 18, 30, 70, 10, 0.1); print(court(), 13, 22, 101, 8, 0.05); box('curb', 19, 0.12, 31, 70, -0.05, 10, 0.05, 0, false)
  for (const s of [-1, 1]) { const z = 10 + s * 14.6; for (const x of [-1.7, 1.7]) cyl('line', 0.07, 0.07, 2.1, 70 + x, 0, z, 10); add('line', new THREE.CylinderGeometry(0.07, 0.07, 3.5, 10).rotateZ(Math.PI / 2), [70, 2.1, z]); cyl('iron', 0.12, 0.14, 3.3, 101, 0, 8 + s * 10.4, 10); box('line', 1.9, 1.2, 0.1, 101, 2.8, 8 + s * 9.7, 0.05) }
  for (let i = 0; i < 4; i++) { box('curb', 0.95, 0.45 * (i + 1), 24, 81 + i * 0.95, 0, 10, 0.05); for (let k = 0; k < 16; k++) box(k % 5 ? 'red' : 'line', 0.55, 0.32, 1.1, 81 + i * 0.95, 0.45 * (i + 1), -0.9 + k * 1.45, 0.12) }
  hit('pitch', 30, 3, 32, 73, 10)

  /* ---- fountain ---- */
  const F = V(0, 0, -16)
  disc('curb', 0, 11, 0, -16, 0.06); disc('awning', 9.7, 10.1, 0, -16, 0.08)
  lathe('trim', [[6.6, 0], [6.8, 0.2], [6.75, 0.85], [6.5, 0.98], [6.0, 0.95], [5.9, 0.8], [5.9, 0.1]], 0, -16); lathe('trim', [[0.9, 0], [0.6, 0.5], [0.42, 1.3], [0.5, 1.75], [2.4, 2.25], [2.6, 2.42], [2.5, 2.52], [2.2, 2.4], [0.4, 2.1], [0.34, 2.9], [0.4, 3.2], [1.15, 3.5], [1.2, 3.62], [1, 3.64], [0, 3.4]], 0, -16)
  const waterN = keep(paint(256, 256, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = (a: number, b: number, o: number) => Math.sin(((x * a + y * b) / w) * Math.PI * 2 + o); const i = (y * w + x) * 4; im.data[i] = 128 + 34 * (f(3, 1, 0) + f(5, -4, 1) * 0.6); im.data[i + 1] = 128 + 34 * (f(-1, 4, 2) + f(6, 3, 4) * 0.6); im.data[i + 2] = 240; im.data[i + 3] = 255 } c.putImageData(im, 0, 0) }))
  waterN.colorSpace = THREE.NoColorSpace; waterN.wrapS = waterN.wrapT = THREE.RepeatWrapping; waterN.repeat.set(3, 3)
  const water = keep(new THREE.MeshStandardMaterial({ color: 0x2f86a8, roughness: 0.04, metalness: 0.35, normalMap: waterN, normalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.5 }))
  for (const [r, y] of [[5.95, 0.72], [2.3, 2.42]]) { const m = new THREE.Mesh(keep(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2)), water); m.position.set(0, y, -16); scene.add(m) }
  const DROPS = 260, dropGeo = keep(new THREE.BufferGeometry()); dropGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(DROPS * 3), 3))
  const dropMat = keep(new THREE.PointsMaterial({ size: 0.26, map: keep(paint(32, 32, (c) => { const g = c.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(210,235,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32) })), transparent: true, depthWrite: false, opacity: 0.8 }))
  const drops = new THREE.Points(dropGeo, dropMat); drops.position.copy(F); drops.frustumCulled = false; scene.add(drops)
  const spray = (t: number) => { const p = dropGeo.attributes.position; for (let i = 0; i < DROPS; i++) { const jet = i % 3 === 0, k = (t * (jet ? 0.62 : 0.78) + rnd(i)) % 1, a = jet ? rnd(i + 900) * 6.283 : ((i % 12) / 12) * 6.283; if (jet) p.setXYZ(i, Math.cos(a) * k * 1.1, 3.6 + 9.6 * k * (0.86 - k), Math.sin(a) * k * 1.1); else { const r = 5.6 - k * 4.2; p.setXYZ(i, Math.cos(a) * r, 0.75 + 8.4 * k * (1 - k) + k * 0.6, Math.sin(a) * r) } } p.needsUpdate = true }
  hit('plaza', 15, 5, 15, 0, -16)
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39, x = Math.cos(a) * 9, z = -16 + Math.sin(a) * 9; box('wood', 2.2, 0.12, 0.6, x, 0.5, z, 0.05, -a + Math.PI / 2); for (const s of [-0.8, 0.8]) box('iron', 0.12, 0.5, 0.5, x + Math.cos(-a + Math.PI / 2) * s, 0, z - Math.sin(-a + Math.PI / 2) * s, 0.03, -a + Math.PI / 2) }

  /* ---- lamp posts ---- */
  for (const [x, z] of [[-13, 33], [13, 33], [-40, 33], [40, 33], [-12, -4], [12, -4], [-12, -28], [12, -28], [-42, -16], [42, -16], [58, 27], [-52, -34]]) { cyl('iron', 0.07, 0.12, 5, x, 0, z, 10); box('iron', 1.4, 0.08, 0.08, x, 4.95, z, 0); for (const s of [-1, 1]) box('lamp', 0.5, 0.14, 0.3, x + s * 0.6, 4.8, z, 0.05, 0, false) }

  /* ---- merge ---- */
  for (const { mat, geos, cast } of bins.values()) { const g = keep(mergeGeometries(geos)), m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); geos.length = 0 }
  { const m = new THREE.Mesh(keep(mergeGeometries(contacts)), softMat); m.renderOrder = 1; scene.add(m) }

  /* ---- trees: soft-shaded leaf cards around a crown ---- */
  {
    const at: [number, number, number][] = []
    for (const s of [-1, 1]) { for (const z of [-7, -25]) for (let i = 0; i < 4; i++) at.push([s * (16.5 + i * 6.2), z + ((i % 2) - 0.5) * 2.4, 0.86 + rnd(i + z) * 0.3]); at.push([s * 11, -31, 0.95], [s * 13.6, 26, 0.7], [s * 61, 31, 0.9]) }
    for (let i = 0; i < 12; i++) at.push([-75.5, 48 - i * 9, 0.8 + rnd(i) * 0.4]); for (let i = 0; i < 9; i++) at.push([92.5, -50 + i * 6, 0.8 + rnd(i + 40) * 0.4]); for (let i = 0; i < 16; i++) at.push([-62 + i * 9, -66, 0.8 + rnd(i + 70) * 0.45])
    for (let i = 0; i < 44; i++) { const a = rnd(i + 500) * 6.283, r = 118 + rnd(i + 600) * 90, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z < 68 || z > 104) at.push([x, z, 0.9 + rnd(i) * 0.7]) }
    for (let i = 0; i < 26; i++) at.push([-150 + i * 12, 86, 0.5])
    const cards: THREE.BufferGeometry[] = []
    const N = small ? 46 : 64
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, k = 0.62 + 0.38 * rnd(i + 3), c = V(Math.cos(a) * r * 1.75 * k, 4.3 + y * 1.6 * k, Math.sin(a) * r * 1.75 * k)
      const g = new THREE.PlaneGeometry(1.75, 1.75); g.applyQuaternion(q2.setFromEuler(new THREE.Euler(rnd(i) * 6, rnd(i + 20) * 6, rnd(i + 30) * 6))); g.translate(c.x, c.y, c.z)
      const p = g.attributes.position, n = g.attributes.normal; for (let v = 0; v < 4; v++) { n3.set(p.getX(v), (p.getY(v) - 3.6) * 1.1, p.getZ(v)).normalize(); n.setXYZ(v, n3.x, n3.y, n3.z) }
      const col = new Float32Array(12); for (let v = 0; v < 4; v++) { const l = 0.58 + 0.5 * THREE.MathUtils.smoothstep(p.getY(v), 2.6, 6); col.set([l, l, l], v * 3) } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); cards.push(g)
    }
    const leafMat = std({ map: keep(leaves()), alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.35 })
    const crown = new THREE.InstancedMesh(keep(mergeGeometries(cards)), leafMat, at.length), trunk = new THREE.InstancedMesh(keep(mergeGeometries([new THREE.CylinderGeometry(0.13, 0.26, 3.4, 9).translate(0, 1.7, 0), new THREE.CylinderGeometry(0.05, 0.12, 1.8, 7).rotateZ(0.6).translate(-0.5, 3.6, 0), new THREE.CylinderGeometry(0.05, 0.12, 1.8, 7).rotateZ(-0.6).translate(0.5, 3.6, 0.1)])), keep(new THREE.MeshStandardMaterial({ color: 0x74593f, roughness: 1 })), at.length)
    const tint = new THREE.Color()
    at.forEach(([x, z, s], i) => { m4.compose(V(x, 0, z), q.setFromAxisAngle(UP, rnd(i) * 6.28), V(s, s * (0.92 + rnd(i + 9) * 0.25), s)); crown.setMatrixAt(i, m4); trunk.setMatrixAt(i, m4); crown.setColorAt(i, tint.setHSL(0.24 + rnd(i + 5) * 0.05, 0.42, 0.78 + rnd(i + 7) * 0.2)) })
    crown.castShadow = trunk.castShadow = crown.receiveShadow = true; scene.add(crown, trunk); trash.push(crown, trunk)
    const fl = new THREE.InstancedMesh(keep(new THREE.IcosahedronGeometry(0.17, 1)), keep(new THREE.MeshStandardMaterial({ roughness: 0.8 })), 230)
    for (let i = 0; i < 230; i++) { fl.setMatrixAt(i, m4.compose(V((rnd(i) - 0.5) * 4.3, 0.6 + rnd(i + 1) * 0.16, 67 + (rnd(i + 2) - 0.5) * 13.6), q.identity(), V(1, 0.8, 1).multiplyScalar(0.7 + rnd(i + 3) * 0.7))); fl.setColorAt(i, tint.set(['#f08a1c', '#f6b22b', '#e2601a'][i % 3])) }
    scene.add(fl); trash.push(fl)
  }

  /* ---- cars ---- */
  const carGeo = (() => {
    const paintIt = (g: THREE.BufferGeometry, c: number) => { const o = g.index ? g.toNonIndexed() : g, k = new THREE.Color(c), a = new Float32Array(o.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([k.r, k.g, k.b], i); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); return o }
    const cabin = new RoundedBoxGeometry(1.52, 0.62, 2.3, 3, 0.26), p = cabin.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * 0.74); p.setX(i, p.getX(i) * 0.86) } cabin.computeVertexNormals()
    const wheels = [-1, 1].flatMap((x) => [-1.32, 1.3].map((z) => paintIt(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 18).rotateZ(Math.PI / 2).translate(x * 0.82, 0.33, z), 0x15161a)))
    const light = (x: number, z: number, c: number) => paintIt(new RoundedBoxGeometry(0.42, 0.16, 0.08, 2, 0.03).translate(x, 0.68, z), c)
    return { body: keep(mergeGeometries([paintIt(new RoundedBoxGeometry(1.78, 0.62, 4.3, 4, 0.25).translate(0, 0.66, 0), 0xffffff), paintIt(new RoundedBoxGeometry(1.28, 0.08, 1.5, 2, 0.03).translate(0, 1.54, -0.18), 0xffffff)])), rest: keep(mergeGeometries([paintIt(cabin.translate(0, 1.22, -0.18), 0x1c2836), ...wheels, light(-0.58, 2.13, 0xfff6de), light(0.58, 2.13, 0xfff6de), light(-0.58, -2.13, 0xc02a22), light(0.58, -2.13, 0xc02a22)])) }
  })()
  const parked: [number, number, number][] = []
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) if (rnd(i * 3 + s) > 0.34) parked.push([s * (16.7 + i * 3.4), 37.7, rnd(i) > 0.5 ? 0 : Math.PI])
  for (let i = 0; i < 18; i++) if (rnd(i * 5 + 2) > 0.45) parked.push([-58.7, 32.2 - i * 3.6, Math.PI / 2])
  const MOVING = 8, carN = parked.length + MOVING
  const carBody = new THREE.InstancedMesh(carGeo.body, keep(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 })), carN), carRest = new THREE.InstancedMesh(carGeo.rest, keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.4, envMapIntensity: 1.2 })), carN)
  const setCar = (i: number, x: number, z: number, ry: number) => { m4.compose(V(x, 0.02, z), q.setFromAxisAngle(UP, ry), V(1, 1, 1)); carBody.setMatrixAt(i, m4); carRest.setMatrixAt(i, m4) }
  const carCols = ['#f3f4f5', '#dcdfe2', '#2a2d33', '#8d949c', '#a52a24', '#23456f', '#f7f7f4', '#5d6269']
  for (let i = 0; i < carN; i++) carBody.setColorAt(i, new THREE.Color(carCols[Math.floor(rnd(i + 77) * carCols.length)]))
  parked.forEach(([x, z, r], i) => setCar(i, x, z, r)); carBody.castShadow = carRest.castShadow = true; carBody.frustumCulled = carRest.frustumCulled = false
  scene.add(carBody, carRest); trash.push(carBody, carRest)
  const drive = (t: number) => { for (let i = 0; i < MOVING; i++) { const dir = i % 2 ? 1 : -1, x = (((t * (9 + (i % 3) * 2) + i * 61) % 380) - 190) * dir; setCar(parked.length + i, x, dir > 0 ? 94 + ((i >> 1) % 2 ? 2.6 : -2.6) : 78 + ((i >> 1) % 2 ? 2.6 : -2.6), (dir * Math.PI) / 2) } carBody.instanceMatrix.needsUpdate = carRest.instanceMatrix.needsUpdate = true }

  /* ---- people ---- */
  const routes = [[V(-8, 0, 60), V(-7, 0, 48), V(-2, 0, 34), V(0, 0, 27)], [V(-14.5, 0, 28), V(-14.4, 0, 8), V(-13, 0, -2), V(-9, 0, -10), V(-7.8, 0, -20), V(-2, 0, -36)], [V(14.5, 0, 26), V(14.4, 0, 6), V(12, 0, -3), V(8.6, 0, -11), V(9.6, 0, -16), V(40, 0, -16), V(50, 0, -22)], [V(-40, 0, -16), V(-14, 0, -16), V(-9, 0, -18), V(-6, 0, -25), V(0, 0, -36)], [V(50, 0, -12), V(44, 0, -1.4), V(18, 0, -1.2), V(12, 0, -5), V(9, 0, -12)], [V(-30, 0, 29), V(-12, 0, 30), V(6, 0, 31), V(34, 0, 29)]].map((p) => new THREE.CatmullRomCurve3(p))
  const part = (g: THREE.BufferGeometry, k: number[]) => { const o = g.index ? g.toNonIndexed() : g, a = new Float32Array(o.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set(k, i); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); return o }
  const folkGeo = keep(mergeGeometries([part(new THREE.CapsuleGeometry(0.23, 0.42, 4, 10).translate(0, 1.15, 0), [1, 1, 1]), part(new THREE.CapsuleGeometry(0.1, 0.62, 3, 8).translate(-0.12, 0.42, 0.06), [0.1, 0.11, 0.18]), part(new THREE.CapsuleGeometry(0.1, 0.62, 3, 8).translate(0.12, 0.42, -0.06), [0.1, 0.11, 0.18]), part(new THREE.SphereGeometry(0.16, 14, 10).translate(0, 1.68, 0), [0.72, 0.5, 0.38]), part(new THREE.SphereGeometry(0.172, 14, 10).scale(1, 0.8, 1).translate(0, 1.74, -0.02), [0.09, 0.07, 0.06])]))
  const FOLK = 34, folk = new THREE.InstancedMesh(folkGeo, keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })), FOLK), wear = ['#e8edf7', '#33539b', '#7d4a50', '#4b6a5b', '#e6d9bd', '#2b2d49']
  for (let i = 0; i < FOLK; i++) folk.setColorAt(i, new THREE.Color(wear[i % wear.length])); folk.frustumCulled = false; folk.castShadow = true; scene.add(folk); trash.push(folk)
  const walk = (t: number) => { for (let i = 0; i < FOLK; i++) { const c = routes[i % routes.length], k = (t * (0.011 + (i % 4) * 0.0022) + i * 0.137) % 2, u = k > 1 ? 2 - k : k, p = c.getPointAt(u), d = c.getTangentAt(u); const off = ((i % 5) - 2) * 0.5; m4.compose(V(p.x + d.z * off, 0.05 + Math.abs(Math.sin(t * 5 + i)) * 0.04, p.z - d.x * off), q.setFromAxisAngle(UP, Math.atan2(d.x, d.z) + (k > 1 ? Math.PI : 0)), V(1, 1, 1)); folk.setMatrixAt(i, m4) } folk.instanceMatrix.needsUpdate = true }

  /* ---- neighbourhood beyond the fields ---- */
  {
    const im = new THREE.InstancedMesh(keep(new RoundedBoxGeometry(1, 1, 1, 1, 0.03).translate(0, 0.5, 0)), keep(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 })), 150), c = new THREE.Color()
    for (let i = 0; i < 150; i++) { const a = rnd(i) * 6.283, r = 190 + rnd(i + 200) * 150; im.setMatrixAt(i, m4.compose(V(Math.sin(a) * r, 0, Math.cos(a) * r), q.setFromAxisAngle(UP, rnd(i + 50)), V(9 + rnd(i + 9) * 14, 4 + rnd(i + 31) * 9, 9 + rnd(i + 77) * 14))); im.setColorAt(i, c.set(['#d9cfbb', '#cfc6b6', '#e3dccd', '#c4b79d'][i % 4])) }
    scene.add(im); trash.push(im)
  }

  /* ---- sky: gradient, sun glow and soft clouds; it also lights the glass ---- */
  const skyMat = keep(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { hor: { value: new THREE.Color() }, top: { value: new THREE.Color() }, sun: { value: V(0.5, 0.6, 0.4).normalize() }, glow: { value: new THREE.Color() }, cloud: { value: 0.5 }, star: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 hor, top, sun, glow; uniform float cloud, star;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fb(vec2 p){ float a = .5, s = 0.; for(int i = 0; i < 5; i++){ s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
      void main(){ vec3 v = normalize(d); float y = max(v.y, 0.); vec3 c = mix(hor, top, pow(smoothstep(0., .62, y), .72));
        float s = max(dot(v, normalize(sun)), 0.); c += glow * (pow(s, 7.) * .28 + pow(s, 260.) * 1.6);
        vec2 u = v.xz / (y + .16) * 1.25; float k = smoothstep(.5, .82, fb(u)) * smoothstep(.02, .22, y) * cloud; c = mix(c, mix(hor, vec3(1.), .62), k * .85);
        c += star * step(.9975, h(floor(v.xz / (y + .3) * 150.))) * smoothstep(.1, .4, y) * .8;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  const skyGeo = keep(new THREE.SphereGeometry(500, 32, 24)), skyDome = new THREE.Mesh(skyGeo, skyMat); scene.add(skyDome)
  const envScene = new THREE.Scene(), envSky = new THREE.Mesh(skyGeo, skyMat), envLand = new THREE.Mesh(keep(new THREE.CircleGeometry(480, 32).rotateX(-Math.PI / 2)), keep(new THREE.MeshBasicMaterial({ color: 0xb9a988 }))); envLand.position.y = -6; envScene.add(envSky, envLand)
  const pm = keep(new THREE.PMREMGenerator(renderer)); let env: THREE.WebGLRenderTarget | null = null

  /* ---- light ---- */
  const sun = new THREE.DirectionalLight(0xffefd4, 3), sky = new THREE.HemisphereLight(0xcfe2ff, 0xb9a47c, 1)
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 2048 : 4096); sun.target.position.set(6, 0, 0)
  Object.assign(sun.shadow.camera, { left: -98, right: 98, top: 82, bottom: -82, near: 20, far: 330 }); sun.shadow.normalBias = 0.12; sun.shadow.bias = -0.0004; sun.shadow.radius = small ? 2.2 : 3.2
  scene.add(sun, sun.target, sky)
  const lamps = ([[0, 5, 62, 300, 46], [0, 4, 27, 260, 40], [0, 4.4, -16, 240, 42], [-38, 5, 30, 200, 46], [38, 5, 30, 200, 46], [50, 5, -20, 180, 34]] as const).map(([x, y, z, , r]) => { const l = new THREE.PointLight(0xffc987, 0, r, 1.6); l.position.set(x, y, z); scene.add(l); return l })
  const setNight = (n: boolean) => {
    const u = skyMat.uniforms, hor = n ? '#26305f' : '#dbe6ef'
    u.hor.value.set(hor); u.top.value.set(n ? '#070a1e' : '#3f7fc9'); u.glow.value.set(n ? '#8fa4ff' : '#ffe2ae'); u.cloud.value = n ? 0.18 : 0.8; u.star.value = n ? 1 : 0
    sun.position.set(n ? -70 : 88, n ? 120 : 104, n ? 60 : 96); u.sun.value.copy(sun.position).normalize()
    sun.color.set(n ? 0x90a6ff : 0xffeed6); sun.intensity = n ? 0.55 : 3.1; sky.color.set(n ? 0x4a5fb0 : 0xf2f3f6); sky.groundColor.set(n ? 0x1d2145 : 0xcdbfa4); sky.intensity = n ? 0.55 : 1.15
    ;[300, 260, 240, 200, 200, 180].forEach((k, i) => { lamps[i].intensity = n ? k : 0 })
    M.lit.emissiveIntensity = n ? 1.15 : 0; M.lamp.emissiveIntensity = n ? 3 : 0; roofSign[0].emissiveIntensity = n ? 1.7 : 0.55; roofSign[1].emissiveIntensity = n ? 0.7 : 0.05; gateSign.emissiveIntensity = n ? 0.25 : 0
    ;(envLand.material as THREE.MeshBasicMaterial).color.set(n ? 0x141830 : 0xb3a482)
    env?.dispose(); env = pm.fromScene(envScene, 0, 1, 600); scene.environment = env.texture; scene.environmentIntensity = n ? 0.55 : 0.62
    scene.fog = new THREE.Fog(hor, 210, 520); renderer.toneMappingExposure = n ? 1.2 : 0.84; renderer.shadowMap.needsUpdate = true
  }
  setNight(opts.night)

  const ringMat = keep(new THREE.MeshBasicMaterial({ color: 0xf2c65a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })), ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.975, 1, 120).rotateX(-Math.PI / 2)), ringMat); ring.visible = false; scene.add(ring)

  /* ---- camera moves ---- */
  const HOME = { pos: V(-62, 74, 132), target: V(2, 0, 0) }
  let fly: { t: number; p0: THREE.Vector3; p1: THREE.Vector3; g0: THREE.Vector3; g1: THREE.Vector3 } | null = null
  const fit = (pos: THREE.Vector3, target: THREE.Vector3) => pos.clone().sub(target).multiplyScalar(camera.aspect < 1.1 ? Math.min(1.5, 1.02 / Math.max(camera.aspect, 0.68)) : 1).add(target)
  // On a phone the info card covers the lower part of the screen, so aim lower to lift the building into view.
  const aim = (g: THREE.Vector3, pos: THREE.Vector3, on: boolean) => (on && camera.aspect < 1.1 ? g.clone().add(V(0, -0.13 * pos.distanceTo(g), 0)) : g.clone())
  const moveTo = (pos: THREE.Vector3, target: THREE.Vector3, card: boolean, jump = opts.calm, exact = false) => {
    const p1 = exact ? pos : fit(pos, target), g1 = aim(target, p1, card)
    if (jump) { camera.position.copy(p1); controls.target.copy(g1); fly = null } else fly = { t: 0, p0: camera.position.clone(), p1, g0: controls.target.clone(), g1 }
  }
  let placed = false, hot = 3
  const resize = () => {
    hot = 3
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!
    if (!w || !h) return
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
    if (!placed) { placed = true; moveTo(HOME.pos, HOME.target, false, true) }
  }
  resize()
  const focus = (id: SpotId | null) => {
    hot = 3
    controls.autoRotate = false
    const s = SPOTS.find((x) => x.id === id)
    if (!s) { ring.visible = false; controls.autoRotate = !opts.calm; return moveTo(HOME.pos, HOME.target, false) }
    ring.visible = s.id !== 'gate'; ring.position.set(s.look[0], 0.3, s.look[2]); ring.scale.setScalar(s.ring)
    const look = V(...s.look), view = V(...s.view)
    if (camera.aspect > 0.8) return moveTo(view, look, true)
    // Upright phone: stand back until the building fits the narrow width, high enough to see over the ones in front.
    const d = view.clone().sub(look), r = Math.min(108, Math.max(56, s.ring * 5.1)), up = Math.max(s.rise ?? 0.56, 0.2), flat = Math.hypot(d.x, d.z)
    const pos = V(look.x + (d.x / flat) * r * Math.cos(up), look.y + r * Math.sin(up), look.z + (d.z / flat) * r * Math.cos(up))
    moveTo(pos, look.clone().add(V(0, -0.088 * r, 0)), false, opts.calm, true)
  }

  /* ---- picking ---- */
  const ray = new THREE.Raycaster()
  let down: [number, number] | null = null
  const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
  const onStart = () => { fly = null; controls.autoRotate = false; opts.onDrag() }
  const onUp = (e: PointerEvent) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera)
    const o = ray.intersectObjects(pickables, false)[0]?.object
    if (o) opts.onPick(o.userData.spot)
  }
  canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp); controls.addEventListener('start', onStart)

  /* ---- loop ---- */
  const timer = new THREE.Timer(), v = V(0, 0, 0)
  let raf = 0, last = -1, frames = 0, slow = 0, ratio = renderer.getPixelRatio()
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const life = (t: number) => { walk(t); drive(t); spray(t); waterN.offset.set(t * 0.02, t * 0.013); const p = flagGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = flagX[i] + 1.7; p.setZ(i, Math.sin(x * 2.4 - t * 5) * 0.12 * x) } p.needsUpdate = true; flagGeo.computeVertexNormals() }
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    if (document.hidden) return
    timer.update(now)
    const real = Math.max(timer.getDelta(), 0), dt = Math.min(real, 0.05), t = Math.max(timer.getElapsed(), 0)
    // A phone that cannot keep up gets fewer pixels, step by step, instead of a stuttering picture.
    if (real < 0.5) { slow += real; if (++frames === 24) { if (slow / 24 > 0.03 && ratio > 0.75) { ratio = Math.max(0.75, ratio * 0.8); renderer.setPixelRatio(ratio); hot = 3 } frames = slow = 0 } }
    if (fly) { hot = 3; fly.t = Math.min(1, fly.t + Math.min(real, 0.15) / 1.7); const k = ease(fly.t); camera.position.lerpVectors(fly.p0, fly.p1, k); camera.position.y += Math.sin(k * Math.PI) * 6; controls.target.lerpVectors(fly.g0, fly.g1, k); if (fly.t === 1) fly = null }
    if (controls.update(dt)) hot = 3
    // Nothing moves by itself under reduced motion, so draw only after a change.
    if (opts.calm && hot-- <= 0) return
    if (!opts.calm) life(t); else if (last < 0) life(4)
    last = t
    if (ring.visible) ringMat.opacity = opts.calm ? 0.9 : 0.55 + Math.sin(t * 3) * 0.3
    renderer.render(scene, camera)
    const w = canvas.clientWidth, h = canvas.clientHeight
    opts.onProject(SPOTS.map((s) => { v.set(...s.pin); const depth = v.distanceTo(camera.position); v.project(camera); return { id: s.id, x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, visible: v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02, depth } }))
  }
  raf = requestAnimationFrame(loop)

  return {
    focus, resize,
    setNight: (n) => { hot = 3; setNight(n) },
    zoom: (s) => { fly = null; hot = 3; const d = camera.position.clone().sub(controls.target); d.setLength(THREE.MathUtils.clamp(d.length() * (s > 0 ? 0.8 : 1.25), 18, 230)); camera.position.copy(controls.target).add(d) },
    dispose: () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp)
      env?.dispose(); trash.forEach((x) => x.dispose()); renderer.dispose()
    },
  }
}
