import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
const fingerprint = value => createHash('sha256').update(value).digest('hex')
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--disable-gpu-sandbox'] })
try {
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'reduce' })
await page.goto('http://127.0.0.1:5188', { waitUntil: 'networkidle' })
await page.locator('.hero-product').evaluate(async img => { await img.decode(); await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))) })
await page.screenshot({ path: 'tests/artifacts/desktop-hero.png' })
await page.locator('#explore').scrollIntoViewIfNeeded()
const canvas = page.locator('.mx-canvas')
await canvas.waitFor({ timeout: 30000 })
await page.locator('.mx-loading').waitFor({ state: 'detached' })
await canvas.scrollIntoViewIfNeeded()
await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
const initialImage = await canvas.screenshot({ path: 'tests/artifacts/model-initial.png' })
const initial = fingerprint(initialImage)
// GPU rasterization can vary by a rounding unit after OrbitControls updates.
const difference = async (first, second) => page.evaluate(async ([a, b]) => {
  const pixels = async value => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${value}`)).blob())
    const surface = new OffscreenCanvas(image.width, image.height)
    const context = surface.getContext('2d'); context.drawImage(image, 0, 0); image.close()
    return context.getImageData(0, 0, surface.width, surface.height).data
  }
  const left = await pixels(a), right = await pixels(b)
  if (left.length !== right.length) return 255
  let total = 0
  for (let i = 0; i < left.length; i++) total += Math.abs(left[i] - right[i])
  return total / left.length
}, [first.toString('base64'), second.toString('base64')])
const box = await canvas.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2
await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 160, y + 60, { steps: 12 }); await page.mouse.up()
assert.notDeepEqual(fingerprint(await canvas.screenshot()), initial, 'left drag must rotate the real model')
await page.locator('.mx-stage-actions').getByRole('button', { name: '复位视角' }).click()
const resetDifference = await difference(initialImage, await canvas.screenshot({ path: 'tests/artifacts/model-reset.png' }))
assert.ok(resetDifference < 1, `reset must restore the initial view (mean pixel delta ${resetDifference})`)
await page.mouse.move(x, y); await page.mouse.wheel(0, -280)
assert.notDeepEqual(fingerprint(await canvas.screenshot()), initial, 'wheel must zoom')
await page.locator('.mx-stage-actions').getByRole('button', { name: '复位视角' }).click()
await page.mouse.move(x, y); await page.mouse.down({ button: 'right' }); await page.mouse.move(x + 80, y, { steps: 6 }); await page.mouse.up({ button: 'right' })
assert.notDeepEqual(fingerprint(await canvas.screenshot()), initial, 'right drag must pan')
await page.locator('.mx-stage-actions').getByRole('button', { name: '复位视角' }).click()
await page.locator('.mx-parts-label select').selectOption({ index: 1 })
assert.notDeepEqual(fingerprint(await canvas.screenshot()), initial, 'part selection must highlight')
assert.equal(await page.getByRole('button', { name: '拆解查看' }).isDisabled(), true)
await page.locator('.mx-file-input').setInputFiles({ name: 'broken.glb', mimeType: 'application/octet-stream', buffer: Buffer.from('invalid') })
await page.getByRole('alert').waitFor()
assert.match(await page.getByRole('alert').innerText(), /无效|Offset|bounds|GLB/)
assert.equal(await canvas.count(), 1, 'import failure should preserve current model')
// Distinct real tetrahedral components are test fixtures only; never shown as product assets.
const tetra = offset => {
  const vertices = [[0,0,0],[1,0,0],[0,1,0],[0,0,1]].map(v => [v[0]+offset,v[1],v[2]])
  return 'solid fixture\n' + [[0,2,1],[0,1,3],[0,3,2],[1,2,3]].map(face => 'facet normal 0 0 0\nouter loop\n' + face.map(i => `vertex ${vertices[i].join(' ')}`).join('\n') + '\nendloop\nendfacet').join('\n') + '\nendsolid fixture'
}
await page.locator('.mx-file-input').setInputFiles([0, 3].map((o,i) => ({ name: `test-fixture-${i}.stl`, mimeType: 'application/sla', buffer: Buffer.from(tetra(o)) })))
await page.locator('.mx-loading').waitFor({ state: 'detached' })
assert.match(await page.locator('.mx-status').innerText(), /2 个真实对象/)
assert.equal(await page.getByRole('button', { name: '拆解查看' }).isEnabled(), true)
const assembledImage = await canvas.screenshot()
const assembled = fingerprint(assembledImage)
await page.getByRole('slider').fill('65')
assert.equal(await page.locator('output').innerText(), '65%')
assert.notDeepEqual(fingerprint(await canvas.screenshot()), assembled, 'explosion must move actual 3D parts')
await page.getByRole('button', { name: '复原模型' }).click()
assert.equal(await page.locator('output').innerText(), '0%')
assert.ok(await difference(assembledImage, await canvas.screenshot()) < 1, 'assembly should restore the original view')
await page.getByRole('button', { name: '自动往返拆解' }).click()
await page.waitForFunction(() => Number(document.querySelector('output')?.textContent.replace('%','')) >= 8)
await page.getByRole('button', { name: '暂停自动拆解' }).click()
const report = { resetMeanPixelDelta: resetDifference, passed: ['real model rotation', 'camera reset', 'wheel zoom', 'right button pan', 'selected part highlight', 'single body correctly disables explosion', 'invalid file error preserves current model', 'multiple STL actual independent parts', 'slider controls 3D separation', 'assembly restores original coordinates', 'auto explosion and pause'], time: new Date().toISOString() }
await mkdir('tests/artifacts', { recursive: true })
await writeFile('tests/artifacts/interactions-report.json', JSON.stringify(report,null,2))
console.log(JSON.stringify(report,null,2))
} finally { await browser.close() }
