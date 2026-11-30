import { createRequire } from 'node:module'
import { join } from 'node:path'
const { chromium } = createRequire(join(process.cwd(), 'package.json'))('playwright')
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  const logs = []
  page.on('console', m => logs.push(m.type() + ': ' + m.text().slice(0, 160)))
  page.on('pageerror', e => logs.push('pageerror: ' + String(e).slice(0, 200)))
  await page.goto('https://ardesp0630.github.io/knowing-stone/?v=' + Date.now(), { waitUntil: 'load', timeout: 60000 })
  await page.locator('#explore').scrollIntoViewIfNeeded().catch(() => {})
  await page.waitForTimeout(5000)
  const info = await page.evaluate(() => {
    const ex = document.querySelector('#explore')
    const mx = [...document.querySelectorAll('[class*="mx-"]')].map(e => e.className).slice(0, 8)
    return {
      exploreText: (ex?.innerText || '').slice(0, 400),
      mxClasses: mx,
      exploreHTML: (ex?.innerHTML || '').slice(0, 900),
    }
  })
  console.log(JSON.stringify(info, null, 2))
  console.log('--- logs'); console.log(logs.slice(0, 12).join('\n'))
  await page.screenshot({ path: 'tests/artifacts/live-explore-debug.png' })
} finally { await browser.close() }
