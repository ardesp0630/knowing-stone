import { createRequire } from 'node:module'
const require = createRequire('D:/DSH Desktop work/cs/jiangjieshi-studio/package.json')
const { chromium } = require('playwright')
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 980 } })
await page.goto('http://127.0.0.1:5188/', { waitUntil: 'load' })
await page.locator('.closing-section').scrollIntoViewIfNeeded()
await page.waitForTimeout(800)
const info = await page.evaluate(() => {
  const btn = document.querySelector('.jelly-like')
  const r = btn.getBoundingClientRect()
  const stack = document.elementsFromPoint(r.x + r.width / 2, r.y + r.height / 2).map(el => el.tagName + '.' + el.className)
  const copy = document.querySelector('.closing-copy')
  const cs = getComputedStyle(copy)
  return { rect: { x: r.x, y: r.y, w: r.width, h: r.height }, stack, copy: { position: cs.position, zIndex: cs.zIndex, transform: cs.transform, opacity: cs.opacity } }
})
console.log(JSON.stringify(info, null, 2))
await browser.close()