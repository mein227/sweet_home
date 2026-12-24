import {
  center,
  clearance,
  distance,
  doors,
  front,
  inside,
  lineRect,
  obstacles,
  rect,
  structures,
  windows,
  showerPanel,
  type Point,
  type Rect,
  type Item,
} from './home.ts'
import type { Version } from './designs.ts'

export const overlap = (a: Rect, b: Rect) =>
  Math.min(a.x + a.w, b.x + b.w) > Math.max(a.x, b.x) && Math.min(a.z + a.d, b.z + b.d) > Math.max(a.z, b.z)
// Both desks have their pedestal on the east. Allow the seat under the
// drawer, but never the backrest, side frame or pedestal.
function fitsDesk(desk: Item, chair: Item) {
  if (desk.kind !== 'desk' || chair.kind !== 'studyChair' || chair.r !== 2 - desk.r) return false
  const inset = desk.r === 0 ? desk.z + desk.d - chair.z : chair.z + chair.d - desk.z
  return (
    chair.x >= desk.x + 35 &&
    chair.x + chair.w <= desk.x + 670 &&
    inset <= Math.min(desk.d - 90, chair.d - 100)
  )
}
export const swing = doors.map(({ o: [x, z], c: [u, v], e: [s, t] }) => {
  const a = Math.atan2(v - z, u - x),
    b = Math.atan2(t - z, s - x),
    r = Math.hypot(u - x, v - z)
  const delta = Math.atan2(Math.sin(b - a), Math.cos(b - a))
  return Array.from({ length: 91 }, (_, i) => {
    const angle = a + (delta * i) / 90
    return [x + r * Math.cos(angle), z + r * Math.sin(angle)] as Point
  })
})
export function check(set: Item[]) {
  const hits: string[] = [],
    usage: string[] = [],
    doorHits: string[] = []
  const zones = set
    .filter((f) => f.use)
    .map((f) => {
      const seat = f.use < 0
      const zone = front(seat ? { ...f, r: (f.r + 2) % 4 } : f, Math.abs(f.use))
      // Desk drawers are used only after pulling the chair clear.
      const other = set.filter(
        (g) =>
          g !== f &&
          !(g.kind === 'bench' && f.kind === 'piano') &&
          !(fitsDesk(f, g) && !overlap(zone, pullChair(g))) &&
          g.y < f.h + f.y,
      )
      const barriers = [...structures, ...other]
      const max = zone.w === Math.abs(f.use) ? 'w' : 'd'
      let gap = Infinity
      for (const b of barriers) {
        if (!overlap(zone, b)) continue
        const k = max === 'd' ? 'z' : 'x'
        const next = zone[k] > f[k] ? b[k] - zone[k] : f[k] - b[k] - b[max]
        gap = Math.min(gap, Math.max(next, 0))
      }
      if (gap < Math.abs(f.use)) usage.push(`${f.name}：可用 ${gap} / 需 ${Math.abs(f.use)} mm`)
      return { f, zone, gap }
    })
  set.forEach((f, i) => {
    for (const g of set.slice(i + 1)) {
      if (fitsDesk(f, g) || fitsDesk(g, f)) continue
      // 125 mm of seat slides below the apron between the end legs.
      if (
        f.kind === 'table' &&
        g.kind === 'chair' &&
        Math.min(f.z + f.d, g.z + g.d) - Math.max(f.z, g.z) <= 125
      )
        continue
      if (overlap(f, g) && f.y < g.y + g.h && f.y + f.h > g.y) hits.push(f.name + ' × ' + g.name)
    }
    if (structures.some((s) => !(s === showerPanel && f.kind === 'shower') && overlap(s, f)))
      hits.push(f.name + ' × 建築')
    doors.forEach((d, j) => {
      if (swing[j].some((p) => overlap(f, lineRect(d.o, p, 0)))) doorHits.push(`${d.name} × ${f.name}`)
    })
  })
  return { hits, doorHits, usage, zones }
}
// Widest path on 25 mm cells. Four-neighbour edges, conservative half-step allowance.
export function path(set: Item[], start: Point, end: Point, bounds: Rect) {
  const list = obstacles(set).filter((b) =>
    overlap(b, rect(bounds.x - 900, bounds.z - 900, bounds.w + 1800, bounds.d + 1800)),
  )
  const step = 25,
    n = Math.ceil(bounds.w / step),
    m = Math.ceil(bounds.d / step),
    N = n * m
  const id = ([x, z]: Point) => Math.round((x - bounds.x) / step) + n * Math.round((z - bounds.z) / step)
  const point = (k: number): Point => [bounds.x + (k % n) * step, bounds.z + Math.floor(k / n) * step]
  const widths = new Int16Array(N),
    scores = new Int16Array(N),
    prev = new Int32Array(N).fill(-1)
  for (let k = 0; k < N; k++) {
    const [x, z] = point(k)
    if (inside(x, z)) widths[k] = Math.max(0, Math.floor(clearance(x, z, list) * 2 - step))
  }
  const q = [id(start)],
    last = id(end)
  scores[q[0]] = widths[q[0]]
  for (let i = 0; i < q.length; i++) {
    const k = q[i]
    if (scores[k] <= scores[last]) continue
    for (const j of [k - n, k + n, k - 1, k + 1]) {
      if (j < 0 || j >= N || Math.abs((j % n) - (k % n)) > 1) continue
      const w = Math.min(scores[k], widths[j])
      if (w > scores[j]) {
        prev[j] = k
        scores[j] = w
        q.push(j)
      }
    }
  }
  const points: Point[] = []
  for (let k = last; k !== -1; k = prev[k]) points.push(point(k))
  return { width: scores[last], points: points.reverse(), length: (points.length - 1) * step }
}
function pullChair(f: Item) {
  const offset = Math.abs(f.use)
  return { ...f, x: f.x + [0, -offset, 0, offset][f.r], z: f.z + [-offset, 0, offset, 0][f.r] }
}
export function diningUse(set: Item[]) {
  return set.map((f) => (f.kind === 'chair' ? pullChair(f) : f))
}
export function studyUse(set: Item[]) {
  return set.map((f) => (f.kind === 'studyChair' ? { ...pullChair(f), use: 0 } : f))
}
export function routes(set: Item[], version: Version = 1) {
  const a = rect(4750, 4900, 3000, 3200),
    b = rect(3500, 7800, 4200, 2800)
  const entry: Point = [5950, 5300],
    bed: Point = [5925, 6950],
    closet: Point = [5850, 7300]
  type Route = [string, Point, Point, Rect, number]
  const data: Route[] =
    version === 2
      ? [
          ['玄關 → 客廳', [620, 1725], [3000, 7400], rect(0, 1100, 5500, 6800), 900],
          ['客廳 → 琴區', [3000, 7400], [3800, 9900], rect(1750, 6000, 3200, 4500), 750],
          ['A 房門 → 床側', [5950, 5200], [5600, 6700], a, 450],
          ['床側 → 衣櫃', [5600, 6700], [5170, 6600], a, 450],
          ['衣櫃 → A 房門', [5170, 6600], [5950, 5200], a, 450],
          ['A 床側 → 書桌', [5600, 6700], [7000, 6600], a, 450],
          ['A 床側 → 窗邊', [5800, 6400], [7260, 7180], a, 410],
          ['B 房門 → 床側', [4500, 10000], [5400, 9800], b, 600],
          ['B 床側 → 衣櫃', [5400, 9800], [7400, 9300], b, 410],
          ['B 床側 → 書桌', [5400, 9800], [6600, 9450], b, 450],
          ['主臥門 → 床側', [5950, 4000], [6400, 1600], rect(5300, 400, 3200, 4200), 450],
          ['主臥門 → 書桌', [5950, 4000], [6000, 1500], rect(5300, 400, 3200, 4200), 450],
          ['主臥門 → 衣櫃', [5950, 4000], [6300, 2800], rect(5300, 400, 3200, 4200), 450],
        ]
      : [
          ['玄關 → 客廳', [620, 1725], [3500, 7050], rect(0, 1100, 5500, 6300), 900],
          ['客廳 → 琴區', [3500, 7050], [3840, 8910], rect(1750, 5900, 3050, 4000), 900],
          ['A 房門 → 床側', entry, bed, a, 750],
          ['床側 → 衣櫃', bed, closet, a, 600],
          ['衣櫃 → A 房門', closet, entry, a, 750],
          ['B 房門 → 床側', [4250, 9940], [6100, 9650], b, 750],
          ['B 床側 → 衣櫃', [6100, 9650], [7250, 9500], b, 600],
          ['B 床側 → 窗邊', [6100, 9650], [6450, 10025], b, 600],
        ]
  return data.map(([name, p, q, b, target]) => ({ name, target, ...path(set, p, q, b) }))
}
export function metrics(set: Item[]) {
  const get = (k: string) => set.find((f) => f.kind === k)!
  const bed = get('bed'),
    sofa = get('sofa'),
    p = get('piano'),
    tv = get('tv'),
    table = get('table')
  return {
    '沙發中心至 TV': Math.abs(center(tv)[0] - center(sofa)[0]),
    琴前至隔牆: 4800 - p.x - p.w,
    桌東至隔牆: 5400 - table.x - table.w,
    床側至櫃門: bed.x - 5440,
    窗側: 7510 - bed.x - bed.w,
    'A 躺姿水平偏角 °': Math.round((Math.atan(Math.abs(center(bed)[0] - 6945) / 2025) * 180) / Math.PI),
    高件距南窗最近: Math.min(
      ...set
        .filter((f) => f.h > 1000 && f.x < 4800 && f.kind !== 'curtain')
        .map((f) => distance(...center(windows[0]), f)),
    ),
  }
}
