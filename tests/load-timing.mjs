// Measures how long the 3D stage takes to become usable, local and live.
import { createRequire } from 'node:module'
const require = createRequire('D:/DSH Desktop work/cs/jiangjieshi-studio/package.json')
const { chromium } = require('playwright')

const url = process.argv[2] ?? 'http://127.0.0.1:5188/'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
const marks = {}
page.on('requeststarted', () => {})
page.on('request', request => {
  const u = request.url()
  if (u.includes('.glb') || u.includes('draco')) marks[`req:${u.split('/').pop()}`] = Date.now()
})
page.on('requestfinished', async request => {
  const u = request.url()
  if (u.includes('.glb') || u.includes('draco')) {
    const timing = request.timing()
    marks[`done:${u.split('/').pop()}`] = Math.round(timing.responseEnd)
  }
})
const t0 = Date.now()
await page.goto(url, { waitUntil: 'load' })
marks.load = Date.now() - t0
await page.locator('#explore').scrollIntoViewIfNeeded()
marks.scrolled = Date.now() - t0
await page.waitForFunction(() => document.querySelector('canvas.mx-canvas'), null, { timeout: 60000 })
marks.canvas = Date.now() - t0
await page.waitForFunction(() => document.querySelector('.mx-caption')?.textContent?.includes('拖动旋转'), null, { timeout: 60000 })
marks.ready = Date.now() - t0
const paint = await page.evaluate(() => {
  const canvas = document.querySelector('canvas.mx-canvas')
  const url = canvas.toDataURL('image/png')
  return { bytes: url.length, same: false }
})
console.log(JSON.stringify({ url, marks, paintBytes: paint.bytes }, null, 1))
await browser.close()