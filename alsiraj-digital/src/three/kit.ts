import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

/** Family used for lettering painted on models; keep it the same as --font in base.css. */
export const FONT = "Own, Vazirmatn, 'Segoe UI', Tahoma, sans-serif"
export type Vec = [number, number, number]
export const v3 = (a: Vec) => new THREE.Vector3(...a)

/** Text and flat artwork painted on a canvas, then used as a texture. */
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const el = document.createElement('canvas')
  el.width = w; el.height = h
  draw(el.getContext('2d')!, w, h)
  const t = new THREE.CanvasTexture(el)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* ---------- smooth shapes from distance functions (surface nets) ---------- */
export type Sdf = (x: number, y: number, z: number) => number
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }
export const ball = (c: Vec, r: number, s: Vec = [1, 1, 1]): Sdf => (x, y, z) => (Math.hypot((x - c[0]) / s[0], (y - c[1]) / s[1], (z - c[2]) / s[2]) - r) * Math.min(...s)
/** Tapered limb from a to b. */
export const limb = (a: Vec, b: Vec, r1: number, r2: number): Sdf => {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2
  return (x, y, z) => {
    const p = [x - a[0], y - a[1], z - a[2]], t = Math.min(1, Math.max(0, (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / l))
    return Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - (r1 + (r2 - r1) * t)
  }
}
export function blob(f: Sdf, lo: Vec, hi: Vec, n = 44): THREE.BufferGeometry {
  const s = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / n
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / s) + 1)
  const at = (i: number, j: number, k: number) => i + N[0] * (j + N[1] * k)
  const val = new Float32Array(N[0] * N[1] * N[2])
  for (let k = 0; k < N[2]; k++) for (let j = 0; j < N[1]; j++) for (let i = 0; i < N[0]; i++) val[at(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s)
  const pos: number[] = [], nor: number[] = [], idx: number[] = [], cell = new Int32Array(val.length).fill(-1)
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => val[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))])
    let cnt = 0, x = 0, y = 0, z = 0
    for (const [a, b] of E) {
      if (c[a] < 0 === c[b] < 0) continue
      const t = c[a] / (c[a] - c[b]), m = (q: number, w: number) => (q >> w) & 1
      x += m(a, 0) + (m(b, 0) - m(a, 0)) * t; y += m(a, 1) + (m(b, 1) - m(a, 1)) * t; z += m(a, 2) + (m(b, 2) - m(a, 2)) * t; cnt++
    }
    if (!cnt) continue
    cell[at(i, j, k)] = pos.length / 3
    const P = [lo[0] + (i + x / cnt) * s, lo[1] + (j + y / cnt) * s, lo[2] + (k + z / cnt) * s], e = s * 0.6
    pos.push(...P)
    const g = new THREE.Vector3(f(P[0] + e, P[1], P[2]) - f(P[0] - e, P[1], P[2]), f(P[0], P[1] + e, P[2]) - f(P[0], P[1] - e, P[2]), f(P[0], P[1], P[2] + e) - f(P[0], P[1], P[2] - e)).normalize()
    nor.push(g.x, g.y, g.z)
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d) }
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) {
    const a = val[at(i, j, k)] < 0
    if (a !== val[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !a)
    if (a !== val[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !a)
    if (a !== val[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !a)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setIndex(idx)
  return g
}

/* ---------- small modelling kit ---------- */
export function kit() {
  const m = (color: number, o: THREE.MeshPhysicalMaterialParameters = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.75, ...o })
  const M = {
    white: m(0xf7f8ff), ivory: m(0xfff3dc), royal: m(0x2f5bd7), sky: m(0x86a9ff), navy: m(0x23265c), gold: m(0xeab440, { metalness: 0.45, roughness: 0.26 }), steel: m(0xc9d2ea, { metalness: 0.85, roughness: 0.22 }),
    coral: m(0xf0705e), teal: m(0x2bb3a3), pink: m(0xf59aa6), green: m(0x4fae62), wood: m(0xb67a45), stone: m(0xe9e0cf, { roughness: 0.7, clearcoat: 0.1 }), dark: m(0x15173a, { roughness: 0.2 }),
    glass: m(0x9fc1ff, { roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1 }), glow: m(0xffd98a, { emissive: 0xffa928, emissiveIntensity: 0.55, roughness: 0.3 }), red: m(0xd8382f),
  }
  const root = new THREE.Group()
  const put = (g: THREE.BufferGeometry, mat: THREE.Material, at: Vec = [0, 0, 0], rot: Vec = [0, 0, 0], p: THREE.Object3D = root) => {
    const o = new THREE.Mesh(g, mat)
    o.position.set(...at); o.rotation.set(...rot); o.castShadow = o.receiveShadow = true
    p.add(o)
    return o
  }
  const box = (mat: THREE.Material, s: Vec, at?: Vec, r = 0.08, rot?: Vec, p?: THREE.Object3D) => put(new RoundedBoxGeometry(...s, 5, Math.min(r, Math.min(...s) / 2.01)), mat, at, rot, p)
  const cyl = (mat: THREE.Material, r1: number, r2: number, h: number, at?: Vec, rot?: Vec, p?: THREE.Object3D) => {
    const b = Math.min(0.05, h / 3, Math.max(r1, r2) / 3), pts = [[0, -h / 2], [r2 - b, -h / 2], [r2, -h / 2 + b], [r1, h / 2 - b], [r1 - b, h / 2], [0, h / 2]].map(([x, y]) => new THREE.Vector2(Math.max(0, x), y))
    const g = new THREE.LatheGeometry(pts, 48)
    return put(g.toNonIndexed(), mat, at, rot, p).geometry.computeVertexNormals(), root.children.at(-1) as THREE.Mesh
  }
  const sph = (mat: THREE.Material, r: number, at?: Vec, s: Vec = [1, 1, 1], p?: THREE.Object3D) => { const o = put(new THREE.SphereGeometry(r, 40, 28), mat, at, undefined, p); o.scale.set(...s); return o }
  const tube = (mat: THREE.Material, pts: Vec[], r: number, closed = false, p?: THREE.Object3D) => put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3), closed), 64, r, 14, closed), mat, undefined, undefined, p)
  const ring = (mat: THREE.Material, R: number, r: number, at?: Vec, rot?: Vec, arc = Math.PI * 2, p?: THREE.Object3D) => put(new THREE.TorusGeometry(R, r, 18, 60, arc), mat, at, rot, p)
  const cap = (mat: THREE.Material, r: number, l: number, at?: Vec, rot?: Vec, p?: THREE.Object3D) => put(new THREE.CapsuleGeometry(r, l, 10, 24), mat, at, rot, p)
  const ext = (mat: THREE.Material, pts: [number, number][] | THREE.Shape, d: number, at?: Vec, rot?: Vec, bevel = 0.05, p?: THREE.Object3D) => {
    const sh = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
    return put(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 }).translate(0, 0, -d / 2), mat, at, rot, p)
  }
  const lathe = (mat: THREE.Material, pts: [number, number][], at?: Vec, rot?: Vec, p?: THREE.Object3D) => put(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 56), mat, at, rot, p)
  /** A flat printed face, such as a screen or a card front. */
  const print = (tex: THREE.Texture, w: number, h: number, at?: Vec, rot?: Vec, glow = 0, p?: THREE.Object3D) => put(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.35, clearcoat: 0.6, envMapIntensity: 0.5, ...(glow ? { emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: glow } : {}) }), at, rot, p)
  const group = (at: Vec = [0, 0, 0], rot: Vec = [0, 0, 0], p: THREE.Object3D = root) => { const g = new THREE.Group(); g.position.set(...at); g.rotation.set(...rot); p.add(g); return g }
  return { M, m, root, put, box, cyl, sph, tube, ring, cap, ext, lathe, print, group }
}
export type Kit = ReturnType<typeof kit>
