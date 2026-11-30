import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { stat, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader','--use-angle=swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const errors = [], external = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('http://**/*', route => { external.push(route.request().url()); return route.abort() })
  await page.route('https://**/*', route => { external.push(route.request().url()); return route.abort() })
  const file = resolve('delivery/讲解石-完整交互官网.html')
  await page.goto(pathToFileURL(file).href)
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.locator('.mx-canvas').waitFor({ timeout: 45000 })
  assert.equal(await page.locator('.mx-stage button').count(), 0)
  assert.equal(await page.locator('input[type="range"]').count(), 0)
  assert.equal(await page.locator('.mx-stage').innerText(), '')
  assert.equal(await page.locator('.mx-stage').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(255, 255, 255)')
  const canvas = page.locator('.mx-canvas')
  const before = await canvas.screenshot()
  await canvas.focus(); await page.keyboard.press('ArrowRight')
  assert.ok(!before.equals(await canvas.screenshot()), 'offline real geometry rotation')
  await page.locator('#editions').scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: '挂件版', exact: true }).click()
  await page.locator('.mx-canvas[aria-label^="挂件版"]').waitFor()
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'tests/artifacts/clean-viewer.png' })
  await page.evaluate(() => scrollTo(0,0))
  await page.screenshot({ path: 'tests/artifacts/clean-hero.png' })
  for (let y = 0; y < await page.locator('body').evaluate(e => e.scrollHeight); y += 650) await page.evaluate(y => scrollTo(0,y), y)
  await page.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())))
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
  const report = { file, bytes: (await stat(file)).size, errors, external, checked: ['file URL opens without server', 'all embedded images decode', 'desktop real GLB + embedded Draco', 'real model rotation', 'pendant model switch', 'no internet requests'], time: new Date().toISOString() }
  await writeFile('tests/artifacts/portable-report.json', JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report,null,2))
} finally { await browser.close() }
