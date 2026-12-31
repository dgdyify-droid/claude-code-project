import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

/** Lighting shared by the pre-rendered stickers and the live department models, so both look the same. */
export function studio(canvas: HTMLCanvasElement, shadow: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !shadow })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.05)
  scene.environment = env.texture
  scene.environmentIntensity = 0.75
  const key = new THREE.DirectionalLight(0xfff4e2, 2.3), rim = new THREE.DirectionalLight(0x9db8ff, 1.6), fill = new THREE.HemisphereLight(0xe8efff, 0xb8a98a, 0.55)
  key.position.set(-2.4, 4, 3.6); rim.position.set(3, 2, -3)
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = 0.02; key.shadow.bias = -0.0006
  Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 1.8, bottom: -1.8, near: 1, far: 11 })
  scene.add(key, rim, fill)
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40)
  camera.position.set(0.9, 1.05, 4.75); camera.lookAt(0, 0, 0)
  return { renderer, scene, camera, dispose: () => { env.dispose(); pm.dispose(); renderer.dispose() } }
}
