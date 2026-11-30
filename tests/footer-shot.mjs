// Quick check that the footer build stamp renders and is legible.
import { createRequire } from 'node:module'
const require = createRequire('D:/DSH Desktop work/cs/jiangjieshi-studio/package.json')
const { chromium } = require('playwright')

const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
await page.goto('http://127.0.0.1:5188/', { waitUntil: 'load' })
await page.waitForTimeout(1200)
const text = await page.locator('.build-stamp').innerText()
const color = await page.locator('.build-stamp').evaluate(el => getComputedStyle(el).color)
console.log(JSON.stringify({ text, color }))
await page.locator('.site-footer').scrollIntoViewIfNeeded()
await page.waitForTimeout(300)
await page.locator('.site-footer').screenshot({ path: 'tests/artifacts/footer-stamp.png' })
await browser.close()