import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.goto('https://ardesp0630.github.io/knowing-stone/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 700); await page.waitForTimeout(400) }
  await page.waitForTimeout(3000)
  const info = await page.evaluate(() => {
    const stage = document.querySelector('.mx-stage')
    const canvas = document.querySelector('.mx-canvas')
    const ctx = (t) => { const i = document.body.innerText.indexOf(t); return i < 0 ? null : document.body.innerText.slice(Math.max(0, i - 40), i + 40).replace(/\n/g, ' / ') }
    return {
      stageW: stage && Math.round(stage.getBoundingClientRect().width),
      stageH: stage && Math.round(stage.getBoundingClientRect().height),
      canvasW: canvas && canvas.width,
      caption: document.querySelector('.mx-caption')?.textContent,
      aria: canvas?.getAttribute('aria-label'),
      swatches: document.querySelectorAll('.palette .swatch').length,
      scenesText: ctx('会心'),
      hasPrint: /长出来/.test(document.body.innerText),
      scrollH: document.documentElement.scrollHeight,
      docW: document.documentElement.scrollWidth,
    }
  })
  console.log(JSON.stringify(info, null, 2))
  const box = await page.locator('.mx-stage').boundingBox()
  await page.locator('.mx-stage').scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  await page.locator('.mx-stage').screenshot({ path: 'tests/artifacts/live-now-stage.png' })
  await page.screenshot({ path: 'tests/artifacts/live-now-viewport.png' })
} finally { await browser.close() }
