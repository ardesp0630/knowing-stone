import { chromium } from 'playwright'
const url = 'https://ardesp0630.github.io/knowing-stone/'
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  proxy: { server: 'http://127.0.0.1:7897' },
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'tests/artifacts/live-hero.png' })
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.locator('.mx-canvas').waitFor({ timeout: 120000 })
  await page.waitForTimeout(2500)
  await page.locator('.mx-canvas').screenshot({ path: 'tests/artifacts/live-3d.png' })
  // rotate the model by dragging, then confirm the canvas pixels actually change
  const box = await page.locator('.mx-canvas').boundingBox()
  const before = await page.locator('.mx-canvas').screenshot()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 220, box.y + box.height / 2 + 60, { steps: 24 })
  await page.mouse.up()
  await page.waitForTimeout(800)
  const after = await page.locator('.mx-canvas').screenshot()
  const crypto = await import('node:crypto')
  const h = b => crypto.createHash('sha256').update(b).digest('hex').slice(0, 16)
  const rotated = h(before) !== h(after)
  await page.screenshot({ path: 'tests/artifacts/live-3d-rotated.png' })

  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
  await mobile.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await mobile.getByRole('heading', { level: 1 }).waitFor()
  await mobile.waitForTimeout(1000)
  await mobile.screenshot({ path: 'tests/artifacts/live-mobile-hero.png' })
  await mobile.locator('#explore').scrollIntoViewIfNeeded()
  await mobile.locator('.mx-canvas').waitFor({ timeout: 120000 })
  await mobile.waitForTimeout(2000)
  await mobile.screenshot({ path: 'tests/artifacts/live-mobile-3d.png' })
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth)
  console.log(JSON.stringify({ rotated, mobileScrollWidth: overflow, viewport: 375 }))
} finally { await browser.close() }
