import * as T from 'three'
import { batch, box, cyl, material, mesh, model, print, ivory, ink, oak, brass, birch } from './models'
import { flooring, footprint } from './material'
import {
  walls,
  columns,
  center,
  windows,
  rooms,
  doors,
  furniture,
  rails,
  sliding,
  ceiling,
  lineRect,
  type Rect,
} from './home'
import { leds } from './lighting'
import { designs, type Version } from './designs'

export function house(scene: T.Scene) {
  const floor = new T.Group(),
    sky = new T.Group(),
    slats = new T.Group(),
    low = new T.Group(),
    fixtures = new T.Group()
  scene.add(floor, sky, slats, low, fixtures)
  const plank = flooring(furniture)
  const planks = new Map<Version, T.CanvasTexture>([[1, plank]])
  const ground = new T.MeshStandardMaterial({ map: plank, roughness: 0.82 })
  const base = [
    ...rooms.flatMap((r) => r.floor),
    ...walls,
    ...columns,
    ...windows,
    ...doors.map((a) => lineRect(a.o, a.c, 155)),
  ]
  const plane = (b: Rect, y: number) => {
    const [x, z] = center(b)
    const geo = new T.PlaneGeometry(b.w + 1, b.d + 1).rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    for (let i = 0; i < 4; i++)
      geo.attributes.uv.setXY(i, (x + pos.getX(i) + 500) / 10666.67, 1 - (z + pos.getZ(i) + 800) / 12000)
    const m = new T.Mesh(geo, ground)
    m.position.set(x, y, z)
    m.receiveShadow = true
    scene.add(m)
    box(floor, '#ede3d1', x, -133, z, b.w, 264, b.d)
    box(sky, ivory, x, ceiling + 20, z, b.w + 1, 40, b.d + 1)
  }
  base.forEach((b) => plane(b, 0))
  const shade = new T.Mesh(
    new T.PlaneGeometry(15059, 15059).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: footprint(), transparent: true, depthWrite: false }),
  )
  shade.position.set(4729, -272, 5229)
  scene.add(shade)
  // Each orientation has two independent cut heights. Interior cut confirms wall location.
  const sections: { g: T.Group; x: number; z: number; vertical: boolean }[] = []
  for (const b of [...walls, ...columns]) {
    const [x, z] = center(b),
      g = new T.Group()
    const bedroom = (x > 4800 && z > 5300 && x < 7775) || (x >= 5400 && x < 8600 && z < 3900)
    const color = bedroom ? '#fff2cd' : '#f8f3e9'
    const wall = box(g, color, x, ceiling / 2, z, b.w, ceiling, b.d)
    wall.geometry = new T.BoxGeometry(b.w, ceiling, b.d, 1, 8, 1)
    box(g, '#fffcef', x, ceiling + 1, z, b.w + 1, 5, b.d + 1)
    box(floor, '#d9c8af', x, 46, z, b.w + 16, 90, b.d + 16)
    batch(g)
    const geo = (g.children[0] as T.Mesh).geometry
    const { position, color: rgb } = geo.attributes
    for (let i = 0; i < rgb.count; i++) {
      const t = position.getY(i) / ceiling
      const ao = 1 - 0.43 * Math.exp(-t * 7)
      rgb.setXYZ(i, rgb.getX(i) * ao, rgb.getY(i) * ao, rgb.getZ(i) * ao)
    }
    scene.add(g)
    sections.push({ g, x, z, vertical: b.w < b.d })
  }
  const glazing = (b: Rect, full: boolean) => {
    const [x, z] = center(b),
      v = b.w < b.d
    const add = (g: T.Group, c: string, y: number, h: number, width: number, off = 0, t = 55) =>
      box(g, c, x + (v ? 0 : off), y, z + (v ? off : 0), v ? t : width, h, v ? width : t)
    const w = Math.max(b.w, b.d),
      s = full ? 60 : 880
    add(floor, ivory, Math.min(s, 300) / 2, Math.min(s, 300), w, 0, 123)
    if (!full) {
      add(sky, ivory, 590, 580, w, 0, 120)
      add(low, ivory, 560, 520, w, 0, 120)
    }
    for (const [g, top] of [
      [low, full ? 810 : 990],
      [sky, 2400],
    ] as const) {
      if (!full && g === low) add(g, '#b9aa95', 850, 60, w, 0, 120)
      add(g, 'glass:#b8d2d1', (top + s) / 2, top - s, w, 0, 15)
      for (const off of [-w / 2 + 20, ...(w > 950 ? [0] : []), w / 2 - 20])
        add(g, '#796e5d', (top + s) / 2, top - s, 33, off)
      for (const y of [s, top]) add(g, '#867967', y, 35, w)
    }
    add(sky, ivory, 2700, 600, w, 0, 140)
  }
  windows.forEach((b) => glazing(b, false))
  doors.forEach((a, i) => {
    const [x, z] = a.o,
      [u, v] = a.external ? a.c : a.e
    if (a.external && i !== 0) {
      glazing(lineRect(a.o, a.c, 1), true)
      return
    }
    const b = lineRect(a.o, a.c, 1),
      [mx, mz] = center(b)
    box(sky, ivory, mx, 2575, mz, Math.max(b.w, 105), 850, Math.max(b.d, 105))
    for (const [xx, zz] of [a.o, a.c])
      box(sky, oak, xx, 1075, zz, b.w > b.d ? 42 : 110, 2150, b.w > b.d ? 110 : 42)
    for (const [g, h] of [
      [low, 730],
      [sky, 2140],
    ] as const) {
      box(
        g,
        i === 0 ? 'oak:#826145' : birch,
        (x + u) / 2,
        h / 2,
        (z + v) / 2,
        Math.abs(x - u) || 42,
        h,
        Math.abs(z - v) || 42,
      )
    }
    box(sky, brass, x * 0.15 + u * 0.85, 990, z * 0.15 + v * 0.85, u === x ? 125 : 120, 25, 116)
  })
  for (const r of rails) {
    box(sky, ink, r.x + r.w / 2, 2195, r.z, r.w, 35, 32)
  }
  for (const r of sliding) {
    box(sky, 'glass:#bfd4d6', r.x + r.w * 0.5, 1100, r.z, r.w, 2190, 15)
    for (const end of [r.x, r.x + r.w]) box(sky, ink, end, 1090, r.z, 20, 2180, 23)
  }
  // Soft woven rug, bound edges and border.
  box(floor, 'cloth:#dfd2b9', 3330, 11, 7290, 1810, 20, 2220, 10)
  for (const i of [-1, 1]) {
    for (let j = 0; j < 4; j++) box(floor, 'cloth:#a19885', 3330, 22, 7290 + i * (1010 - j * 18), 1790, 2, 6)
    for (let j = 0; j < 94; j++) box(floor, '#d8c7ac', 2450 + j * 19, 8, 7290 + i * 1120, 7, 10, 44)
  }
  const originalArt = new T.Group(),
    secondArt = new T.Group()
  const diningLights = new T.Group()
  scene.add(originalArt, secondArt, diningLights)
  print(originalArt, 1804, 1600, 7280, Math.PI / 2, 1260, 985)
  print(secondArt, 4775, 1600, 7230, -Math.PI / 2, 1260, 985)
  // Oak battens frame the TV on the west wall.
  for (const side of [-1, 1])
    for (let i = 0; i < 5; i++) {
      box(slats, oak, 1794, 1115, 7230 + side * (680 + 42 * i), 34, 2220, 23, 3)
    }
  print(sky, 7040, 1660, 474, 0, 970, 720)
  const bedroomArt = new T.Group(),
    secondBedroomArt = new T.Group()
  scene.add(bedroomArt, secondBedroomArt)
  print(bedroomArt, 6610, 1630, 7917, Math.PI, 668, 709)
  print(bedroomArt, 4930, 1560, 8555, Math.PI / 2, 609, 632)
  print(secondBedroomArt, 4925, 1580, 7450, Math.PI / 2, 668, 709)
  print(secondBedroomArt, 7600, 1560, 8555, -Math.PI / 2, 609, 632)
  print(sky, 4550, 1630, 3050, 0, 820, 690)
  for (const x of [2240, 2780]) {
    cyl(diningLights, ink, x, 2530, 5030, 6, 940)
    cyl(diningLights, '#bda07b', x, 2050, 5030, 53, 186, 216)
    cyl(diningLights, 'lamp:#fff6de', x, 1957, 5030, 203, 12)
  }
  for (const { x, z } of [...leds, ...rooms.slice(2).map(({ center: [x, z] }) => ({ x, z }))]) {
    cyl(fixtures, ivory, x, ceiling - 32, z, 83, 60)
    cyl(fixtures, 'lamp:#fffbe7', x, ceiling - 66, z, 65, 10)
  }
  // The two lists can differ in order and contents. Reuse only unchanged pieces.
  const models = new Map(furniture.map((f) => [f.name, model(f)]))
  const items = [...models.values()]
  for (const f of designs[2].furniture) {
    if (models.has(f.name)) continue
    const g = model(f)
    g.visible = false
    models.set(f.name, g)
  }
  let version: Version = 1
  const cuts: T.Plane[] = []
  for (const g of items) {
    const kind = g.userData.item.kind
    if (!['curtain', 'shower', 'basin'].includes(kind)) continue
    const plane = new T.Plane(new T.Vector3(0, -1, 0), ceiling)
    cuts.push(plane)
    for (const child of g.children) {
      const m = child as T.Mesh<T.BufferGeometry, T.Material>
      m.material = m.material.clone()
      m.material.clippingPlanes = [plane]
      m.material.clipShadows = true
    }
  }
  scene.add(...models.values())
  batch(floor)
  batch(sky)
  batch(slats)
  batch(low)
  batch(fixtures)
  for (const group of [originalArt, secondArt, bedroomArt, secondBedroomArt, diningLights]) batch(group)
  const backdrop = mesh(sky, new T.SphereGeometry(30100, 24, 20), '#fff7e2', 4800, 0, 5000)
  const outside = new T.MeshBasicMaterial({ side: T.BackSide })
  ;(backdrop as T.Mesh).material = outside
  backdrop.castShadow = false
  return {
    items,
    outside,
    setVersion(next: Version) {
      if (next === version) return
      for (const g of items) g.visible = false
      items.length = 0
      version = next
      const set = designs[version].furniture
      for (const f of set) {
        const g = models.get(f.name)!
        g.visible = true
        items.push(g)
        const [x, z] = center(f)
        g.position.set(x, f.y, z)
        g.rotation.y = (f.r * Math.PI) / 2
        g.userData.item = f
      }
      const table = set.find((f) => f.kind === 'table')!
      const [x, z] = center(table)
      diningLights.position.set(x - 2465, 0, z - 5035)
      if (!planks.has(version)) planks.set(version, flooring(set))
      ground.map = planks.get(version)!
    },
    dispose() {
      for (const texture of planks.values()) texture.dispose()
    },
    update(walk: boolean, camera: T.Vector3, open: boolean, led: boolean) {
      sky.visible = fixtures.visible = walk
      low.visible = shade.visible = !walk
      material('lamp:#fffbe7').emissive.set(led ? '#ffd69c' : '#30291f')
      material('lamp:#fff6de').emissive.set(led ? '#ffe2b5' : '#181309')
      for (const { g, x, z, vertical } of sections) {
        const exterior = vertical ? x < 1780 || x > 8300 : z < 460 || z >= 9900
        const facing = vertical ? (x - 4800) * camera.x : (z - 5310) * camera.z
        const level = exterior ? (facing > 0 ? 465 : 2320) : 1080
        g.scale.y = walk ? 1 : (open ? level : 2600) / ceiling
      }
      const westVisible = walk || !open || camera.x >= 0
      const classic = version !== 2
      originalArt.visible = classic && westVisible
      slats.visible = version === 2 && westVisible
      secondArt.visible = version === 2 && (walk || !open || camera.x < 0)
      bedroomArt.visible = walk && classic
      secondBedroomArt.visible = walk && version === 2
      diningLights.visible = westVisible
      for (const plane of cuts) plane.constant = walk || !open ? ceiling : 1010
    },
  }
}
