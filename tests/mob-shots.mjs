import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox'] })
const p = await b.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
await p.goto('http://127.0.0.1:5188', { waitUntil: 'networkidle' })
for (const id of ['details','editions','info']) {
  await p.locator('#'+id).scrollIntoViewIfNeeded(); await p.waitForTimeout(400)
  await p.locator('#'+id).screenshot({ path: `tests/artifacts/m-${id}.png` })
}
await b.close()
