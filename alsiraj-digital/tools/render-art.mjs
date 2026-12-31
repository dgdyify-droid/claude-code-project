// Renders src/three/models.ts to src/assets/art/*.webp. Needs Playwright with Chromium on the machine.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright')
const root = fileURLToPath(new URL('..', import.meta.url))
const server = await createServer({ root, server: { port: 5199 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const only = process.argv.slice(2)
const open = async () => { const p = await browser.newPage(); p.on('pageerror', (e) => console.error('ERROR', e.message)); await p.goto('http://localhost:5199/tools/art.html'); await p.waitForFunction('window.render'); return p }
const first = await open()
const ids = (await first.evaluate('MODEL_IDS')).filter((i) => !only.length || only.includes(i))
const pages = [first, await open(), await open(), await open()]
let bytes = 0
await Promise.all(pages.map(async (p) => {
  for (let id; (id = ids.shift()); ) {
    const url = await p.evaluate((i) => window.render(i), id)
    const buf = Buffer.from(url.split(',')[1], 'base64')
    writeFileSync(`${root}/src/assets/art/${id}.webp`, buf)
    bytes += buf.length
  }
}))
console.log('art:', Math.round(bytes / 1024), 'KB')
await browser.close(); await server.close()
