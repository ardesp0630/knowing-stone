import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const net = []
  page.on('response', r => { const u = r.url(); if (/glb|draco/.test(u)) net.push(r.status() + ' ' + u.replace('http://127.0.0.1:5188/', '')) })
  page.on('pageerror', e => net.push('pageerror ' + String(e).slice(0, 200)))
  page.on('console', m => { if (m.type() === 'error') net.push('console ' + m.text().slice(0, 200)) })
  await page.goto('http://127.0.0.1:5188/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await page.locator('#explore').scrollIntoViewIfNeeded().catch(() => {})
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(1000)
    const st = await page.evaluate(() => ({ cap: document.querySelector('.mx-caption')?.textContent, canvas: !!document.querySelector('.mx-canvas'), busy: document.querySelector('.mx-stage')?.getAttribute('aria-busy') }))
    if (st.canvas) { console.log('canvas ready after ' + (i + 1) + 's ' + JSON.stringify(st)); break }
    if (i === 11) console.log('still: ' + JSON.stringify(st))
  }
  console.log(net.join('\n'))
} finally { await browser.close() }
