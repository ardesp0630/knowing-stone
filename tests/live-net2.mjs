import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const ev = []
  page.on('request', r => { if (/glb|draco/.test(r.url())) ev.push('REQ ' + r.url().slice(-60)) })
  page.on('requestfinished', r => { if (/glb|draco/.test(r.url())) ev.push('DONE ' + r.url().slice(-60)) })
  page.on('requestfailed', r => ev.push('FAIL ' + r.url().slice(-60) + ' ' + r.failure()?.errorText))
  page.on('console', m => ev.push('[' + m.type() + '] ' + m.text().slice(0, 200)))
  page.on('pageerror', e => ev.push('pageerror ' + String(e).slice(0, 300)))
  await page.goto('https://ardesp0630.github.io/knowing-stone/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await page.locator('#explore').scrollIntoViewIfNeeded().catch(() => {})
  await page.waitForTimeout(20000)
  const st = await page.evaluate(() => ({ cap: document.querySelector('.mx-caption')?.textContent, canvas: !!document.querySelector('.mx-canvas') }))
  console.log(JSON.stringify(st))
  console.log(ev.join('\n'))
} finally { await browser.close() }
