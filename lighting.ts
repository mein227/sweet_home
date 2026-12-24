import { ceiling } from './home.ts'
import { designs, type Version } from './designs.ts'
// Nordic Home C — coordinates in mm: east, up, south. Flux in initial lumens.
type Vec = [number, number, number]
type Led = { x: number; z: number; lm: number }
type Point = { p: Vec; n: Vec }
type Patch = Point & { area: number; rho: number }
type Source = Point & { intensity: number; m: number }

const accent = { x: 3800, z: 9165, lm: 820 }
const rad = Math.PI / 180
const subtract = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function unit(v: Vec): Vec {
  const d = Math.sqrt(dot(v, v))
  return [v[0] / d, v[1] / d, v[2] / d]
}

function rows(zs: number[], lm: number): Led[] {
  return zs.flatMap((z) => [2450, 4100].map((x) => ({ x, z, lm })))
}

export const leds: { x: number; z: number; lm: number }[] = [
  { x: 2300, z: 4125, lm: 1190 },
  { x: 3400, z: 4125, lm: 1190 },
  { x: 5250, z: 4900, lm: 950 },
  ...rows([5875, 7800, 9625], 950),
  accent,
]

// NOAA fractional-year approximation for 2026, local clock UTC+8, no DST.
function solar(month: number, day: number, hour: number, minute: number): Vec {
  const t = hour + minute / 60
  const days = (Date.UTC(2026, month - 1, day) - Date.UTC(2026, 0, 1)) / 86400000
  const g = ((2 * Math.PI) / 365) * (days + (t - 12) / 24)
  const { sin, cos } = Math
  const eot =
    229.18 * (0.000075 + 0.001868 * cos(g) - 0.032077 * sin(g) - 0.014615 * cos(2 * g) - 0.040849 * sin(2 * g))
  const dec =
    0.006918 -
    0.399912 * cos(g) +
    0.070257 * sin(g) -
    0.006758 * cos(2 * g) +
    0.000907 * sin(2 * g) -
    0.002697 * cos(3 * g) +
    0.00148 * sin(3 * g)
  const h = (15 * (t - 12) + 121.5 - 120 + eot / 4) * rad
  const lat = 25 * rad
  return unit([
    -cos(dec) * sin(h),
    sin(lat) * sin(dec) + cos(lat) * cos(dec) * cos(h),
    sin(lat) * cos(dec) * cos(h) - cos(lat) * sin(dec),
  ])
}

export const sun: { day: [number, number, number]; dusk: [number, number, number] } = {
  day: solar(12, 21, 12, 0),
  dusk: solar(12, 21, 16, 50),
}

export const lightingSummary: string[] = [
  '10 盞 LED｜3000 K｜CRI ≥ 90',
  '平均照度：客廳 218 lx、餐桌 251 lx',
  '琴譜平均 419 lx，最低 355 lx',
  '琴譜燈向西傾斜 37°，獨立調光',
  '沙發中央視點未見燈具鏡像',
  '冬季日照｜12:00／16:50',
]
export const secondLightingSummary = [
  lightingSummary[0],
  '平均照度：客廳 215 lx、餐桌 242 lx',
  '餐桌最低 194 lx，桌緣略低於 200 lx 目標',
  '琴譜平均 416 lx，最低 350 lx',
  '沿用原燈位，斜射燈重新對準譜面',
  lightingSummary[4],
  lightingSummary[5],
]

// Each east extension connects to the main rectangle only at x=4800.
function visible(a: Vec, b: Vec): boolean {
  if (a[0] <= 4800 && b[0] <= 4800) return true
  if (a[0] > 4800 && b[0] > 4800) return a[2] <= 4400 === b[2] <= 4400
  const z = a[2] + ((b[2] - a[2]) * (4800 - a[0])) / (b[0] - a[0])
  return (a[0] > 4800 ? a : b)[2] <= 4400 ? z >= 3025 && z <= 4400 : z >= 4425 && z <= 5425
}

function fixture(lamp: Led, target: Vec): Source {
  const p: Vec = [lamp.x, ceiling, lamp.z]
  const task = lamp === accent
  const n: Vec = task ? unit(subtract(target, p)) : [0, -1, 0]
  const m = Math.log(0.5) / Math.log(Math.cos(((task ? 26 : 80) * rad) / 2))
  return { p, n, m, intensity: (lamp.lm * 0.85 * (m + 1)) / (2 * Math.PI) }
}

function lux(sources: Source[], target: Point): number {
  let sum = 0
  for (const s of sources) {
    const v = subtract(target.p, s.p)
    const emit = dot(s.n, v)
    const receive = -dot(target.n, v)
    if (emit <= 0 || receive <= 0 || !visible(s.p, target.p)) continue
    const d2 = dot(v, v)
    const d = Math.sqrt(d2)
    sum += (s.intensity * (emit / d) ** s.m * (receive / d) * 1e6) / d2
  }
  return sum
}

function grid(a: number, b: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => a + ((i + 0.5) * (b - a)) / count)
}

function plane(x0: number, x1: number, z0: number, z1: number, y: number, step: number): Patch[] {
  const xs = grid(x0, x1, Math.ceil((x1 - x0) / step))
  const zs = grid(z0, z1, Math.ceil((z1 - z0) / step))
  const area = ((x1 - x0) * (z1 - z0)) / (xs.length * zs.length * 1e6)
  return xs.flatMap((x) => zs.map((z): Patch => ({ p: [x, y, z], n: [0, 1, 0], area, rho: 0.25 })))
}

function openArea(y: number, step: number): Patch[] {
  return [
    ...plane(1775, 4800, 3025, 10450, y, step),
    ...plane(4800, 5400, 3025, 4400, y, step),
    ...plane(4800, 6400, 4425, 5425, y, step),
  ]
}

function surfaces(step: number): Patch[] {
  const patches = openArea(0, step)
  const outline = [
    [1775, 3025],
    [5400, 3025],
    [5400, 4400],
    [4800, 4400],
    [4800, 4425],
    [6400, 4425],
    [6400, 5425],
    [4800, 5425],
    [4800, 10450],
    [4450, 10450],
    [2525, 10450],
    [1775, 10450],
  ]
  const ys = grid(0, ceiling, Math.ceil(ceiling / step))
  outline.forEach(([x, z], i) => {
    const [x1, z1] = outline[(i + 1) % outline.length]
    const dx = x1 - x,
      dz = z1 - z
    const length = Math.hypot(dx, dz)
    const n: Vec = [-dz / length, 0, dx / length]
    const ts = grid(0, 1, Math.ceil(length / step))
    const area = (length * ceiling) / (ts.length * ys.length * 1e6)
    for (const t of ts)
      for (const y of ys) {
        const glass = z === 10450 && x === 4450 && y >= 900 && y <= 2400
        patches.push({ p: [x + dx * t, y, z + dz * t], n, area, rho: glass ? 0.1 : 0.65 })
      }
  })
  return patches
}

function bounce(primary: Source[], step: number): Source[] {
  return surfaces(step).map((patch) => ({
    p: patch.p,
    n: patch.n,
    m: 1,
    intensity: (lux(primary, patch) * patch.area * patch.rho) / Math.PI,
  }))
}

function report(label: string, lamps: Led[], step = 150, version: Version = 1) {
  const set = designs[version].furniture
  const piano = set.find((f) => f.kind === 'piano')!
  const target: Vec = [2450, 1230, piano.z + piano.d / 2]
  const direct = lamps.map((lamp) => fixture(lamp, target))
  const sources = [...direct, ...bounce(direct, step)]
  const sheet = grid(target[2] - 230, target[2] + 230, 5).flatMap((z) =>
    grid(1065, 1395, 5).map((y): Patch => ({ p: [2450, y, z], n: [1, 0, 0], area: 1, rho: 0 })),
  )
  console.log(
    label,
    lamps.length,
    'LED',
    lamps.reduce((s, l) => s + l.lm, 0),
    'lm',
    step,
    'mm',
  )
  function stats(name: string, points: Patch[]) {
    const values = points.map((p) => lux(sources, p))
    const avg = values.reduce((s, e, i) => s + e * points[i].area, 0) / points.reduce((s, p) => s + p.area, 0)
    const min = Math.min(...values)
    const max = Math.max(...values)
    console.log(
      name,
      `n=${values.length} avg=${avg.toFixed(1)} min=${min.toFixed(1)} max=${max.toFixed(1)} U0=${(min / avg).toFixed(3)}`,
    )
    if (name === '全區') {
      const position = (e: number) => points[values.indexOf(e)].p.map(Math.round)
      console.log('最暗', position(min), '最亮', position(max))
    }
  }
  stats('客廳', plane(1775, 4800, 5425, 8400, 750, 200))
  const table = set.find((f) => f.kind === 'table')!
  stats('餐桌', plane(table.x, table.x + table.w, table.z, table.z + table.d, table.h, 100))
  stats('琴譜', sheet)
  stats('全區', openArea(750, 200))
  const tv = set.find((f) => f.kind === 'tv')!
  const screen = tv.r === 3 ? tv.x : tv.x + tv.w
  const eyeX = version === 1 ? 2260 : 4340
  const hits = lamps
    .filter((lamp) => (lamp.x - screen) * (eyeX - screen) > 0)
    .map(({ x, z }) => {
      const t = (screen - eyeX) / (2 * screen - x - eyeX)
      const y = 1080 + t * (ceiling - 1080)
      return { y, hit: Math.abs(y - 1100) <= 355.5 && Math.abs(t * (z - tv.z - tv.d / 2)) <= 613 }
    })
  console.log(
    'TV 鏡點',
    hits.filter((h) => h.hit).length,
    '/',
    hits.length,
    '最低高度',
    Math.min(...hits.map((h) => h.y)).toFixed(0),
  )
}

// Planckian-locus polynomial restricted here to 2222–4000 K.
function whitePoint(k: number) {
  const x = -0.2661239e9 / k ** 3 - 0.234358e6 / k ** 2 + 0.8776956e3 / k + 0.17991
  const y = -0.9549476 * x ** 3 - 1.37418593 * x ** 2 + 2.09137015 * x - 0.16748867
  return [x.toFixed(4), y.toFixed(4)]
}

// Project the glazing onto y=750. Limit ray travel by the side and north walls.
function sunPatch([x, y, z]: Vec): string {
  if (y <= 0 || z <= 0) return '無直射'
  const near = (900 - 750) / y
  const side = x < 0 ? (4800 - 2525) / -x : (4450 - 1775) / x
  const far = Math.min((2400 - 750) / y, side, (10450 - 3025) / z)
  return far > near ? `${(near * z).toFixed(0)}–${(far * z).toFixed(0)} mm` : '側牆截斷'
}

function experiment() {
  for (const k of [2700, 3000, 4000]) console.log(k, 'K 近似白點 xy', whitePoint(k))
  report('A 2700K', rows([4250, 6750, 9250], 1800))
  report('B 4000K', rows([3950, 5750, 7650, 9500], 1400))
  report('C 3000K', leds)
  report('C 細網格', leds, 75)
  report('Version 2', leds, 150, 2)
  for (const [name, v] of Object.entries({ ...sun, summer: solar(6, 21, 12, 0) })) {
    const altitude = Math.asin(v[1]) / rad
    const bearing = (Math.atan2(v[0], -v[2]) / rad + 360) % 360
    console.log(name, v, `仰角 ${altitude.toFixed(2)}° 方位 ${bearing.toFixed(2)}° 南窗投深 ${sunPatch(v)}`)
  }
}

if ((import.meta as ImportMeta & { main?: boolean }).main) experiment()
