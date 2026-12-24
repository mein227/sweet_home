// Plan coordinates in mm, origin at the NW inside corner of the entrance.
export type Point = [number, number]
export type Rect = { x: number; z: number; w: number; d: number }
export const rect = (x: number, z: number, w: number, d: number): Rect => ({ x, z, w, d })
export const ceiling = 3000,
  storey = 3200
export const rooms = [
  { name: '客廳', center: [3550, 6840], floor: [rect(1775, 5425, 3025, 5025)] },
  { name: '餐廳', center: [2990, 4070], floor: [rect(1775, 3025, 3625, 1400), rect(1775, 4425, 4625, 1000)] },
  { name: '主臥室', center: [6870, 2040], floor: [rect(5500, 450, 2875, 3275), rect(5500, 3725, 900, 700)] },
  { name: '臥室 A', center: [6420, 6830], floor: [rect(4900, 5525, 2725, 2412.5)] },
  { name: '臥室 B', center: [6270, 9160], floor: [rect(4900, 8037.5, 2725, 2412.5)] },
  { name: '廚房', center: [7950, 4920], floor: [rect(6500, 3825, 2925, 1600)] },
  { name: '工作陽台', center: [8600, 7920], floor: [rect(7775, 5575, 1650, 4325)] },
  { name: '主衛浴', center: [4650, 1720], floor: [rect(3900, 450, 1500, 2475)] },
  {
    name: '玄關',
    center: [1070, 1900],
    floor: [
      rect(0, 0, 975, 1250),
      rect(0, 1250, 1775, 1400),
      rect(1775, 1250, 1125, 1775),
      rect(2900, 2575, 900, 450),
    ],
  },
  { name: '客衛浴', center: [2620, 630], floor: [rect(1075, 0, 1825, 1150), rect(2900, 450, 900, 1575)] },
]
export const area = (i: number) => rooms[i].floor.reduce((a, b) => a + b.w * b.d, 0) / 1e6
export const walls: Rect[] = [
  rect(-150, -150, 3300, 150),
  rect(-150, 0, 150, 1250),
  rect(-150, 2350, 150, 450),
  rect(0, 2650, 1775, 150),
  rect(1625, 2800, 150, 7650),
  rect(975, 0, 100, 1250),
  rect(1075, 1150, 1000, 100),
  rect(2900, 1150, 100, 1425),
  rect(2800, 1150, 100, 100),
  rect(3000, 2025, 800, 550),
  rect(3000, 0, 150, 450),
  rect(3150, 300, 750, 150),
  rect(4600, 300, 1425, 150),
  rect(3800, 450, 100, 2575),
  rect(3900, 2925, 1500, 100),
  rect(5400, 450, 100, 1675),
  rect(5400, 2925, 100, 1500),
  rect(8375, 450, 150, 25),
  rect(8375, 3675, 150, 50),
  rect(6400, 3725, 3025, 100),
  rect(6400, 3825, 100, 700),
  rect(9425, 3675, 150, 950),
  rect(4800, 5425, 700, 100),
  rect(6400, 5425, 1225, 100),
  rect(6400, 5385, 100, 40),
  rect(4800, 5525, 100, 4025),
  rect(4900, 7937.5, 2725, 100),
  rect(7625, 5425, 900, 150),
  rect(7625, 7375, 150, 1965),
  rect(7625, 9125, 150, 775),
  rect(9425, 5425, 150, 940),
  rect(9425, 7575, 150, 75),
  rect(9425, 8825, 150, 1075),
  rect(8525, 9900, 1050, 150),
]
export const columns = [
  rect(1625, 10450, 900, 525),
  rect(4450, 10450, 900, 525),
  rect(7625, 9900, 900, 1200),
  rect(6025, -650, 2500, 1100),
]
export const windows = [
  rect(2525, 10450, 1150, 140),
  rect(5350, 10450, 1475, 140),
  rect(8375, 1225, 150, 1700),
  rect(9425, 4625, 150, 800),
  rect(7625, 5575, 150, 1800),
  rect(9425, 6365, 150, 1210),
  rect(9425, 7650, 150, 1175),
]
export const rails = [rect(2075, 1150, 725, 100), rect(3900, 1350, 1500, 35), rect(1775, 8360, 3025, 30)]
export const sliding = [rect(1440, 1130, 635, 20), rect(4710, 1350, 690, 15), rect(1785, 8360, 990, 15)]
export const showerPanel = rect(1983, 647, 16, 466)
// Hinge, closed edge, open edge. Endpoints also drive collision sectors.
export type Door = { name: string; o: Point; c: Point; e: Point; external: boolean }
const door = (name: string, o: Point, c: Point, e: Point, external = false): Door => ({
  name,
  o,
  c,
  e,
  external,
})
export const doors = [
  door('大門', [0, 2350], [0, 1250], [1100, 2350], true),
  door('主衛外窗', [4600, 450], [3900, 450], [4000, 89], true),
  door('主衛浴', [5400, 2925], [5400, 2125], [4600, 2925]),
  door('主臥室', [5500, 4425], [6400, 4425], [5500, 3525]),
  door('廚房', [6500, 5425], [6500, 4525], [7400, 5425]),
  door('工作陽台', [9425, 5575], [8525, 5575], [9425, 6475]),
  door('臥室 A', [5500, 5525], [6400, 5525], [5500, 6425]),
  door('臥室 B', [4900, 10450], [4900, 9550], [5800, 10450]),
  door('客廳南窗', [4450, 10450], [3675, 10450], [3902, 10998], true),
  door('臥室南窗', [7625, 10450], [6825, 10450], [7059, 11016], true),
  door('主臥東北窗', [8375, 475], [8375, 1225], [8905, 1005], true),
  door('主臥東南窗', [8375, 3675], [8375, 2925], [8905, 3145], true),
]
export const lineRect = ([x, z]: Point, [u, v]: Point, b = 40) =>
  rect(Math.min(x, u) - b / 2, Math.min(z, v) - b / 2, Math.abs(x - u) + b, Math.abs(z - v) + b)
export const structures = [
  ...walls,
  ...columns,
  ...windows,
  ...sliding,
  showerPanel,
  ...doors.map((a) => lineRect(a.o, a.external ? a.c : a.e)),
  rect(7625, 5525, 150, 50),
]
export type Item = Rect & { name: string; kind: string; h: number; r: number; use: number; y: number }
// Footprints are world-aligned. Front faces south, east, north, west at r=0,1,2,3.
function item(
  kind: string,
  name: string,
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  r = 0,
  use = 0,
  y = 0,
): Item {
  return { kind, name, x, z, w, d, h, r, use, y }
}
export const size = (f: Item) => [...(f.r % 2 ? [f.d, f.w] : [f.w, f.d]), f.h]
export const center = (f: Rect): Point => [f.x + f.w / 2, f.z + f.d / 2]
export function front(f: Item, clear = f.use): Rect {
  const { x, z, w, d, r } = f
  return [
    rect(x, z + d, w, clear),
    rect(x + w, z, clear, d),
    rect(x, z - clear, w, clear),
    rect(x - clear, z, clear, d),
  ][r]
}
export function layout(livingB = false, bedB = false) {
  const tableX = livingB ? 2040 : 1840,
    tableZ = livingB ? 4280 : 4660
  const bedX = bedB ? 6360 : 6450
  const set = [
    item('table', '四人餐桌', tableX, tableZ, 1250, 750, 750),
    ...[0, 1, 2, 3].map((i) =>
      item(
        'chair',
        `餐椅 ${i + 1}`,
        tableX + 105 + 620 * (i % 2),
        i < 2 ? tableZ - 365 : tableZ + 625,
        420,
        490,
        900,
        i < 2 ? 0 : 2,
        -350,
      ),
    ),
    item('sofa', '三人座沙發', livingB ? 2050 : 1810, 6165, 880, 2180, 880, 1, 600),
    item('armchair', '單人沙發', livingB ? 1810 : 4050, 5480, 740, 650, 750, livingB ? 1 : 3, 550),
    item('tv', '客廳電視', 4714, 6667, 76, 1226, 711, 3, 0, 745),
    item('console', '客廳電視櫃', 4370, 6480, 420, 1600, 450, 3, 350),
    item('piano', 'Yamaha 直立式鋼琴', 1875, 8400, 750, 1530, 1600, 1, 950),
    item('bench', '鋼琴椅', 2870, 8835, 372, 660, 490, 3),
    item('curtain', '客廳窗簾', 2590, 10315, 1780, 110, 2740, 2),
    item('double', '雙人床架', 6230, 475, 1540, 2060, 850),
    item('nightstand', '主臥床頭櫃', 5740, 535, 430, 380, 510, 0, 310),
    item('wardrobe', '主臥滑門衣櫃', 6460, 3150, 1780, 565, 2360, 2, 900),
    item('curtain', '主臥窗簾', 8245, 540, 110, 3080, 2740, 3),
    item('bed', 'A 房單人床架', bedX, bedB ? 5870 : 5865, 940, 2060, 850, 2),
    item('nightstand', 'A 房床頭櫃', bedX - 380, 7550, 350, 370, 460, 2, 300),
    item('wardrobe', 'A 房滑門衣櫃', 4920, 6610, 520, 1280, 2180, 1, 900),
    item('console', 'A 房壁掛電視櫃', 6440, 5530, 1000, 230, 200, 0, 0, 530),
    item('tv', 'A 房電視', 6540, 5530, 810, 60, 470, 0, 0, 1030),
    item('curtain', 'A 房窗簾', 7510, 5610, 100, 1730, 2200, 3, 0, 530),
    item('bed', 'B 房單人床架', 4900, 8065, 2060, 940, 850, 1),
    item('nightstand', 'B 房床頭櫃', 4920, 9100, 370, 350, 460, 1, 300),
    item('wardrobe', 'B 房深型衣櫃', 7025, 8050, 590, 900, 2180, 0, 900),
    item('console', 'B 房薄型電視層板', 6970, 8110, 55, 820, 70, 3, 0, 780),
    item('tv', 'B 房電視', 6970, 8120, 55, 810, 470, 3, 0, 1030),
    item('curtain', 'B 房窗簾', 5840, 10320, 1700, 100, 2740, 2),
    item('cabinet', '玄關鞋櫃', 30, 20, 900, 380, 2250, 0, 400, 120),
    item('cabinet', '餐邊櫃', 3920, 3040, 1460, 390, 900, 0, 350),
    item('fridge', '雙門冰箱', 2950, 2590, 835, 730, 1855, 0, 650),
    item('sink', '廚房流理台', 6510, 3830, 1110, 610, 850),
    item('stove', '三口爐', 7620, 3830, 1060, 610, 850),
    item('cabinet', '電器櫃', 8680, 3830, 735, 610, 2210),
    item('washer', '洗衣機', 7800, 7450, 750, 650, 990, 2),
    item('dryer', '烘衣機', 7800, 8120, 686, 787, 968, 1),
    item('ac', '冷氣室外機', 7975, 9360, 1030, 530, 1620, 2),
    item('toilet', '主衛馬桶', 3920, 1510, 680, 425, 780, 1),
    item('basin', '主衛洗手台', 3910, 2150, 470, 740, 850, 1),
    item('toilet', '客衛馬桶', 3170, 1300, 440, 690, 780, 2),
    item('basin', '客衛洗手台', 2060, 20, 830, 480, 850),
    item('shower', '主衛淋浴間', 3910, 480, 1480, 860, 2130),
    item('shower', '客衛淋浴間', 1090, 20, 910, 1110, 2130),
    item('plant', '室內植栽', 4380, 8160, 410, 410, 1440),
    item('plant', '窗邊盆栽', 7860, 2170, 330, 330, 1160),
    item('plant', '陽台植栽', 8930, 8870, 465, 465, 1520),
    item('plant', '玄關植栽', 421, 2440, 190, 190, 630),
  ]
  return set
}
export const furniture = layout()
export const obstacles = (set: Item[]) => [
  ...structures,
  ...set.filter((f) => !['shower', 'curtain'].includes(f.kind)),
]
export const blocks = obstacles(furniture)
export function distance(x: number, z: number, b: Rect) {
  return Math.hypot(Math.max(0, b.x - x, x - b.x - b.w), Math.max(0, b.z - z, z - b.z - b.d))
}
export function clearance(x: number, z: number, list: Rect[] = blocks) {
  let a = Infinity
  for (const b of list) a = Math.min(a, distance(x, z, b))
  return a
}
export const inside = (x: number, z: number) =>
  rooms.some((r) => r.floor.some((b) => distance(x, z, b) === 0)) ||
  doors.some((a) => !a.external && distance(x, z, lineRect(a.o, a.c, 320)) === 0) ||
  rails.some((r) => distance(x, z, r) < 100)
