import { chromium } from 'playwright'
const base = 'http://127.0.0.1:5199/jiangjieshi-studio/'
const progress = (message) => console.log(new Date().toISOString().slice(11, 19), message)
const settleImages = (page) => page.evaluate(() => Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000) }))))
const brokenImages = (page) => page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src))
progress('launching Edge')
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const errors = [], failed = [], external = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)) })
  page.on('requestfailed', r => failed.push('failed ' + r.url() + ' ' + (r.failure()?.errorText ?? '')))
  page.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); if (!r.url().includes('127.0.0.1:5199')) external.push(r.url()) })
  progress('goto')
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 20000 })
  await page.getByRole('heading', { level: 1 }).waitFor({ timeout: 15000 })
  progress('heading ok')
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.locator('.mx-canvas').waitFor({ timeout: 120000 })
  progress('canvas ok')
  const canvasState = await page.locator('.mx-canvas').evaluate(c => ({ label: c.getAttribute('aria-label'), w: c.width, h: c.height }))
  await settleImages(page)
  const broken = await brokenImages(page)
  progress('images settled, switching version')
  await page.getByRole('button', { name: '\u6302\u4ef6\u7248', exact: true }).click()
  await page.locator('.mx-canvas[aria-label^="\u6302\u4ef6\u7248"]').waitFor({ timeout: 60000 })
  progress('pendant canvas ok')
  await settleImages(page)
  const broken2 = await brokenImages(page)
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'tests/artifacts/subpath-pendant-3d.png' })
  console.log(JSON.stringify({ url: base, canvasState, errors, failed, broken, brokenAfterSwitch: broken2, external }, null, 1))
} finally { await browser.close() }