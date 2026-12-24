import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
})
const p = await browser.newPage({ viewport: { width: 1120, height: 780 } })
try {
  const version = process.argv.includes('--v2') ? 2 : 1
  await p.goto(`http://localhost:5173/?version=${version}`, { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  if (process.argv.includes('cards')) {
    const directory = version === 2 ? 'public/v2' : 'public'
    const cards = []
    await p.waitForFunction((v) => window.tour?.state().version === v, version)
    await p.setViewportSize({ width: 630, height: 480 })
    for (const [i, j] of [null, 1, 3, 7, 5, 8].entries()) {
      const data = await p.evaluate((j) => {
        const t = window.tour
        t.setMode(j === null ? 'orbit' : 'walk')
        if (j !== null) t.jump(j)
        t.draw()
        const c = document.createElement('canvas')
        c.width = 378
        c.height = 240
        const ctx = c.getContext('2d')
        ctx.fillStyle = '#e7ded0'
        ctx.fillRect(0, 0, c.width, c.height)
        ctx.drawImage(document.querySelector('canvas'), 0, 0, 378, 240)
        return c.toDataURL('image/webp', 0.94).split(',')[1]
      }, j)
      cards.push(Buffer.from(data, 'base64'))
    }
    mkdirSync(directory, { recursive: true })
    cards.forEach((data, i) => writeFileSync(`${directory}/view${i}.webp`, data))
  } else {
    for (const [a, pitch] of [
      [63, 44],
      [72, 40],
      [110, 44],
      [-25, 46],
      [50, 38],
    ]) {
      await p.evaluate(
        ([a, b]) => {
          window.tour.angle(a, b)
          window.tour.draw()
        },
        [a, pitch],
      )
      await p.screenshot({ path: `look${a}.png` })
    }
  }
} finally {
  await browser.close()
}
