import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { SPOTS, type SpotId } from '../../data/campus'

export interface Projection { id: SpotId; x: number; y: number; visible: boolean; depth: number }
export interface TourScene {
  focus(id: SpotId | null): void
  zoom(step: 1 | -1): void
  setNight(on: boolean): void
  resize(): void
  dispose(): void
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** Pointed arch outline: the one motif shared by every window, arcade and gate. */
function archPath(p: THREE.Path, cx: number, base: number, w: number, h: number) {
  const r = w / 2
  const spring = base + h - w * 0.72
  p.moveTo(cx - r, base)
  p.lineTo(cx - r, spring)
  p.quadraticCurveTo(cx - r, spring + w * 0.42, cx, base + h)
  p.quadraticCurveTo(cx + r, spring + w * 0.42, cx + r, spring)
  p.lineTo(cx + r, base)
  p.closePath()
  return p
}

export function createScene(canvas: HTMLCanvasElement, opts: { night: boolean; calm: boolean; onPick: (id: SpotId) => void; onProject: (p: Projection[]) => void; onDrag: () => void }): TourScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(renderer)
  const env = pm.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  const camera = new THREE.PerspectiveCamera(38, 1, 1, 420)
  const controls = new OrbitControls(camera, canvas)
  Object.assign(controls, { enablePan: false, enableDamping: true, dampingFactor: 0.07, maxPolarAngle: 1.42, minDistance: 16, maxDistance: 150, autoRotate: !opts.calm, autoRotateSpeed: 0.45 })

  /* ---- materials ---- */
  const std = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, envMapIntensity: 0.35, ...o })
  const M = {
    stone: std(0xdfd1b6), stone2: std(0xc6b596), white: std(0xf0eadf), navy: std(0x2b2d63, { roughness: 0.6 }),
    tile: std(0x2f5bd7, { roughness: 0.3, envMapIntensity: 0.9 }), gold: std(0xe2b64a, { metalness: 0.55, roughness: 0.3, envMapIntensity: 1.1, emissive: 0x7a5410, emissiveIntensity: 0.35 }),
    glass: std(0x35549f, { roughness: 0.12, metalness: 0.35, envMapIntensity: 1.2, emissive: 0xffc56b, emissiveIntensity: 0 }),
    pave: std(0xe2d9c8), pave2: std(0xc9bda6), sand: std(0xc8b894), grass: std(0x6f9a4c), road: std(0x4c4f5e), water: std(0x4a8fe0, { roughness: 0.06, metalness: 0.1, envMapIntensity: 1.4 }),
    trunk: std(0x8a6a45), leaf: std(0x4e8442, { side: THREE.DoubleSide }), hedge: std(0x5b8a45), awnA: std(0x2f5bd7), awnB: std(0xf7f3ea), city: std(0xcdbfa3), ring: new THREE.MeshBasicMaterial({ color: 0xf2c65a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
  }

  const pickables: THREE.Object3D[] = []
  const spot = (id: SpotId, x: number, z: number, ry = 0) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.rotation.y = ry
    g.userData.spot = id
    scene.add(g)
    pickables.push(g)
    return g
  }
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = cast
    m.receiveShadow = true
    parent.add(m)
    return m
  }
  const box = (p: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat, p, x, y + h / 2, z)
  const cyl = (p: THREE.Object3D, mat: THREE.Material, r1: number, r2: number, h: number, x = 0, y = 0, z = 0, seg = 32) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat, p, x, y + h / 2, z)

  const winGeo = new THREE.ExtrudeGeometry(archPath(new THREE.Shape(), 0, -1, 1.15, 2) as THREE.Shape, { depth: 0.16, bevelEnabled: false })
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0)
  /** Arched windows on every wall of a box building, as one draw call. */
  const windows = (p: THREE.Object3D, w: number, d: number, floors: number, fh: number, y0 = 0, skipGroundFront = false, step = 2.3) => {
    const at: THREE.Matrix4[] = []
    for (const [len, dist, ang] of [[w, d / 2, 0], [w, d / 2, Math.PI], [d, w / 2, Math.PI / 2], [d, w / 2, -Math.PI / 2]] as const) {
      const n = Math.floor((len - 1.2) / step)
      for (let f = 0; f < floors; f++) {
        if (skipGroundFront && f === 0 && ang === 0) continue
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) * step
          const pos = V(u, y0 + f * fh + fh * 0.52, dist - 0.05).applyAxisAngle(up, ang)
          at.push(m4.clone().compose(pos, q.clone().setFromAxisAngle(up, ang), V(1, 1, 1)))
        }
      }
    }
    const im = new THREE.InstancedMesh(winGeo, M.glass, at.length)
    at.forEach((x, i) => im.setMatrixAt(i, x))
    p.add(im)
  }
  const arcade = (p: THREE.Object3D, w: number, h: number, bays: number, x: number, z: number, mat = M.white, ry = 0) => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h)])
    const bw = w / bays
    for (let i = 0; i < bays; i++) s.holes.push(archPath(new THREE.Path(), -w / 2 + bw * (i + 0.5), 0.02, bw * 0.7, h * 0.82))
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }), mat, p, x, 0, z)
    m.rotation.y = ry
  }
  const parapet = (p: THREE.Object3D, w: number, d: number, y: number, x = 0, z = 0) => { box(p, M.navy, w + 0.5, 0.35, d + 0.5, x, y, z); box(p, M.white, w - 0.4, 0.25, d - 0.4, x, y + 0.25, z) }
  const dome = (p: THREE.Object3D, r: number, y: number, x = 0, z = 0, mat: THREE.Material = M.tile) => {
    const pts = [[1, 0], [1.03, 0.16], [0.99, 0.4], [0.84, 0.72], [0.55, 1.02], [0.24, 1.22], [0.05, 1.36], [0, 1.4]].map(([a, b]) => new THREE.Vector2(a * r, b * r))
    mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(28), 48), mat, p, x, y, z)
    cyl(p, M.gold, 0.05, 0.12, r * 0.35, x, y + r * 1.36, z, 10)
    mesh(new THREE.SphereGeometry(r * 0.07, 12, 10), M.gold, p, x, y + r * 1.72, z)
  }

  /* ---- ground ---- */
  const ground = new THREE.Group()
  scene.add(ground)
  const flat = (mat: THREE.Material, w: number, d: number, x: number, z: number, y: number) => { const m = mesh(new THREE.BoxGeometry(w, 0.1, d), mat, ground, x, y, z, false); return m }
  mesh(new THREE.CylinderGeometry(248, 248, 0.2, 64), M.sand, ground, 0, -0.2, 0, false)
  flat(M.pave2, 104, 98, 0, -4, -0.05)
  const lawn = (x: number, z: number, w: number, d: number) => { flat(M.grass, w, d, x, z, 0.02); for (const s of [-1, 1]) { box(ground, M.hedge, w, 0.7, 0.5, x, 0, z + (s * d) / 2); box(ground, M.hedge, 0.5, 0.7, d, x + (s * w) / 2, 0, z) } }
  lawn(-13.5, 24, 13, 15); lawn(13.5, 24, 13, 15); lawn(-15, 0, 8, 14); lawn(15, 0, 8, 14); lawn(-40, 30, 16, 10); lawn(40, 30, 16, 10); lawn(38, -36, 20, 14); lawn(0, -44, 28, 8)
  flat(M.pave, 9, 46, 0, 18, 0.03); flat(M.pave, 78, 6, 0, 10, 0.035); flat(M.pave, 60, 5, 0, -14, 0.035)
  mesh(new THREE.CylinderGeometry(12.5, 12.5, 0.14, 64), M.pave, ground, 0, 0.05, 4, false)
  mesh(new THREE.RingGeometry(9.6, 10.2, 64).rotateX(-Math.PI / 2), M.tile, ground, 0, 0.14, 4, false)
  mesh(new THREE.RingGeometry(11.6, 11.8, 64).rotateX(-Math.PI / 2), M.gold, ground, 0, 0.14, 4, false)
  flat(M.road, 240, 11, 0, 56, -0.02)
  for (let i = -14; i <= 14; i++) flat(M.white, 3.4, 0.35, i * 8, 56, 0.04)
  // Perimeter wall with a gap for the gate.
  for (const [w, d, x, z] of [[44, 0.8, -30, 45], [44, 0.8, 30, 45], [104, 0.8, 0, -53], [0.8, 98, -52, -4], [0.8, 98, 52, -4]]) { box(ground, M.stone, w, 2, d, x, 0, z); box(ground, M.navy, w + 0.2, 0.25, d + 0.2, x, 2, z) }

  /* ---- gate ---- */
  {
    const g = spot('gate', 0, 45)
    for (const s of [-1, 1]) { box(g, M.stone, 3.2, 7, 3.4, s * 6.6, 0, 0); box(g, M.navy, 3.6, 0.5, 3.8, s * 6.6, 7, 0); box(g, M.stone2, 4.6, 3.2, 3.6, s * 11, 0, 0); box(g, M.glass, 2.6, 1.2, 0.2, s * 11, 1.2, 1.8) }
    const s = new THREE.Shape([[-5, 0], [5, 0], [5, 8.4], [0, 10.4], [-5, 8.4]].map(([x, y]) => new THREE.Vector2(x, y)))
    s.holes.push(archPath(new THREE.Path(), 0, 0.02, 7.6, 7.6))
    mesh(new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }), M.white, g, 0, 0, -0.8)
    for (const x of [-2, 2]) { box(g, M.navy, 0.35, 1.2, 0.35, x, 0, 2); box(g, M.gold, 2.6, 0.14, 0.14, x + (x > 0 ? 1.2 : -1.2) * 0.4, 1, 2) }
  }

  /* ---- plaza monument: the seal's pages, in gold ---- */
  {
    const g = spot('plaza', 0, 4)
    cyl(g, M.white, 5.4, 5.6, 0.7, 0, 0.1, 0, 56); cyl(g, M.water, 5, 5, 0.12, 0, 0.74, 0, 56); cyl(g, M.navy, 2.5, 2.8, 1.5, 0, 0.1, 0, 40)
    const k = 1 / 27
    for (const [x, top, drop, i] of [[5, 4, 34, 0], [33, 40, 22, 1], [59, 68, 18, 2], [83, 92, 14, 3]])
      for (const s of [-1, 1]) {
        const y = (v: number) => (178 - v) * k
        const pts = [[x, top], [x + 22, top + drop], [x + 22, 168 - i * 5], [x, 172 - i * 5]].map(([a, b]) => new THREE.Vector2(s * a * k, y(b)))
        const m = mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.5, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }), M.gold, g, 0, 1.6, -0.25)
        m.rotation.y = s * -0.12
      }
    const book = new THREE.Shape()
    book.moveTo(0, 0); book.quadraticCurveTo(2, 0.9, 4, 0.5); book.lineTo(4, 0.1); book.quadraticCurveTo(2, 0.35, 0, -0.5); book.quadraticCurveTo(-2, 0.35, -4, 0.1); book.lineTo(-4, 0.5); book.quadraticCurveTo(-2, 0.9, 0, 0)
    mesh(new THREE.ExtrudeGeometry(book, { depth: 1.1, bevelEnabled: false }), M.white, g, 0, 1.75, -0.55)
  }

  /* ---- halls ---- */
  {
    const g = spot('halls', 0, -27)
    box(g, M.stone, 30, 10.2, 10); windows(g, 30, 10, 3, 3.4, 0, true); parapet(g, 30, 10, 10.2)
    for (const s of [-1, 1]) { const wing = new THREE.Group(); wing.position.set(s * 11.5, 0, 7.5); g.add(wing); box(wing, M.stone, 7, 6.8, 6); windows(wing, 7, 6, 2, 3.4); parapet(wing, 7, 6, 6.8) }
    arcade(g, 16, 4.6, 5, 0, 7.6); box(g, M.white, 16, 0.4, 3.4, 0, 4.6, 6.6)
    box(g, M.white, 7, 12.6, 1.4, 0, 0, 4.9); box(g, M.navy, 7.4, 0.5, 1.8, 0, 12.6, 4.9)
    const w = mesh(new THREE.ExtrudeGeometry(archPath(new THREE.Shape(), 0, 0, 4.6, 6.2) as THREE.Shape, { depth: 0.2, bevelEnabled: false }), M.glass, g, 0, 5.4, 5.5); w.castShadow = false
  }

  /* ---- labs ---- */
  {
    const g = spot('labs', 33, -14)
    box(g, M.white, 13, 7.2, 20); parapet(g, 13, 20, 7.2)
    for (const f of [0, 1]) for (const s of [-1, 1]) { box(g, M.glass, 0.2, 2.1, 17.6, s * 6.55, 0.9 + f * 3.5, 0); for (let i = -4; i <= 4; i++) box(g, M.navy, 0.34, 2.3, 0.22, s * 6.6, 0.8 + f * 3.5, i * 2.1) }
    box(g, M.stone2, 5, 5, 2.4, 0, 0, 10.6); box(g, M.glass, 3.2, 3.4, 0.2, 0, 0.2, 11.9)
    for (let i = 0; i < 4; i++) { box(g, M.city, 2.2, 1.3, 1.8, i % 2 ? 2.6 : -2.6, 7.6, -6 + i * 4); cyl(g, M.navy, 0.6, 0.6, 0.2, i % 2 ? 2.6 : -2.6, 8.9, -6 + i * 4, 18) }
    cyl(g, M.navy, 0.07, 0.07, 4.4, 4.8, 7.5, -8, 8)
    const dish = mesh(new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, 1), M.white, g, 3.6, 9, 7.6); dish.rotation.set(2.2, 0, 0.5)
  }

  /* ---- library ---- */
  {
    const g = spot('library', -33, -12, 0.35)
    box(g, M.stone, 17, 5.6, 14); windows(g, 17, 14, 1, 5.6, 0, true, 2.5); parapet(g, 17, 14, 5.6)
    arcade(g, 17, 5, 6, 0, 8.8); box(g, M.white, 17, 0.4, 2.6, 0, 5, 8.2)
    cyl(g, M.white, 5.4, 5.4, 2.6, 0, 6, 0, 48)
    const at: THREE.Matrix4[] = []
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; at.push(m4.clone().compose(V(Math.sin(a) * 5.32, 7.3, Math.cos(a) * 5.32), q.clone().setFromAxisAngle(up, a), V(0.85, 0.85, 1))) }
    const im = new THREE.InstancedMesh(winGeo, M.glass, 16); at.forEach((x, i) => im.setMatrixAt(i, x)); g.add(im)
    cyl(g, M.gold, 5.65, 5.65, 0.25, 0, 8.6, 0, 48); dome(g, 5.3, 8.8)
  }

  /* ---- market with its pickup window ---- */
  const awning = (p: THREE.Object3D, w: number, y: number, z: number, x = 0) => {
    const n = Math.round(w / 0.9)
    for (let i = 0; i < n; i++) { const a = box(p, i % 2 ? M.awnA : M.awnB, w / n, 0.12, 2.4, x - w / 2 + (i + 0.5) * (w / n), y, z); a.rotation.x = 0.32 }
  }
  {
    const g = spot('market', 31, 17, -0.45)
    box(g, M.stone, 15, 4.6, 9); parapet(g, 15, 9, 4.6)
    box(g, M.glass, 7.4, 2.7, 0.2, -2.6, 0.3, 4.5); awning(g, 8.4, 3.5, 5.5, -2.6)
    box(g, M.navy, 3.8, 3.3, 0.5, 5, 0.2, 4.5); box(g, M.glass, 2.7, 1.5, 0.3, 5, 1.5, 4.75); box(g, M.gold, 3.6, 0.2, 1, 5, 1.25, 5.1); awning(g, 3.8, 3.7, 5.4, 5)
    for (const x of [4.3, 5.1, 5.8]) { box(g, M.white, 0.5, 0.65, 0.35, x, 1.45, 5.15) }
    box(g, M.tile, 6, 1.1, 0.3, -2.6, 5, 4.2)
  }

  /* ---- cafeteria with terrace ---- */
  {
    const g = spot('cafeteria', -31, 17, 0.45)
    box(g, M.white, 15, 4.4, 8); parapet(g, 15, 8, 4.4); arcade(g, 15, 4.2, 5, 0, 4.1, M.stone); box(g, M.glass, 13.4, 3, 0.2, 0, 0.3, 4.05)
    box(g, M.pave, 15, 0.25, 6.5, 0, 0, 8.2)
    for (let i = 0; i < 4; i++) for (const r of [0, 1]) { if (r && i === 3) continue; const x = -5.4 + i * 3.6 + r * 1.8, z = 7 + r * 2.8; cyl(g, M.navy, 0.05, 0.05, 2.5, x, 0.2, z, 8); cyl(g, M.white, 0.8, 0.8, 0.1, x, 1, z, 20); mesh(new THREE.ConeGeometry(1.6, 0.7, 8), i % 2 ? M.tile : M.gold, g, x, 2.8, z) }
    cyl(g, M.stone2, 0.5, 0.5, 1.6, 5, 4.6, -1.5, 16)
  }

  /* ---- administration ---- */
  {
    const g = spot('admin', -28, -37, 0.12)
    box(g, M.stone2, 16, 3.6, 12); parapet(g, 16, 12, 3.6); arcade(g, 10, 3.5, 3, 0, 6.6)
    box(g, M.stone, 11, 13.6, 8.4); windows(g, 11, 8.4, 3, 3.3, 3.8); parapet(g, 11, 8.4, 13.6)
    cyl(g, M.navy, 0.08, 0.08, 4, 0, 14, 0, 8)
  }

  /* ---- palms, instanced ---- */
  {
    const spots: [number, number, number][] = []
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) spots.push([s * 5.7, 17 + i * 4.4, 1])
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.31; spots.push([Math.sin(a) * 13.8, 4 + Math.cos(a) * 13.8, 0.9]) }
    for (const [x, z] of [[-46, 36], [-40, 29], [-34, 35], [46, 36], [40, 29], [34, 35], [44, -38], [36, -33], [31, -41], [46, -31], [-10, -45], [-3, -43], [4, -46], [11, -44], [-46, -26], [-47, -5], [47, 3], [22, -34], [-17, 26], [17, 26], [-46, 6], [46, 11]]) spots.push([x, z, 0.85 + ((x * 7 + z * 3) % 5) * 0.06])
    const trunk = new THREE.CylinderGeometry(0.17, 0.3, 5.4, 8).translate(0, 2.7, 0)
    const leaves: THREE.BufferGeometry[] = []
    for (let i = 0; i < 11; i++) {
      const g = new THREE.PlaneGeometry(0.75, 3, 1, 6).translate(0, 1.5, 0)
      const p = g.attributes.position
      for (let k = 0; k < p.count; k++) { const t = p.getY(k) / 3; p.setXYZ(k, p.getX(k) * Math.sin(Math.PI * Math.min(0.97, t * 0.86 + 0.12)), 0.75 * Math.sin(t * 2.6) - t * t * 1.5, t * 2.8) }
      g.rotateX(i % 2 ? -0.32 : 0.05).rotateY((i / 11) * Math.PI * 2).translate(0, 5.35, 0)
      leaves.push(g)
    }
    const crown = mergeGeometries(leaves)
    crown.computeVertexNormals()
    const a = new THREE.InstancedMesh(trunk, M.trunk, spots.length), b = new THREE.InstancedMesh(crown, M.leaf, spots.length)
    spots.forEach(([x, z, s], i) => { m4.compose(V(x, 0, z), q.setFromAxisAngle(up, i * 1.7), V(s, s, s)); a.setMatrixAt(i, m4); b.setMatrixAt(i, m4) })
    a.castShadow = b.castShadow = true
    scene.add(a, b)
  }

  /* ---- the city beyond the wall ---- */
  {
    const rnd = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v) }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M.city, 90)
    for (let i = 0; i < 90; i++) { const a = rnd(i) * Math.PI * 2, r = 88 + rnd(i + 200) * 75; let x = Math.sin(a) * r; const z = Math.cos(a) * r; if (Math.abs(z - 56) < 12) x += 0; im.setMatrixAt(i, m4.compose(V(x, 0, Math.abs(z - 56) < 14 ? z + 26 : z), q.setFromAxisAngle(up, rnd(i + 50) * 0.5), V(6 + rnd(i + 9) * 9, 3 + rnd(i + 31) * 7, 6 + rnd(i + 77) * 9))) }
    scene.add(im)
    for (const [x, z] of [[-84, -86], [92, -72], [-104, 22]]) { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); box(g, M.white, 14, 6, 14); dome(g, 5, 6); cyl(g, M.white, 0.9, 1.2, 20, 10, 0, 6, 16); cyl(g, M.stone2, 1.6, 1.2, 1, 10, 15, 6, 16); dome(g, 1, 20, 10, 6) }
  }

  /* ---- people walking between buildings ---- */
  const routes = [[V(0, 0, 42), V(0, 0, 18), V(-7, 0, 6), V(-20, 0, -3)], [V(0, 0, 40), V(2, 0, 17), V(9, 0, 8), V(23, 0, 13)], [V(-22, 0, 13), V(-9, 0, 9), V(-6, 0, -6), V(0, 0, -16)], [V(24, 0, -14), V(10, 0, -13), V(2, 0, -14), V(-20, 0, -14)], [V(23, 0, 13), V(9, 0, 10), V(7, 0, -6), V(3, 0, -16)]].map((p) => new THREE.CatmullRomCurve3(p))
  const folk = new THREE.InstancedMesh(mergeGeometries([new THREE.CapsuleGeometry(0.28, 0.85, 4, 8).translate(0, 0.75, 0), new THREE.SphereGeometry(0.24, 10, 8).translate(0, 1.72, 0)]), std(0xffffff), 26)
  const cols = [0x2b2d63, 0x2f5bd7, 0x7a4b52, 0x44576b, 0xf0e6d6, 0x3f7058]
  for (let i = 0; i < folk.count; i++) folk.setColorAt(i, new THREE.Color(cols[i % cols.length]))
  scene.add(folk)
  const walk = (t: number) => { for (let i = 0; i < folk.count; i++) { const c = routes[i % routes.length]; const k = (t * (0.012 + (i % 4) * 0.002) + i * 0.137) % 2; const u = k > 1 ? 2 - k : k; const p = c.getPointAt(u); p.x += ((i % 5) - 2) * 0.55; folk.setMatrixAt(i, m4.compose(p, q.identity(), V(1, 1, 1))) } folk.instanceMatrix.needsUpdate = true }

  /* ---- sky dome: its horizon is the fog colour, so the ground melts into it ---- */
  const skyGeo = new THREE.SphereGeometry(250, 32, 24)
  skyGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3))
  const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })
  const dome0 = new THREE.Mesh(skyGeo, skyMat)
  scene.add(dome0)
  const paintSky = (horizon: number, top: number) => {
    const a = new THREE.Color(horizon), b = new THREE.Color(top), c = new THREE.Color()
    const p = skyGeo.attributes.position, col = skyGeo.attributes.color
    for (let i = 0; i < p.count; i++) { c.lerpColors(a, b, THREE.MathUtils.smoothstep(p.getY(i) / 250, 0.02, 0.5)); col.setXYZ(i, c.r, c.g, c.b) }
    col.needsUpdate = true
    scene.fog = new THREE.Fog(horizon, 105, 245)
  }

  /* ---- light ---- */
  const sun = new THREE.DirectionalLight(0xfff0d2, 3)
  sun.position.set(48, 62, 40)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -72, right: 72, top: 72, bottom: -72, near: 10, far: 190 })
  sun.shadow.normalBias = 0.06
  const sky = new THREE.HemisphereLight(0xcfe2ff, 0xcdb68b, 1.15)
  const lamp = new THREE.PointLight(0xffc765, 0, 46, 1.4)
  lamp.position.set(0, 7, 7)
  const gateLamp = new THREE.PointLight(0xffd08a, 0, 30, 1.5)
  gateLamp.position.set(0, 6, 48)
  scene.add(sun, sky, lamp, gateLamp)
  const setNight = (n: boolean) => {
    sun.color.set(n ? 0x8fa8ff : 0xfff0d2); sun.intensity = n ? 0.6 : 3.1
    sky.color.set(n ? 0x4b5fb8 : 0xcfe2ff); sky.groundColor.set(n ? 0x23264d : 0xcdb68b); sky.intensity = n ? 0.7 : 0.75
    lamp.intensity = n ? 260 : 0; gateLamp.intensity = n ? 120 : 0
    M.glass.emissiveIntensity = n ? 1.15 : 0; M.gold.emissiveIntensity = n ? 1.5 : 0.35
    scene.environmentIntensity = n ? 0.35 : 0.7
    paintSky(n ? 0x2a3474 : 0xc4d9f5, n ? 0x0a0c22 : 0x3f7bdc)
    renderer.toneMappingExposure = n ? 1.15 : 0.86
    renderer.shadowMap.needsUpdate = true
  }
  setNight(opts.night)

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72).rotateX(-Math.PI / 2), M.ring)
  ring.visible = false
  scene.add(ring)

  /* ---- camera moves ---- */
  const HOME = { pos: V(52, 44, 82), target: V(0, 2, 0) }
  let fly: { t: number; p0: THREE.Vector3; p1: THREE.Vector3; g0: THREE.Vector3; g1: THREE.Vector3 } | null = null
  const fit = (pos: THREE.Vector3, target: THREE.Vector3) => pos.clone().sub(target).multiplyScalar(camera.aspect < 1.1 ? Math.min(1.55, 1.25 / Math.max(camera.aspect, 0.8)) : 1).add(target)
  const moveTo = (pos: THREE.Vector3, target: THREE.Vector3, jump = opts.calm) => {
    const p1 = fit(pos, target)
    if (jump) { camera.position.copy(p1); controls.target.copy(target); fly = null } else fly = { t: 0, p0: camera.position.clone(), p1, g0: controls.target.clone(), g1: target.clone() }
  }
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  moveTo(HOME.pos, HOME.target, true)

  const focus = (id: SpotId | null) => {
    controls.autoRotate = false
    const s = SPOTS.find((x) => x.id === id)
    const g = pickables.find((x) => x.userData.spot === id)
    if (!s || !g) { ring.visible = false; controls.autoRotate = !opts.calm; return moveTo(HOME.pos, HOME.target) }
    const r = new THREE.Box3().setFromObject(g).getBoundingSphere(new THREE.Sphere()).radius
    ring.visible = true; ring.position.set(g.position.x, 0.22, g.position.z); ring.scale.setScalar(Math.max(6.5, r * 0.98))
    moveTo(V(...s.view), V(g.position.x, 3.2, g.position.z))
  }

  /* ---- picking ---- */
  const ray = new THREE.Raycaster()
  let down: [number, number] | null = null
  const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY] }
  const onStart = () => { fly = null; controls.autoRotate = false; opts.onDrag() }
  const onUp = (e: PointerEvent) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera)
    let o: THREE.Object3D | null = ray.intersectObjects(pickables, true)[0]?.object ?? null
    while (o && !o.userData.spot) o = o.parent
    if (o) opts.onPick(o.userData.spot)
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerup', onUp)
  controls.addEventListener('start', onStart)

  /* ---- loop ---- */
  const timer = new THREE.Timer()
  const v = V(0, 0, 0)
  let raf = 0
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    if (document.hidden) return
    timer.update(now)
    const dt = Math.min(Math.max(timer.getDelta(), 0), 0.05), t = Math.max(timer.getElapsed(), 0)
    if (fly) {
      fly.t = Math.min(1, fly.t + dt / 1.5)
      const k = ease(fly.t)
      camera.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.g0, fly.g1, k)
      if (fly.t === 1) fly = null
    }
    controls.update()
    walk(opts.calm ? 0 : t)
    if (ring.visible) M.ring.opacity = opts.calm ? 0.9 : 0.6 + Math.sin(t * 3) * 0.3
    renderer.render(scene, camera)
    const w = canvas.clientWidth, h = canvas.clientHeight
    opts.onProject(SPOTS.map((s) => { v.set(...s.at); if (s.id === 'gate') v.set(0, 12.4, 45); const depth = v.distanceTo(camera.position); v.project(camera); return { id: s.id, x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, visible: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05, depth } }))
  }
  renderer.shadowMap.needsUpdate = true
  raf = requestAnimationFrame(frame)

  return {
    focus, setNight, resize,
    zoom: (s) => { fly = null; const d = camera.position.clone().sub(controls.target); d.setLength(THREE.MathUtils.clamp(d.length() * (s > 0 ? 0.8 : 1.25), 16, 150)); camera.position.copy(controls.target).add(d) },
    dispose: () => {
      cancelAnimationFrame(raf)
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp)
      controls.dispose(); env.dispose(); pm.dispose()
      scene.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
      Object.values(M).forEach((m) => m.dispose()); skyMat.dispose()
      renderer.dispose()
    },
  }
}
