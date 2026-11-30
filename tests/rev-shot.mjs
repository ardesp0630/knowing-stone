import { chromium } from 'playwright'
const base = process.argv[2] ?? 'http://127.0.0.1:5188'
const tag = process.argv[3] ?? 'rev2'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', e => errors.push(e.message))
await page.goto(base, { waitUntil: 'networkidle' })
for (let y = 0; y < await page.locator('body').evaluate(el => el.scrollHeight); y += 700) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(120) }
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(700)
await page.screenshot({ path: `tests/artifacts/${tag}-hero.png` })
for (const id of ['explore', 'print', 'scenes', 'info']) {
  const el = page.locator(`#${id}`)
  if (await el.count()) { await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(900); await el.screenshot({ path: `tests/artifacts/${tag}-${id}.png` }) }
}
await page.evaluate(() => window.scrollTo(0, 0))
await page.waitForTimeout(400)
await page.screenshot({ path: `tests/artifacts/${tag}-full.png`, fullPage: true })
console.log(JSON.stringify({ errors, url: base }))
await browser.close()