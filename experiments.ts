import assert from 'node:assert/strict'
import { check, diningUse, metrics, overlap, path, routes, studyUse } from './checks.ts'
import { clearance, front, inside, layout, rect, size, type Point } from './home.ts'
import { designs } from './designs.ts'

for (const alternative of [false, true]) {
  const items = layout(alternative, alternative)
  const { hits, doorHits, usage } = check(items)
  console.log(alternative ? '方案二' : '方案一', metrics(items), { hits, doorHits, usage })
  assert.deepEqual(hits, [])
  assert.deepEqual(doorHits, [])
  for (const { name, width, length, target, points } of routes(items)) {
    console.log(name, width, '/', target, 'mm，路長', length)
    assert.ok(width >= 410)
    if (!alternative) for (const [x, z] of points) assert(inside(x, z) && clearance(x, z) >= 205)
  }
  if (!alternative) {
    assert.deepEqual(
      usage.map((t) => t.split('：')[0]),
      ['主臥滑門衣櫃', 'A 房滑門衣櫃'],
    )
    const seated = diningUse(items)
    console.log('四椅拉出後，玄關 → 客廳', routes(seated)[0].width, 'mm')
  }
}
const v2 = designs[2].furniture
assert.deepEqual(designs[1].furniture, layout(), 'Version 1 must not be modified')
assert.equal(designs[3].furniture, designs[1].furniture, 'Version 3 keeps the original furniture')
assert.equal(designs[3].blocks, designs[1].blocks)
for (const f of designs[1].furniture) {
  if (/^[AB] 房/.test(f.name) && ['tv', 'console'].includes(f.kind)) continue
  if (f.name === 'A 房滑門衣櫃' || f.name === 'A 房床頭櫃') continue
  const current = v2.find((g) => g.name === f.name)!
  assert.equal(current.kind, f.kind)
  assert.deepEqual(size(current), size(f))
}
assert.deepEqual(size(v2.find((f) => f.name === 'A 房西牆滑門衣櫃')!), [1750, 550, 2360])
const studying = studyUse(v2)
for (const room of ['A', 'B']) {
  const inRoom = studying.filter((f) => f.name.startsWith(`${room} 房`))
  assert.ok(!inRoom.some((f) => ['tv', 'console'].includes(f.kind)))
  const desk = inRoom.find((f) => f.kind === 'desk')!
  const chair = inRoom.find((f) => f.kind === 'studyChair')!
  assert.deepEqual(size(desk), [1050, 500, 750])
  assert.deepEqual(size(chair), [420, 490, 900])
  assert.ok(!overlap(front(desk), chair), '先拉開書椅再開抽屜')
  const tuckedChair = v2.find((f) => f.name === `${room} 房書椅`)!
  const wardrobe = inRoom.find((f) => f.kind === 'wardrobe')!
  assert.ok(!overlap(front(wardrobe), tuckedChair))
  if (room === 'B') assert.ok(!overlap(front(wardrobe), chair))
}
for (const [bed, wardrobe, desk] of [
  ['雙人床架', '主臥滑門衣櫃', '主臥室書桌'],
  ['A 房單人床架', 'A 房西牆滑門衣櫃', 'A 房書桌'],
  ['B 房單人床架', 'B 房深型衣櫃', 'B 房書桌'],
]) {
  for (const name of [bed, wardrobe, desk]) assert.ok(v2.some((f) => f.name === name), name)
}
const masterDesk = studying.find((f) => f.name === '主臥室書桌')!
const masterChair = studying.find((f) => f.name === '主臥室書椅')!
assert.deepEqual(size(masterDesk), [1050, 500, 750])
assert.deepEqual(size(masterChair), [420, 490, 900])
assert.ok(!overlap(front(masterDesk), masterChair))
assert.deepEqual(check(studying).hits, [])
assert.deepEqual(check(studying).doorHits, [])
assert.deepEqual(check(studying).usage, check(v2).usage)
for (const route of routes(studying, 2)) {
  if (route.name.includes('房門 → 床側')) assert.ok(route.width >= route.target)
}
for (const items of [v2, diningUse(v2)]) {
  const { hits, doorHits } = check(items)
  assert.deepEqual(hits, [])
  assert.deepEqual(doorHits, [])
  const flow = routes(items, 2)
  console.log(
    'Version 2',
    flow.map((p) => `${p.name} ${p.width}`),
  )
  for (const r of flow) assert.ok(r.width >= r.target, `${r.name} ${r.width} < ${r.target}`)
}
assert.deepEqual(check(v2).usage, [
  '主臥滑門衣櫃：可用 620 / 需 900 mm',
  'A 房西牆滑門衣櫃：可用 30 / 需 900 mm',
])
for (const version of [1, 2] as const) {
  const set = designs[version].furniture
  const widths = [set, diningUse(set)].map(
    (items) => path(items, [620, 1725], [3250, 7050], rect(0, 1100, 5500, 6300)).width,
  )
  assert.deepEqual(widths, version === 1 ? [925, 585] : [1076, 1076])
}
const targets: Record<string, Point> = {
  客衛: [2500, 850],
  主衛: [4950, 1825],
  主臥: [5940, 3230],
  客廳: [3520, 6080],
  餐廳: [3620, 5050],
  廚房: [7720, 5030],
  陽台: [8875, 7050],
  臥室A: [5890, 7000],
  臥室B: [6110, 9780],
  鋼琴: [3630, 9165],
}
const targets2: Record<string, Point> = {
  ...targets,
  客廳: [3000, 7400],
  餐廳: [2500, 4500],
  臥室A: [6005, 6650],
  臥室B: [5400, 9800],
  鋼琴: [3800, 9900],
  主臥: [6200, 3300],
}
for (const version of [1, 2] as const) {
  const { furniture, blocks } = designs[version]
  for (const [room, p] of Object.entries(version === 1 ? targets : targets2)) {
    const { width, points } = path(furniture, [540, 1730], p, rect(0, 0, 9500, 10500))
    console.log(`Version ${version} 入口可達性`, room, width)
    assert.ok(width >= 410, `${room} 無法通過`)
    for (const [x, z] of points) assert.ok(inside(x, z) && clearance(x, z, blocks) >= 205)
  }
}
for (const [fov, eye, v] of [
  [48, 1500, 950],
  [56, 1600, 1220],
  [68, 1700, 1650],
]) {
  const tan = (Math.tan((fov * Math.PI) / 360) * 16) / 9
  const fovX = (Math.atan(tan) * 360) / Math.PI
  const frames = Math.ceil((3600 / v) * 60)
  // Project a 900 mm portal from 1.5 m away onto a 1280×720 viewport.
  const width = (1280 * 900) / (2 * tan * 1500)
  console.log('D', {
    fov,
    eye,
    v,
    fovX,
    width,
    edgeStretch: 1 + tan * tan,
    frames,
    downAngle: (Math.atan(eye / 1500) * 180) / Math.PI,
  })
}
