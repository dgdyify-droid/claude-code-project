import '../src/styles/fonts.css'
import seal from '../src/assets/seal.png'
import { createScene } from '../src/features/tour/scene'

// Development page: opens the campus alone. ?night and ?spot=main choose the view.
const q = new URLSearchParams(location.search), img = new Image()
img.src = seal
await img.decode(); await document.fonts.load("800 40px Own, Vazirmatn", 'جامعة')
const t0 = performance.now()
const s = createScene(document.getElementById('c') as HTMLCanvasElement, { night: q.has('night'), calm: true, seal: img, onPick: () => {}, onProject: () => { (window as never as { ready: number }).ready = performance.now() - t0 }, onDrag: () => {} })
console.warn('js', Math.round(performance.now() - t0), 'ms')
if (q.get('spot')) s.focus(q.get('spot') as never)
