import { chromium } from 'playwright'
import { createHash } from 'node:crypto'
const url = process.env.URL || 'http://127.0.0.1:5190/'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
const sha = buffer => createHash('sha256').update(buffer).digest('hex').slice(0, 12)
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(`failed ${request.url()}`))
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 90)) } window.scrollTo(0, 0) })
  await page.waitForTimeout(1500)

  const heroBefore = await page.locator('.hero-product').getAttribute('src')
  const swatches = page.locator('.palette').first().locator('.swatch')
  console.log('swatch count', await swatches.count())
  await swatches.nth(4).click()
  await page.waitForTimeout(900)
  const heroAfter = await page.locator('.hero-product').getAttribute('src')
  console.log('hero', heroBefore, '->', heroAfter)

  // 3D should tint live: screenshot the canvas before and after a palette change.
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.waitForTimeout(2500)
  const canvas = page.locator('.mx-canvas')
  const before = await canvas.screenshot()
  await page.locator('.explore-foot .swatch').nth(1).click()
  await page.waitForTimeout(1200)
  const after = await canvas.screenshot()
  console.log('3d repaint', sha(before), '->', sha(after), sha(before) !== sha(after) ? 'CHANGED' : 'SAME')

  // Section shots for visual review.
  for (const [selector, name] of [['.hero', 'rev-hero'], ['#explore', 'rev-explore'], ['#details', 'rev-details'], ['#editions', 'rev-editions']]) {
    await page.locator(selector).scrollIntoViewIfNeeded()
    await page.waitForTimeout(700)
    await page.locator(selector).screenshot({ path: `tests/artifacts/${name}.png` })
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(600)
  await page.screenshot({ path: 'tests/artifacts/rev-full.png', fullPage: true })
  console.log('errors', errors)
} finally { await browser.close() }