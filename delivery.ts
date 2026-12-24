import { columns, doors, lineRect, walls, windows, sliding, type Rect } from './home.ts'
import { designs } from './designs.ts'

// Search the entry turn with an upright, level piano. Not a rigging calculation.
const version = process.argv.includes('--v2') ? 2 : 1
const { furniture } = designs[version]
const piano = furniture.find((f) => f.kind === 'piano')!
const a = piano.d / 2,
  b = piano.w / 2
const fixed = [
  ...walls,
  ...columns,
  ...windows,
  ...sliding,
  ...doors.slice(1).map((d) => lineRect(d.o, d.external ? d.c : d.e)),
]
const step = 25,
  angles = 72,
  n = 200,
  m = 200
const radius = Math.hypot(a, b)
// From any point on one edge of the search graph to its nearest endpoint.
const allowance = Math.ceil(Math.max(step / 2, 2 * radius * Math.sin(Math.PI / (4 * angles))))
const poses = Array.from({ length: angles }, (_, i) => {
  const c = Math.cos((i * Math.PI) / angles),
    s = Math.sin((i * Math.PI) / angles)
  return { c, s, X: a * Math.abs(c) + b * Math.abs(s), Z: a * Math.abs(s) + b * Math.abs(c) }
})
function run(obstacles: Rect[], extra: number) {
  const pad = allowance + extra
  const possible = (x: number, z: number, i: number) => {
    const { c, s, X, Z } = poses[i]
    if (x - X < 0 || z - Z < 0 || x + X > 4800) return false
    for (const f of obstacles) {
      const u = f.w / 2,
        v = f.d / 2,
        dx = x - f.x - u,
        dz = z - f.z - v
      if (Math.abs(dx) > X + u + pad || Math.abs(dz) > Z + v + pad) continue
      if (
        Math.abs(dx * c + dz * s) > a + u * Math.abs(c) + v * Math.abs(s) + pad ||
        Math.abs(dx * s - dz * c) > b + u * Math.abs(s) + v * Math.abs(c) + pad
      )
        continue
      return false
    }
    return true
  }
  const key = (x: number, z: number, i: number) => (i * m + z / step) * n + x / step
  const visited = new Int32Array(n * m * angles).fill(-1)
  const queue = [key(800, 1800, 0)]
  visited[queue[0]] = queue[0]
  const unpack = (k: number) => [(k % n) * step, (Math.floor(k / n) % m) * step, Math.floor(k / (n * m))]
  for (let h = 0; h < queue.length; h++) {
    const k = queue[h],
      [x, z, i] = unpack(k)
    if (z === 4600 && i === angles / 2 && x === 3250) {
      const endZ = piano.z + piano.d / 2,
        endX = piano.x + piano.w / 2
      for (let s = z; s < endZ; s += step) if (!possible(x, s, i)) return null
      for (let u = x; u >= endX; u -= step) if (!possible(u, endZ, i)) return null
      const points: number[][] = []
      for (let j = k; j !== queue[0]; j = visited[j]) points.push(unpack(j))
      points.push(unpack(queue[0]))
      points.reverse()
      points.push([x, endZ, i], [endX, endZ, i])
      return points
        .filter(
          (p, j) =>
            !j || j === points.length - 1 || p.some((v, r) => 2 * v !== points[j - 1][r] + points[j + 1][r]),
        )
        .map(([x, z, i]) => [x, z, (i * 180) / angles])
    }
    for (const [u, v, j] of [
      [x + step, z, i],
      [x, z + step, i],
      [x - step, z, i],
      [x, z - step, i],
      [x, z, (i + 1) % angles],
      [x, z, (i + angles - 1) % angles],
    ]) {
      if (u < 400 || v < 400 || u > 4425 || v > 4600) continue
      const t = key(u, v, j)
      if (visited[t] !== -1) continue
      visited[t] = k
      if (possible(u, v, j)) queue.push(t)
    }
  }
  return null
}
for (const extra of [50, 0]) {
  const result = run(
    [...fixed, ...furniture.filter((f) => ['fridge', 'cabinet', 'console'].includes(f.kind))],
    extra,
  )
  console.log(
    '直立狀態的平面投影，額外淨空',
    extra,
    'mm',
    result ? `${result.length} 個路徑節點` : '未找到路徑',
  )
  if (result && process.argv.includes('--verbose')) console.log(result)
  if (result) break
}
