import { chromium } from 'playwright'
const url = 'https://ardesp0630.github.io/jiangjieshi/'
const progress = (m) => console.log(new Date().toISOString().slice(11, 19), m)
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  proxy: { server: 'http://127.0.0.1:7897' },
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const errors = [], failed = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`) })
  progress('goto ' + url)
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.getByRole('heading', { level: 1 }).waitFor({ timeout: 30000 })
  progress('title: ' + await page.title())
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.locator('.mx-canvas').waitFor({ timeout: 120000 })
  progress('3D canvas ok')
  const canvasState = await page.locator('.mx-canvas').evaluate(c => ({ label: c.getAttribute('aria-label'), w: c.width, h: c.height }))
  await page.evaluate(() => Promise.all([...document.images].map(i => i.complete ? null : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000) }))))
  const broken = await page.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src))
  progress('switching version')
  await page.getByRole('button', { name: '\u6302\u4ef6\u7248', exact: true }).click()
  await page.locator('.mx-canvas[aria-label^="\u6302\u4ef6\u7248"]').waitFor({ timeout: 60000 })
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'tests/artifacts/github-pages-3d.png' })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(600)
  await page.screenshot({ path: 'tests/artifacts/github-pages-hero.png' })
  console.log(JSON.stringify({ url, canvasState, errors, failed, broken }, null, 1))
} finally { await browser.close() }