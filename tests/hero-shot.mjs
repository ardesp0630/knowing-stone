import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
await p.goto('http://127.0.0.1:5188', { waitUntil: 'networkidle' })
await p.locator('.hero').screenshot({ path: 'tests/artifacts/d-hero-section.png' })
await p.locator('#design').scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
await p.locator('#design').screenshot({ path: 'tests/artifacts/d-design.png' })
await b.close()
