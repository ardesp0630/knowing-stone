import { chromium } from 'playwright'
const browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true, args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] })
try {
 const page = await browser.newPage()
 await page.goto('https://tours-instruction-belt-differ.trycloudflare.com', { waitUntil: 'domcontentloaded', timeout: 45000 })
 await page.locator('#explore').scrollIntoViewIfNeeded()
 await page.locator('.mx-canvas').waitFor({ timeout: 60000 })
 console.log('Public HTTPS verified: real 3D canvas loaded')
 console.log('title:', await page.title())
} finally { await browser.close() }
