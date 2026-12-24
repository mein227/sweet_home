import * as T from 'three'
import { rooms, walls, columns, windows, doors, lineRect, rect, type Item } from './home'

let seed = 68
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
export function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')!
}
function texture(c: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(c.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
function grain(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  const tone = rand()
  c.fillStyle = `rgba(137,85,32,${tone * 0.14})`
  c.fillRect(x, y, w, h)
  for (let i = 0; i < h * 2; i++) {
    const b = y + rand() * h,
      a = x + rand() * w
    c.strokeStyle = rand() > 0.46 ? '#6b411614' : '#fff7dc42'
    c.lineWidth = rand() * 1.5
    c.beginPath()
    c.moveTo(a - w * 0.7, b)
    c.bezierCurveTo(a - w * 0.25, b + rand() * 6 - 3, a, b + rand() * 5 - 2, a + w * 0.6, b + rand() * 4 - 2)
    c.stroke()
  }
  c.restore()
}
const oak = canvas(512, 512)
oak.fillStyle = '#f0d1a5'
oak.fillRect(0, 0, 512, 512)
grain(oak, 0, 0, 512, 512)
const textile = canvas(256, 256)
for (let i = 0; i < 256; i++)
  for (let j = 0; j < 256; j++) {
    const v = 188 + rand() * 56 + ((i + j) % 2) * 11
    textile.fillStyle = `rgb(${v},${v},${v})`
    textile.fillRect(i, j, 1, 1)
  }
export const wood = texture(oak),
  fabric = texture(textile)
const floorSeed = seed
export function flooring(furniture: Item[]) {
  // Keep the grain identical when rebaking the contact shadows for another layout.
  seed = floorSeed
  const c = canvas(2304, 2592)
  c.scale(0.216, 0.216)
  c.translate(500, 800)
  c.fillStyle = '#ecd2af'
  c.fillRect(-500, -800, 11000, 12000)
  c.save()
  c.scale(4, 4)
  for (let i = -5; i < 65; i++) {
    for (let j = -1; j < 8; j++) {
      const x = j * 420 - ((i + 6) % 3) * 140 - 120,
        y = i * 46
      grain(c, x, y, 420, 46)
      c.strokeStyle = '#7454354a'
      c.lineWidth = 1
      c.strokeRect(x, y, 420, 46)
      c.strokeStyle = '#fff7de70'
      c.lineWidth = 0.7
      c.strokeRect(x + 1, y + 1, 418, 44)
    }
  }
  c.restore()
  for (const i of [5, 6, 7, 8, 9])
    for (const b of rooms[i].floor) {
      c.save()
      c.beginPath()
      c.rect(b.x, b.z, b.w, b.d)
      c.clip()
      for (let x = 0; x < 10000; x += 600)
        for (let z = 0; z < 10500; z += 600) {
          c.fillStyle = i === 6 ? '#b9b6ac' : i === 8 ? '#e2d8c8' : '#d8d5ca'
          c.fillRect(x, z, 600, 600)
          c.fillStyle = `rgba(82,66,52,${rand() * 0.06})`
          c.fillRect(x, z, 600, 600)
          c.lineWidth = 6
          c.strokeStyle = '#a29b9066'
          c.strokeRect(x, z, 600, 600)
        }
      c.restore()
    }
  // Soft baked contact occlusion persists at the low shadow setting.
  const base = [
    ...columns,
    ...windows,
    ...walls,
    ...doors.filter((d) => !d.external).map((a) => lineRect(a.o, a.e)),
  ]
  for (const b of [...base, ...furniture.filter((f) => f.y < 200 && f.kind !== 'shower')]) {
    const light = 'kind' in b && ['table', 'bench', 'chair', 'desk', 'studyChair'].includes(String(b.kind))
    for (const [blur, alpha] of [
      [85, 0.38],
      [360, 0.32],
      [800, 0.19],
    ]) {
      c.shadowBlur = blur * 0.216
      c.shadowColor = `rgba(57,32,15,${light ? alpha * 0.38 : alpha})`
      c.shadowOffsetX = 5
      c.shadowOffsetY = 4
      c.fillStyle = '#68401c'
      c.fillRect(b.x - 15000, b.z, b.w, b.d)
      c.shadowOffsetX = 15000 * 0.216 + 6
      c.fillRect(b.x - 15000, b.z, b.w, b.d)
    }
  }
  c.shadowBlur = 0
  c.shadowOffsetX = 0
  c.shadowOffsetY = 0
  const t = texture(c)
  return t
}
export function footprint() {
  const c = canvas(1024, 1024)
  c.scale(0.068, 0.068)
  c.translate(2800, 2300)
  for (const b of [...rooms.flatMap((r) => r.floor), ...columns, ...walls, rect(4800, 7900, 250, 1200)]) {
    for (const [blur, a] of [
      [10, 0.23],
      [28, 0.24],
      [50, 0.13],
    ]) {
      c.shadowColor = `rgba(70,48,26,${a})`
      c.shadowBlur = blur
      c.shadowOffsetX = 9
      c.shadowOffsetY = 17
      c.fillRect(b.x, b.z, b.w, b.d)
    }
  }
  return texture(c)
}
export function art() {
  const c = canvas(500, 640)
  c.fillStyle = '#ebe3d5'
  c.fillRect(0, 0, 500, 640)
  for (const [x, y, r, color] of [
    [315, 209, 98, '#c57852'],
    [120, 590, 322, '#93937a'],
    [485, 745, 340, '#474e40'],
  ] as const) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, 7)
    c.fill()
  }
  c.strokeStyle = '#533d2e'
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(75, 540)
  c.quadraticCurveTo(330, 130, 395, 460)
  c.stroke()
  return texture(c)
}
