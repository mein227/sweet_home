import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { fabric, wood, rand, art } from './material'
import { center, size, type Item } from './home'

export const ink = '#373430',
  ivory = '#fff9ec',
  brass = '#b49359',
  walnut = 'oak:#b68c67',
  oak = 'oak:#f2d7af',
  birch = 'oak:#fff7e6'
export const linen = 'cloth:#fffaf1',
  olive = 'cloth:#919880',
  tan = 'cloth:#c29370'
const materials = new Map<string, T.MeshStandardMaterial>()
const painting = art()
export function material(key: string) {
  if (!materials.has(key)) {
    const [prefix, value] = key.split(':')
    const map = prefix === 'oak' ? wood : prefix === 'cloth' ? fabric : prefix === 'art' ? painting : null
    const m = new T.MeshStandardMaterial({
      color: value || key,
      map,
      roughness: prefix === 'gloss' ? 0.22 : 0.85,
      side: prefix === 'sheer' ? T.DoubleSide : T.FrontSide,
    })
    if (prefix === 'sheer' || prefix === 'glass') {
      m.transparent = true
      m.opacity = prefix === 'glass' ? 0.17 : 0.66
      m.depthWrite = false
    }
    if (prefix === 'lamp') m.emissive.set('#ffcb85')
    materials.set(key, m)
  }
  return materials.get(key)!
}
export type Group = T.Group
export function mesh(g: Group, geo: T.BufferGeometry, color: string, x: number, y: number, z: number) {
  const m = new T.Mesh(geo, material(color))
  m.position.set(x, y, z)
  m.castShadow = !m.material.transparent
  m.receiveShadow = true
  g.add(m)
  return m
}
export function box(
  g: Group,
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return mesh(
    g,
    r ? new RoundedBoxGeometry(w, h, d, r > 50 ? 2 : 1, r) : new T.BoxGeometry(w, h, d),
    color,
    x,
    y,
    z,
  )
}
export function cyl(
  g: Group,
  color: string,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  base = r,
) {
  return mesh(g, new T.CylinderGeometry(r, base, h, r < 20 ? 8 : r < 65 ? 12 : 22), color, x, y, z)
}
export function ball(
  g: Group,
  color: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const m = mesh(g, new T.SphereGeometry(1, h < 40 ? 8 : 16, h < 40 ? 5 : 10), color, x, y, z)
  m.scale.set(w / 2, h / 2, d / 2)
  return m
}
function rod(g: Group, color: string, a: number[], b: number[], r: number) {
  const p = new T.Vector3(...a),
    q = new T.Vector3(...b),
    c = p.clone().lerp(q, 0.5)
  const m = cyl(g, color, c.x, c.y, c.z, r, p.distanceTo(q))
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.sub(q).normalize())
}
// Bake component transforms and colours per material family to reduce draw calls.
export function batch(g: Group) {
  const buckets = new Map<string, T.BufferGeometry[]>()
  for (const m of [...g.children]) {
    if (!(m instanceof T.Mesh) || m.material.transparent || m.material.emissive.getHex()) continue
    const key = m.material.map?.uuid || String(m.material.roughness)
    m.updateMatrix()
    const geo: T.BufferGeometry = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
    geo.applyMatrix4(m.matrix)
    const rgb = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) m.material.color.toArray(rgb, i)
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
    if (!buckets.has(key)) {
      buckets.set(key, [])
      const mat = m.material.clone()
      mat.color.set('white')
      mat.vertexColors = true
      g.userData[key] = mat
    }
    buckets.get(key)!.push(geo)
    g.remove(m)
  }
  for (const [k, geos] of buckets) {
    const m = new T.Mesh(mergeGeometries(geos), g.userData[k])
    m.receiveShadow = m.castShadow = true
    g.add(m)
  }
}
export function plant(g: Group, x: number, y: number, z: number, h: number) {
  const r = h * 0.129
  cyl(g, '#d7c3a9', x, y + r * 0.85, z, r, r * 1.7, r * 0.78)
  cyl(g, '#53412e', x, y + r * 1.7, z, r * 0.92, 9)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      v = (i + 1) / 10
    const p = [x + Math.cos(a) * h * 0.17, y + h * (0.33 + v * 0.58), z + Math.sin(a) * h * 0.17]
    rod(g, '#675234', [x, y + r * 1.65, z], p, h * 0.005)
    for (let j = 0; j < 6; j++) {
      const k = a + j * 2.4
      const m = ball(
        g,
        ['#788855', '#546538', '#9ca376', '#41512b'][j % 4],
        p[0] + h * 0.064 * Math.cos(k),
        p[1] - h * j * 0.033,
        p[2] + h * 0.064 * Math.sin(k),
        h * 0.106,
        h * 0.02,
        h * 0.18,
      )
      m.rotation.set(0.45, k, 0.28)
    }
  }
}
function books(g: Group, x: number, y: number, z: number) {
  for (let i = 0; i < 3; i++)
    box(g, [ivory, '#96795e', '#b8bc9e'][i], x, y + 14 + i * 29, z, 195, 28, 140, 3).rotation.y = i * 0.14
}
export function print(g: Group, x: number, y: number, z: number, rot: number, w: number, h: number) {
  box(g, walnut, x, y, z, w, h, 34).rotation.y = rot
  box(g, 'art:white', x + Math.sin(rot) * 18, y, z + Math.cos(rot) * 18, w - 35, h - 35, 4).rotation.y = rot
}
export function model(f: Item) {
  const g = new T.Group(),
    [x, z] = center(f),
    [w, d, h] = size(f)
  g.position.set(x, f.y, z)
  g.rotation.y = (f.r * Math.PI) / 2
  g.userData.item = f
  const a = w / 2,
    b = d / 2,
    B = box.bind(null, g),
    C = cyl.bind(null, g),
    S = ball.bind(null, g)
  const legs = (height: number, inset: number, r: number, tone = walnut) => {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) C(tone, i * (a - inset), height / 2, j * (b - inset), r, height, r * 0.75)
  }
  const soft = f.name.startsWith('A') ? olive : f.name.startsWith('B') ? 'cloth:#b7aba0' : tan
  switch (f.kind) {
    case 'bed':
    case 'double': {
      const n = w > 1400 ? 2 : 1
      B(walnut, 0, 143, 0, w - 135, 230, d - 120, 28)
      B(birch, 0, 220, 0, w, 215, d, 34)
      B('cloth:#d7c5ac', 0, h / 2, -b + 52, w, h, 104, 48)
      B(linen, 0, 411, 32, w - 50, 236, d - 136, 73)
      B(linen, 0, 525, 247, w - 10, 176, d - 495, 85)
      B(soft, 0, 610, b - 388, w, 67, 535, 32).rotation.y = 0.022
      for (let i = 0; i < 15; i++) B(soft, 0, 641, b - 636 + i * 33, w - 22, 8, 7, 3)
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * 710
        B(linen, u, 640, -b + 354, 686, 177, 449, 88).rotation.x = 0.24
        B(soft, u, 682, -b + 534, 484, 140, 282, 68).rotation.x = 0.29
      }
      break
    }
    case 'sofa':
    case 'armchair': {
      const n = w > 1000 ? 3 : 1,
        seat = (w - 231) / n,
        body = n === 1 ? 'cloth:#c8b49b' : 'cloth:#efe7d9'
      legs(160, 90, 31)
      B(body, 0, 245, 0, w - 24, 243, d - 10, 74)
      B(body, 0, 509, -b + 104, w - 54, h - 275, 205, 73)
      for (const i of [-1, 1]) B(body, i * (a - 66), 395, 15, 132, 535, d - 42, 65)
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * seat
        B(body, u, 417, 64, seat - 3, 190, d - 148, 75)
        B(body, u, h - 221, -b + 217, seat, 424, 209, 92).rotation.x = -0.148
      }
      for (const i of n > 1 ? [-1, 1] : [1]) {
        const m = B(i < 0 ? olive : n === 1 ? linen : tan, i * (a - 276), 648, 27, 333, 327, 176, 87)
        m.rotation.set(-0.28, -i * 0.31, -i * 0.21)
      }
      break
    }
    case 'table':
      legs(715, 45, 29, oak)
      B(birch, 0, 727, 0, w, 46, d, 22)
      for (const i of [-1, 1])
        for (const j of [-1, 1]) {
          const u = i * 285,
            v = j * 190
          C('#bc9f78', u, 754, v, 155, 7)
          C(ivory, u, 764, v, 117, 15, 85)
          C('#e3ded4', u, 773, v, 92, 4)
          C(ivory, u - 129, 797, v - 76, 32, 84, 27)
        }
      plant(g, 0, 750, 0, 335)
      break
    case 'desk': {
      // The drawer unit is reversible; keep it east of the knee space in both rooms.
      const side = f.r === 0 ? 1 : -1
      const pedestal = side * (a - 178)
      const seat = -side * 185
      B(birch, 0, h - 17, 0, w, 34, d, 8)
      B(ivory, pedestal, 356, 0, 344, 712, d - 36, 5)
      B(oak, pedestal, 310, b - 12, 338, 570, 22, 5)
      for (const [x, width] of [
        [pedestal, 338],
        [seat, 648],
      ]) {
        B(ivory, x, 667, b - 19, width, 84, 30, 4)
        B(walnut, x, 694, b - 3, 102, 14, 7, 3)
      }
      const leg = -side * (a - 18)
      for (const z of [-b + 25, b - 25]) B(ivory, leg, 355, z, 30, 710, 30, 4)
      B(ivory, leg, 15, 0, 30, 30, d - 20, 4)
      B(birch, seat, 571, -b + 26, 655, 220, 30, 3)
      books(g, pedestal, h, -110)
      // Open notebook, pencil and an angled task lamp.
      B(soft, seat, h + 4, 78, 332, 8, 231, 4)
      for (const i of [-1, 1]) B(ivory, seat + i * 79, h + 12, 78, 156, 9, 218, 4)
      B(walnut, seat + 188, h + 5, 100, 8, 9, 154, 3).rotation.y = -0.16
      const x = -side * (a - 103)
      C(ink, x, h + 11, -137, 74, 22)
      rod(g, brass, [x, h + 18, -137], [x, h + 329, -137], 9)
      rod(g, brass, [x, h + 329, -137], [x + side * 137, h + 385, -80], 8)
      C(ink, x + side * 137, h + 338, -80, 34, 100, 77).rotation.z = side * 0.32
      break
    }
    case 'studyChair':
    case 'chair':
      legs(440, 49, 19, oak)
      B('cloth:#ded0b7', 0, 435, 0, w, 74, d - 14, 37)
      for (const i of [-1, 1]) rod(g, oak, [i * (a - 47), 410, -b + 46], [i * (a - 25), h - 45, -b + 29], 18)
      B(oak, 0, h - 76, -b + 38, w, 151, 63, 31).rotation.x = -0.09
      break
    case 'piano': {
      const black = 'gloss:#282423'
      B(black, 0, h / 2, -135, w, h, d - 270, 19)
      B(ink, 0, h - 21, 0, w, 42, d, 12)
      B(black, 0, 716, 0, w, 128, d, 20)
      B(black, 0, 811, 128, w - 70, 62, 98, 10)
      for (const i of [-1, 1]) {
        B(black, i * (a - 60), 354, b - 93, 86, 622, 92, 12)
        B(black, i * (a - 61), 86, 0, 118, 101, d, 13)
        B(black, i * (a - 42), 797, b - 126, 80, 152, 252, 20)
      }
      for (let i = 0; i < 52; i++) {
        const u = (i - 25.5) * 26
        B(ivory, u, 794, b - 90, 24, 30, 163, 3)
        if (![1, 4].includes(i % 7) && i < 51) B(ink, u + 13, 824, b - 120, 14, 31, 99, 3)
      }
      B(brass, 0, 896, 113, 156, 19, 8)
      for (let i = -1; i <= 1; i++) B(brass, i * 56, 73, 174, 29, 32, 162, 12)
      for (const i of [-1, 1]) {
        B('#f7eee0', i * 112, 1220, 134, 220, 325, 15).rotation.x = -0.1
        for (let j = 0; j < 8; j++) B('#605a50', i * 112, 1100 + j * 31, 166 - j * 3, 178, 4, 3)
      }
      break
    }
    case 'bench':
      legs(406, 55, 32, ink)
      B(ink, 0, 395, 0, w, 84, d, 14)
      B('cloth:#4b413b', 0, 451, 0, w, 78, d, 36)
      break
    case 'tv':
      B(ink, 0, h / 2, 0, w, h, d, 16)
      B('gloss:#212528', 0, h / 2, b, w - 27, h - 27, 4)
      B('#b6aa93', 0, 7, b + 3, 45, 4, 2)
      break
    case 'curtain': {
      for (const i of [-1, 1])
        for (const j of [0, 1]) {
          const geo = new T.PlaneGeometry(1, 1, 88, 16)
          const p = geo.attributes.position
          for (let k = 0; k < p.count; k++) {
            const u = p.getX(k) + 0.5,
              v = p.getY(k) + 0.5
            p.setXYZ(
              k,
              i * (a - u * w * (j ? 0.164 : 0.48) * (1 - 0.15 * v)),
              v * (h - 28) + 12 + 8 * Math.sin(u * 15),
              (j ? 24 : -19) +
                Math.sin(u * Math.PI * (j ? 10 : 23) + 0.6 * v) * 25 +
                7 * Math.sin(v * 8 + u * 7),
            )
          }
          geo.computeVertexNormals()
          mesh(g, geo, j ? 'sheer:#c5ae93' : 'sheer:#fffcf2', 0, 0, 0)
        }
      B(walnut, 0, h - 12, 0, w, 24, 28)
      break
    }
    case 'toilet':
      B(ivory, 0, 387, -b + 89, w, h, 178, 60)
      S(ivory, 0, 256, 53, w, 454, d - 150)
      S('#b9b5ad', 0, 453, 75, w * 0.73, 78, d * 0.55)
      S(ivory, 0, 475, 75, w * 0.82, 72, d * 0.63)
      break
    case 'shower':
      if (f.name.startsWith('客')) {
        B('glass:#b4d2ce', a - 9, h / 2, b * 0.55, 16, h, d * 0.42)
        B(ink, a - 9, h, b * 0.55, 18, 18, d * 0.42)
      }
      C(ink, 0, 1500, -b + 40, 12, 1160)
      B(ink, 0, 2075, -b + 168, 19, 19, 296)
      C(ink, 0, 2044, -b + 300, 102, 31)
      break
    case 'fridge':
    case 'cabinet':
    case 'wardrobe':
    case 'nightstand':
    case 'console':
    case 'basin':
    case 'sink':
    case 'stove': {
      const tall = f.kind === 'wardrobe',
        metal = f.kind === 'fridge',
        low = f.kind === 'nightstand'
      const mirror = f.name === 'A 房單門衣櫃'
      const n = low ? 1 : Math.max(1, Math.round(w / (tall ? 670 : 520)))
      B(walnut, 0, 42, 0, w * 0.92, 84, d * 0.93)
      B(metal ? '#aba69f' : oak, 0, h / 2, 0, w, h - 9, d - 24, 5)
      for (let i = 0; i < n; i++) {
        const u = ((i - (n - 1) / 2) * w) / n
        for (let j = 0; j < (low || metal ? 2 : 1); j++) {
          const v = (h - 75) / (low || metal ? 2 : 1)
          B(
            mirror ? 'gloss:#d1d8d6' : metal ? '#c9c6be' : tall ? birch : low ? oak : '#ece5d6',
            u,
            55 + v * (j + 0.5),
            b - 7,
            w / n - 6,
            v - 7,
            24,
            6,
          )
          if (tall || metal) B(metal ? ink : walnut, u + (w / n) * 0.39, 1050, b + 12, 16, 394, 24, 6)
          else B(walnut, u, 61 + v * (j + 0.72), b + 9, 69, 12, 11, 5)
        }
      }
      B(metal ? '#b7b6b0' : tall || low || f.kind === 'console' ? birch : ivory, 0, h - 15, 0, w, 30, d, 5)
      if (['sink', 'basin'].includes(f.kind)) {
        S('#c6c2b9', 0, h, 0, w * 0.71, 46, d * 0.71)
        C(ink, 0, h + 99, -b + 60, 14, 198)
        B(ink, 0, h + 194, -b + 120, 25, 24, 144)
        if (f.kind === 'basin') B('gloss:#abb8b5', 0, h + 561, -b + 15, w * 0.84, 780, 24, 12)
      } else if (f.kind === 'stove') {
        B(ink, 0, h + 9, 0, w * 0.79, 18, d * 0.68, 9)
        for (let i = -1; i <= 1; i++) C('#6b6967', i * 256, h + 21, i === 0 ? -90 : 42, 98, 11)
        B('#cac5ba', 0, h + 820, -70, w, 127, d * 0.73, 24)
      } else if (low) {
        C(brass, 0, h + 100, 0, 15, 200)
        C('lamp:#f0d4ad', 0, h + 236, 0, 81, 151, 122)
      } else if (w > 1200 && !tall) {
        books(g, -a + 240, h, 0)
        plant(g, a - 185, h, 0, 355)
      }
      break
    }
    case 'plant':
      plant(g, 0, 0, 0, h)
      break
    case 'ac':
      for (const y of [410, 1210]) {
        B('#deded5', 0, y, 0, w, 780, d, 32)
        C('#8d928e', -126, y, b, 298, 20).rotation.x = Math.PI / 2
        for (let j = -9; j < 10; j++) B('#ebece2', -126, y + j * 31, b + 11, 620, 13, 16)
        B('#aaa9a1', 314, y, b, 12, 765, 13)
      }
      break
    default:
      B('#eae8de', 0, h / 2, 0, w, h, d, 42)
      for (const [c, r] of [
        [ink, 231],
        ['#8c9597', 176],
      ] as const)
        C(c, 0, h * 0.46, b + (r === 231 ? 1 : 12), r, 25).rotation.x = Math.PI / 2
      B(ink, 124, h - 91, b + 2, 175, 63, 11)
  }
  batch(g)
  return g
}
