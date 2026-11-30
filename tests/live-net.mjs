import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const net = []
  page.on('response', r => { const u = r.url(); if (/glb|draco|assets\/|models\//.test(u)) net.push(r.status() + ' ' + Math.round((r.headers()['content-length'] || 0) / 1024) + 'KB ' + u.replace('https://ardesp0630.github.io/knowing-stone/', '')) })
  page.on('requestfailed', r => net.push('FAILED ' + r.failure()?.errorText + ' ' + r.url().slice(-70)))
  page.on('pageerror', e => net.push('pageerror ' + String(e).slice(0, 160)))
  page.on('console', m => { if (m.type() === 'error') net.push('console ' + m.text().slice(0, 160)) })
  await page.goto('https://ardesp0630.github.io/knowing-stone/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await page.locator('#explore').scrollIntoViewIfNeeded().catch(() => {})
  for (let i = 0; i < 10; i++) {
    await page.waitForTimeout(1000)
    const st = await page.evaluate(() => ({ busy: document.querySelector('.mx-stage')?.getAttribute('aria-busy'), cap: document.querySelector('.mx-caption')?.textContent, canvas: !!document.querySelector('.mx-canvas') }))
    if (st.canvas) { console.log('canvas ready after ' + (i + 1) + 's'); break }
    if (i === 9) console.log('still: ' + JSON.stringify(st))
  }
  console.log('--- net'); console.log(net.join('\n'))
} finally { await browser.close() }
