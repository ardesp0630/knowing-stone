// Confirms the model is fetched during idle, before the reader reaches the 3D stage.
import { createRequire } from 'node:module'
const require = createRequire('D:/DSH Desktop work/cs/jiangjieshi-studio/package.json')
const { chromium } = require('playwright')
const url = process.argv[2] ?? 'http://127.0.0.1:5188/'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(4500)
const before = await page.evaluate(() => performance.getEntriesByType('resource').filter(e => e.name.includes('.glb')).map(e => ({ name: e.name.split('/').pop(), start: Math.round(e.startTime), duration: Math.round(e.duration), transfer: e.transferSize })))
await page.locator('#explore').scrollIntoViewIfNeeded()
await page.waitForFunction(() => document.querySelector('canvas.mx-canvas'), null, { timeout: 60000 })
const ready = await page.evaluate(() => performance.getEntriesByType('resource').filter(e => e.name.includes('.glb')).map(e => ({ name: e.name.split('/').pop(), start: Math.round(e.startTime), duration: Math.round(e.duration), transfer: e.transferSize })))
console.log(JSON.stringify({ beforeScroll: before, afterScroll: ready }, null, 1))
await browser.close()