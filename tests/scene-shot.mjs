import { chromium } from 'playwright'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true })
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
await p.goto('http://127.0.0.1:5188', { waitUntil: 'networkidle' })
await p.locator('.scenes-section').scrollIntoViewIfNeeded(); await p.waitForTimeout(600)
await p.locator('.scenes-section').screenshot({ path: 'tests/artifacts/d-scenes.png' })
await b.close()
