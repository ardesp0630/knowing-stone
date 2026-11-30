import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader'] })
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
await p.goto('http://127.0.0.1:5188', { waitUntil: 'networkidle' })
await p.locator('#explore').scrollIntoViewIfNeeded()
await p.waitForSelector('.mx-canvas', { timeout: 45000 })
console.log(JSON.stringify(await p.evaluate(() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { w: Math.round(r.width), h: Math.round(r.height), maxW: c.maxWidth, margin: c.margin, touch: c.touchAction } }; return { stage: q('.mx-stage'), explorer: q('.mx-explorer'), canvas: q('.mx-canvas'), sec: q('#explore') } })))
await b.close()
