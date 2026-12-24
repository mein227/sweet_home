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

  for (const f of set)
    if (f.kind === 'table' || f.kind === 'chair') {
      f.x -= 40
      f.z += 320
    }
  place('Yamaha 直立式鋼琴', 1875, 8550, 1)
  place('鋼琴椅', 2845, 8985, 3)
  place('三人座沙發', 3910, 6140, 3)
  place('客廳電視', 1785, 6617, 1)
  place('客廳電視櫃', 1785, 6555, 1)
  place('單人沙發', 4050, 5460, 3)
  place('室內植栽', 4380, 8350, 0)

  place('雙人床架', 6100, 465, 0)
  place('主臥床頭櫃', 7720, 520, 0)
  place('窗邊盆栽', 100, 820, 0)

  place('A 房單人床架', 4905, 6980, 1)
  place('A 房床頭櫃', 4930, 6600, 1)
  // A 500 mm PAX fits between the bed foot and the east curtain.
  Object.assign(place('A 房滑門衣櫃', 6995, 7320, 2), {
    name: 'A 房單門衣櫃',
    w: 500,
    d: 600,
    h: 2012,
  })

  place('B 房單人床架', 5555, 8065, 3)
  place('B 房床頭櫃', 7220, 9060, 0)
  place('B 房深型衣櫃', 4905, 8050, 0)
  const study = (room: string, x: number, z: number, r: 0 | 2, chairZ: number, pull: number): Item[] => [
    {
      kind: 'studyChair',
      name: `${room} 房書椅`,
      x: x + 130,
      z: chairZ,
      w: 420,
      d: 490,
      h: 900,
      r: 2 - r,
      y: 0,
      use: -pull,
    },
    { kind: 'desk', name: `${room} 房書桌`, x, z, w: 1050, d: 500, h: 750, r, y: 0, use: 250 },
  ]
  return [
    ...set.filter((f) => !(/^[AB] 房/.test(f.name) && ['console', 'tv'].includes(f.kind))),
    ...study('A', 6425, 5535, 0, 5675, 650),
    ...study('B', 6540, 9790, 2, 9640, 610),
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
