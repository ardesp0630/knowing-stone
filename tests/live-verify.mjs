import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.goto('https://ardesp0630.github.io/knowing-stone/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await page.waitForTimeout(2500)
  await page.screenshot({ path: 'tests/artifacts/live-new-hero.png' })
  await page.locator('#explore').scrollIntoViewIfNeeded().catch(() => {})
  let ready = false
  for (let i = 0; i < 25; i++) {
    await page.waitForTimeout(1000)
    ready = await page.evaluate(() => !!document.querySelector('.mx-canvas'))
    if (ready) break
  }
  const st = await page.evaluate(() => ({ ready: !!document.querySelector('.mx-canvas'), cap: document.querySelector('.mx-caption')?.textContent, retry: !!document.querySelector('.mx-retry') }))
  console.log(JSON.stringify(st))
  await page.screenshot({ path: 'tests/artifacts/live-new-explore.png' })
} finally { await browser.close() }
