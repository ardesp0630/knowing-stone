import { chromium } from 'playwright'
const url = process.env.URL || 'http://127.0.0.1:5190/'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 })
  await page.getByRole('heading', { level: 1 }).waitFor()
  await page.evaluate(async () => {
    await new Promise(r => setTimeout(r, 400))
    for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 120)) }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(800)
  const report = await page.evaluate(() => [...document.images].map(img => {
    const r = img.getBoundingClientRect()
    const style = getComputedStyle(img)
    return { src: img.currentSrc.split('/').pop(), natural: `${img.naturalWidth}x${img.naturalHeight}`, box: `${Math.round(r.width)}x${Math.round(r.height)}`, fit: style.objectFit, ratioN: +(img.naturalWidth / img.naturalHeight).toFixed(3), ratioB: +(r.width / r.height).toFixed(3), parent: img.parentElement.className }
  }))
  console.table(report)
  await page.screenshot({ path: 'tests/artifacts/full-desktop.png', fullPage: true })
} finally { await browser.close() }