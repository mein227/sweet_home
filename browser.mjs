import assert from 'node:assert/strict'
import { cpus } from 'node:os'
import { chromium } from 'playwright'

const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL ?? 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`)
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  const state = () => p.evaluate(() => window.tour.state())
  const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
  await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  const info = await p.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return { gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown', dpr: devicePixelRatio }
  })
  console.log(cpus()[0].model, process.platform, browser.version(), info)
  assert.equal((await state()).mode, 'orbit')
  await click('放大')
  assert.ok((await state()).zoom > 1)
  const originalZoom = (await state()).zoom
  await click('Version 2')
  assert.equal((await state()).version, 2)
  assert.equal((await state()).zoom, originalZoom)
  await click('Version 1')
  assert.equal((await state()).version, 1)
  await click('縮小')
  await click('重設視角')
  await click('空間標籤')
  const angle = (await state()).angle
  await p.mouse.move(660, 400)
  await p.mouse.down()
  await p.mouse.move(720, 460)
  await p.mouse.up()
  assert.notEqual((await state()).angle, angle)
  await click('重設視角')
  await p.mouse.click(500, 325)
  if (!(await p.locator('aside').count())) await p.mouse.click(650, 316)
  if (!(await p.locator('aside').count())) await p.mouse.click(477, 271)
  await p.locator('aside .spec').waitFor({ timeout: 4500 })
  console.log('3D pick', await p.locator('aside h2').textContent())
  await click('關閉')
  await click('牆面剖切')
  await click('牆面剖切')
  await p.locator('.rail button').nth(4).click()
  assert.equal((await state()).selected, 3)
  await click('重設視角')
  await click('平面圖')
  assert.equal((await state()).mode, 'plan')
  await p.locator('.piece').nth(5).click()
  assert.match(await p.locator('aside h2').textContent(), /沙發/)
  await click('關閉')
  await click('尺寸標註')
  await click('動線與使用範圍')
  assert.ok(await p.locator('.drawing').getByText('925', { exact: true }).count())
  const sofa = p.locator('.piece').nth(5)
  const originalSofa = await sofa.getAttribute('transform')
  await click('Version 2')
  assert.notEqual(await sofa.getAttribute('transform'), originalSofa)
  assert.ok(await p.locator('.drawing').getByText('1076', { exact: true }).count())
  assert.ok(await p.locator('.drawing').getByText('435', { exact: true }).count())
  const bedroomTVs = p.locator('.piece title').filter({ hasText: /^[AB] 房.*電視/ })
  const desks = p.locator('.piece').filter({ hasText: /房書桌/ })
  assert.equal(await bedroomTVs.count(), 0)
  assert.equal(await desks.count(), 2)
  assert.equal(await p.locator('.piece').filter({ hasText: '主臥室書桌' }).count(), 1)
  for (const room of ['A', 'B']) {
    await desks.filter({ hasText: `${room} 房書桌` }).click()
    assert.match(await p.locator('aside .spec').textContent(), /1050 × 500 × 750/)
    await click('關閉')
  }
  await click('Version 1')
  assert.equal(await bedroomTVs.count(), 4)
  assert.equal(await desks.count(), 0)
  assert.equal(await sofa.getAttribute('transform'), originalSofa)
  const before = await p.locator('.drawing').getAttribute('viewBox')
  await click('放大')
  assert.notEqual(before, await p.locator('.drawing').getAttribute('viewBox'))
  await click('設計資料')
  for (const name of ['動線檢查', '照明設計', '建模依據', '家具清單']) await click(name)
  await click('關閉')
  await click('沉浸看房')
  assert.equal((await state()).mode, 'walk')
  for (let i = 0; i < 10; i++) {
    await p.locator('.locations button').nth(i).click()
    assert.equal((await state()).spot, i)
  }
  await click('客廳中央')
  const frames = new Set()
  for (const [i, name] of [
    [1, '傍晚自然光'],
    [2, '傍晚＋LED'],
    [3, '夜間 LED'],
    [0, '白天自然光'],
  ]) {
    await p.locator('.trigger').click()
    await p.locator('.popup').getByText(name).click()
    assert.equal((await state()).light, i)
    frames.add(
      await p.evaluate(() => {
        window.tour.draw()
        return document.querySelector('canvas').toDataURL('image/jpeg', 0.5).length
      }),
    )
  }
  assert.equal(frames.size, 4)
  await click('返回入口')
  await p.mouse.click(670, 400)
  console.log('pointer lock', await p.evaluate(() => !!document.pointerLockElement))
  await p.keyboard.press('Escape')
  await p.evaluate(() => document.exitPointerLock())
  await p.keyboard.down('Shift')
  await p.keyboard.down('s')
  await p.waitForFunction(() => window.tour.state().x <= 275)
  await p.keyboard.up('s')
  await p.keyboard.up('Shift')
  assert.ok((await state()).x >= 225)
  await click('沙發坐姿')
  await click('Version 2')
  assert.equal((await state()).x, 4340)
  assert.equal(await p.locator('.mini rect[x="3920"][y="6260"]').count(), 1)
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.tour.state().x < 2460)
  await p.keyboard.up('w')
  assert.ok((await state()).x >= 2410)
  // This walking position is inside the original sofa, so switching must re-seat.
  await click('Version 1')
  assert.equal((await state()).x, 2260)
  await p.keyboard.down('w')
  await p.waitForFunction(() => window.tour.state().x >= 4120)
  await p.keyboard.up('w')
  assert.ok((await state()).x <= 4165)
  console.log('collision stop', await state())
  await click('觀看設定')
  await p.locator('input').fill('171')
  await click('關閉')
  await click('全螢幕')
  await click('離開全螢幕')
  await click('立體鳥瞰')
  console.log('desktop OK')
  await click('Version 3')
  assert.equal((await state()).version, 3)
  assert.equal((await state()).mode, 'orbit')
  assert.equal(await p.locator('h1.edition-title').innerText(), '北歐之家')
  await p.locator('.edition-gallery button').nth(1).click()
  assert.equal((await state()).selected, 0)
  await click('平面圖')
  assert.equal((await state()).mode, 'plan')
  await p.locator('.edition-cta').click()
  assert.equal((await state()).mode, 'walk')
  await click('Version 1')
  assert.equal((await state()).version, 1)
  assert.equal(await p.locator('.edition-title').count(), 0)
  await click('立體鳥瞰')
  console.log('version 3 OK')
  if (!process.argv.includes('--quick')) {
    await p.setViewportSize({ width: 960, height: 640 })
    for (const quality of [0, 1, 2]) {
      console.log(
        'quality',
        quality,
        await p.evaluate(async (q) => {
          const frame = () => new Promise((resolve) => requestAnimationFrame(resolve))
          const t = window.tour
          t.setQuality(q)
          const gl = document.querySelector('canvas').getContext('webgl2')
          const sync = () => gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
          t.draw()
          sync()
          const start = await frame(),
            n = 18
          for (let i = 0; i < n; i++) {
            t.angle(105 + i, 40)
            await frame()
          }
          sync()
          const ms = performance.now() - start
          return { frames: n, ms, fps: (1000 * n) / ms, w: gl.drawingBufferWidth, h: gl.drawingBufferHeight }
        }, quality),
      )
    }
  }
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await m.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
  await m.getByRole('button', { name: 'Version 2' }).tap()
  assert.equal(await m.evaluate(() => window.tour.state().version), 2)
  await m.getByText('沉浸看房', { exact: true }).tap()
  const pad = await m.locator('.stick').boundingBox()
  const touch = await m.context().newCDPSession(m)
  const send = (type, dy) =>
    touch.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: dy === null ? [] : [{ x: pad.x + 52, y: pad.y + 52 + dy }],
    })
  await send('touchStart', 0)
  await send('touchMove', -35)
  await m.waitForFunction(() => window.tour.state().x > 550)
  await send('touchEnd', null)
  console.log('mobile joystick OK')
  await m.goto('http://localhost:5173/?version=3', { waitUntil: 'networkidle' })
  await m.getByRole('button', { name: '走進空間', exact: true }).tap()
  await m.waitForFunction(() => window.tour.state().mode === 'walk' && window.tour.state().version === 3)
  const editionStick = await m.locator('.stick').boundingBox()
  assert.ok(
    editionStick &&
      editionStick.width > 40 &&
      editionStick.y > 400 &&
      editionStick.y + editionStick.height < 844,
  )
  await m.getByRole('button', { name: 'Version 1', exact: true }).tap()
  assert.equal(await m.evaluate(() => window.tour.state().version), 1)
  assert.equal(await m.locator('.edition-title').count(), 0)
  console.log('mobile version 3 OK')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
