import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  await page.goto('http://127.0.0.1:5188/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await page.waitForTimeout(1500)
  await page.screenshot({ path: 'tests/artifacts/show-hero.png' })
  await page.locator('#explore').scrollIntoViewIfNeeded()
  await page.waitForTimeout(3500)
  await page.locator('.mx-stage').screenshot({ path: 'tests/artifacts/show-stage.png' })
  const card = await page.evaluate(() => {
    const ex = document.querySelector('#explore').getBoundingClientRect()
    return { h: Math.round(ex.height) }
  })
  await page.locator('#explore').screenshot({ path: 'tests/artifacts/show-explore.png' })
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  await m.goto('http://127.0.0.1:5188/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await m.waitForTimeout(1200)
  await m.screenshot({ path: 'tests/artifacts/show-mobile.png' })
  console.log('ok ' + JSON.stringify(card))
} finally { await browser.close() }
