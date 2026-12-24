import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const assets = new Set()
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
    if (r.url().endsWith('.webp') && r.headers()['content-type'] === 'image/webp') assets.add(r.url())
  })
  p.on('console', (m) => {
    if (['warning', 'error'].includes(m.type)) console.log(m.text().slice(0, 550))
  })
  await p.goto(process.argv[2] ?? 'http://localhost:5173/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  const second = new URL(p.url()).searchParams.get('version') === '2'
  const prefix = second ? 'v2-' : ''
  assert.equal(await p.locator('.versions [aria-pressed=true]').innerText(), second ? 'Version 2' : 'Version 1')
  assert.equal(assets.size, 6)
  for (const url of assets) assert.equal(url.includes('/v2/'), second)
  const settle = () => p.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)))
  await settle()
  await p.screenshot({ path: `${prefix}preview.png` })
  await p.getByRole('button', { name: '沉浸看房' }).click()
  await p.getByRole('button', { name: '客廳中央' }).click()
  await settle()
  await p.screenshot({ path: `${prefix}live.png` })
  await p.getByRole('button', { name: '平面圖' }).click()
  await settle()
  await p.screenshot({ path: `${prefix}drawing.png` })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.getByRole('button', { name: '立體鳥瞰' }).click()
  await settle()
  await p.screenshot({ path: `${prefix}mobile.png` })
  assert.deepEqual(errors, [])
  console.log('Three views and all six previews OK')
} finally {
  await browser.close()
}
