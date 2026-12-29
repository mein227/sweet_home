import { furniture, size, obstacles, type Item } from './home.ts'

export type Version = 1 | 2 | 3

// Positions are the NW corner of the footprint. A turn never changes local dimensions.
function openEntry() {
  const set = furniture.map((f) => ({ ...f }))
  function place(name: string, x: number, z: number, r: number) {
    const f = set.find((f) => f.name === name)!
    const [width, depth] = size(f)
    Object.assign(f, { x, z, r, w: r % 2 ? depth : width, d: r % 2 ? width : depth })
    return f
  }

  // Dining set sits east of a clear west spine, south of the fridge and sideboard.
  const table = set.find((f) => f.kind === 'table')!
  const dx = 3380 - table.x,
    dz = 4650 - table.z
  for (const f of set)
    if (f.kind === 'table' || f.kind === 'chair') {
      f.x += dx
      f.z += dz
    }
  place('三人座沙發', 3920, 6260, 3)
  place('單人沙發', 4060, 8500, 3)
  place('客廳電視', 1785, 6737, 1)
  place('客廳電視櫃', 1785, 6550, 1)
  place('Yamaha 直立式鋼琴', 1875, 8760, 1)
  place('鋼琴椅', 2870, 9195, 3)
  place('室內植栽', 5080, 4980, 0)
  place('窗邊盆栽', 4320, 9320, 0)

  // Master: west foyer from the door, bed by the east window, desk at the quiet north-west.
  place('雙人床架', 6680, 480, 0)
  place('主臥床頭櫃', 5530, 2940, 1)
  place('主臥滑門衣櫃', 6460, 3160, 2)

  // A: full-run sliding wardrobe on the west wall, bed north-south by the east window, desk along the south wall between them.
  place('A 房單人床架', 6560, 5865, 2)
  Object.assign(place('A 房滑門衣櫃', 4900, 5530, 1), {
    name: 'A 房西牆滑門衣櫃',
    w: 550,
    d: 1750,
    h: 2360,
  })

  // B: bed across the north, deep wardrobe in the north-east, desk on the south window clear of the door swing.
  place('B 房單人床架', 4940, 8055, 1)
  place('B 房床頭櫃', 4960, 9020, 0)
  place('B 房深型衣櫃', 7020, 8070, 0)

  const study = (room: string, x: number, z: number, r: 0 | 2, chairZ: number, pull: number): Item[] => [
    {
      kind: 'studyChair',
      name: `${room}書椅`,
      x: x + 130,
      z: chairZ,
      w: 420,
      d: 490,
      h: 900,
      r: 2 - r,
      y: 0,
      use: -pull,
    },
    { kind: 'desk', name: `${room}書桌`, x, z, w: 1050, d: 500, h: 750, r, y: 0, use: 250 },
  ]
  return [
    ...set.filter(
      (f) => !(/^[AB] 房/.test(f.name) && ['console', 'tv'].includes(f.kind)) && f.name !== 'A 房床頭櫃',
    ),
    ...study('A 房', 5485, 7430, 2, 7290, 610),
    ...study('B 房', 5880, 9810, 2, 9660, 620),
    ...study('主臥室', 5530, 470, 0, 630, 610),
  ]
}

const second = openEntry()
const original = { furniture, blocks: obstacles(furniture) }
export const designs = {
  1: original,
  2: { furniture: second, blocks: obstacles(second) },
  // Version 3 is a reading layout. Furniture stays on the original plan.
  3: original,
}
