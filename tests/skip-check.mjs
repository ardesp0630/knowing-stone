import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const p = await b.newPage({ viewport: { width: 375, height: 812 } })
await p.goto('http://127.0.0.1:5188', { waitUntil: 'networkidle' })
console.log(await p.evaluate(() => {
  const s = document.querySelector('.skip-link')
  const cs = getComputedStyle(s)
  return { top: cs.top, pos: cs.position, active: document.activeElement?.className, rect: s.getBoundingClientRect().toJSON(), html: s.outerHTML }
}))
await b.close()
