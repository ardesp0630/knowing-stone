import { createRequire } from 'node:module'
const require = createRequire('D:/DSH Desktop work/cs/jiangjieshi-studio/package.json')
const { chromium } = require('playwright')
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.goto('http://127.0.0.1:5188/', { waitUntil: 'load' })
await page.locator('#explore').scrollIntoViewIfNeeded()
await page.waitForFunction(() => document.querySelector('canvas.mx-canvas'), null, { timeout: 40000 })
await page.waitForTimeout(2000)
const info = await page.evaluate(() => {
  const canvas = document.querySelector('canvas.mx-canvas')
  const ctx = canvas.getContext('webgl2') || canvas.getContext('webgl')
  return { hasCtx: !!ctx, swatch: document.querySelector('.palette .swatch[aria-pressed="true"]')?.getAttribute('title') ?? null }
})
await page.locator('.explore-stage').evaluate(el => el.scrollIntoView({ block: 'center' }))
await page.waitForTimeout(500)
await page.screenshot({ path: 'tests/artifacts/w-check-colour.png' })
console.log(JSON.stringify(info))
await browser.close()