// Exercises the library widgets (dock, knob, jelly, typewriter) against the built preview.
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
const require = createRequire('D:/DSH Desktop work/cs/jiangjieshi-studio/package.json')
const { chromium } = require('playwright')

const url = process.argv[2] ?? 'http://127.0.0.1:5188/'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 980 }, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', error => errors.push(String(error)))
const shot = async (name) => page.screenshot({ path: `tests/artifacts/w-${name}.png` })
const sha = buffer => createHash('sha256').update(buffer).digest('hex').slice(0, 12)

await page.goto(url, { waitUntil: 'load' })
await page.waitForTimeout(2600)
const typed = await page.locator('.hero .type-line').innerText()
await shot('hero')

await page.locator('#explore').scrollIntoViewIfNeeded()
await page.waitForFunction(() => document.querySelector('canvas.mx-canvas'), null, { timeout: 30000 })
await page.waitForTimeout(1200)

const canvas = page.locator('canvas.mx-canvas')
const before = sha(await canvas.screenshot())

// Dock magnification
const resetItem = page.locator('.dock-item[aria-label="重置视角"]')
const idle = await resetItem.boundingBox()
await resetItem.hover()
await page.waitForTimeout(320)
const grown = await resetItem.boundingBox()
const tip = await page.locator('.dock-tip').first().innerText()

// Auto rotate
await page.locator('.dock-item[aria-label="自动旋转"]').click()
await page.waitForTimeout(900)
const spinning = sha(await canvas.screenshot())
await page.locator('.dock-item[aria-label="停止自动旋转"]').click()

// Knob drag
const knob = page.locator('.knob')
const box = await knob.boundingBox()
const startValue = Number(await knob.getAttribute('aria-valuenow'))
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
await page.mouse.down()
await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 90, { steps: 12 })
await page.mouse.up()
await page.waitForTimeout(400)
const afterValue = Number(await knob.getAttribute('aria-valuenow'))
const afterKnob = sha(await canvas.screenshot())
await page.locator('#explore').screenshot({ path: 'tests/artifacts/w-console.png' })

// Zoom + reset
await page.locator('.dock-item[aria-label="放大"]').click()
await page.waitForTimeout(300)
const zoomed = sha(await canvas.screenshot())
await resetItem.click()
await page.waitForTimeout(400)
const resetSha = sha(await canvas.screenshot())

// Jelly like
await page.locator('.closing-section').scrollIntoViewIfNeeded()
const like = page.locator('.jelly-like')
const beforeLike = await like.getAttribute('aria-pressed')
await like.click()
await page.waitForTimeout(300)
const afterLike = await like.getAttribute('aria-pressed')
await page.locator('.closing-section').screenshot({ path: 'tests/artifacts/w-closing.png' })

const report = {
  typed,
  dock: { idleWidth: Math.round(idle.width), grownWidth: Math.round(grown.width), tip },
  autoRotate: { before, spinning, changed: before !== spinning },
  knob: { startValue, afterValue, canvasChanged: before !== afterKnob },
  zoom: { changed: afterKnob !== zoomed, resetDiffers: resetSha !== zoomed },
  like: { before: beforeLike, after: afterLike },
  errors,
}
console.log(JSON.stringify(report, null, 2))
await browser.close()