import * as T from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { clearance, inside, rooms, type Item, type Point } from './home'
import { house } from './house'
import { sun } from './lighting'
import { designs, type Version } from './designs'

export type Mode = 'plan' | 'orbit' | 'walk'
type Spot = { name: string; x: number; z: number; look: Point; pitch: number; exit?: Point; height?: number }
export const spots: Spot[] = [
  { name: '住宅入口', x: 540, z: 1730, look: [2210, 1980], pitch: -0.15 },
  { name: '客廳中央', x: 3520, z: 6080, look: [2610, 8240], pitch: -0.25 },
  { name: '沙發坐姿', x: 2260, z: 7305, look: [4750, 7305], height: 1080, pitch: -0.03, exit: [3100, 7305] },
  { name: '餐桌坐姿', x: 2190, z: 4480, look: [2560, 5800], height: 1190, pitch: -0.26, exit: [3530, 4760] },
  { name: '鋼琴演奏', x: 3055, z: 9165, look: [2450, 9165], height: 1230, pitch: -0.22, exit: [3630, 9165] },
  { name: '臥室入口', x: 5960, z: 5620, look: [6770, 7800], pitch: -0.29 },
  { name: '床上視角', x: 6950, z: 7570, look: [6950, 5530], height: 900, pitch: 0.15, exit: [5890, 7000] },
  { name: '主臥室', x: 5940, z: 3230, look: [7070, 970], pitch: -0.26 },
  { name: '臥室 B', x: 6110, z: 9780, look: [5660, 8490], pitch: -0.28 },
  { name: '廚房', x: 7720, z: 5030, look: [8990, 4270], pitch: -0.29 },
]
const secondSpots: typeof spots = [
  spots[0],
  { ...spots[1], x: 3000, z: 7400, look: [4300, 7350] },
  { ...spots[2], x: 4340, z: 7350, look: [1900, 7350], exit: [3600, 7350] },
  { ...spots[3], x: 3695, z: 4530, look: [3695, 5300], exit: [3695, 4000] },
  { ...spots[4], x: 3056, z: 9525, look: [2500, 9525], exit: [3700, 9525] },
  { ...spots[5], x: 5960, z: 5800, look: [6800, 6600], pitch: -0.35 },
  { ...spots[6], x: 5400, z: 7460, look: [7200, 7460], pitch: -0.08, exit: [5800, 6700] },
  { ...spots[7], x: 6200, z: 3300, look: [7500, 1400] },
  { ...spots[8], x: 5400, z: 9700, look: [6400, 8600], pitch: -0.18 },
  spots[9],
]
export const viewpoints = { 1: spots, 2: secondSpots, 3: spots }
export function move(x: number, z: number, dx: number, dz: number, version: Version = 1) {
  const blocks = designs[version].blocks
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 50))
  for (let i = 0; i < n; i++) {
    if (inside(x + dx / n, z) && clearance(x + dx / n, z, blocks) >= 205) x += dx / n
    if (inside(x, z + dz / n) && clearance(x, z + dz / n, blocks) >= 205) z += dz / n
  }
  return [x, z]
}
export function viewer(canvas: HTMLCanvasElement, select: (f: Item | null) => void) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    home = house(scene)
  const bird = new T.OrthographicCamera(-1, 1, 1, -1, 10, 59000)
  const eye = new T.PerspectiveCamera(56, 1, 32, 45000)
  eye.rotation.order = 'YXZ'
  const orbit = new OrbitControls(bird, canvas)
  orbit.minZoom = 0.42
  orbit.maxZoom = 8
  orbit.minPolarAngle = 0.08
  orbit.maxPolarAngle = 1.32
  orbit.screenSpacePanning = true
  const key = new T.DirectionalLight(),
    fill = new T.HemisphereLight(0xfffbf5, 0xe7c5a2, 1.86)
  const rim = new T.DirectionalLight(0xe5f0ff, 0.67)
  rim.position.set(-5000, 6500, -4500)
  key.target.position.set(4750, 500, 5240)
  key.castShadow = true
  Object.assign(key.shadow.camera, {
    left: -7900,
    right: 7900,
    top: 7850,
    bottom: -7850,
    near: 300,
    far: 38000,
  })
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.bias = -0.00022
  key.shadow.normalBias = 9
  key.shadow.radius = 4
  scene.add(key, fill, rim, key.target)
  const bulbs = [
    [2550, 4900],
    [3300, 7150],
    [3630, 9230],
    [6600, 2000],
    [6400, 6850],
    [6550, 9270],
    [8070, 4770],
  ].map(([x, z]) => {
    const bulb = new T.PointLight('#ffdbab', 0, 4900, 2)
    bulb.position.set(x, 2720, z)
    scene.add(bulb)
    return bulb
  })
  let version: Version = 1
  let mode: Mode = 'orbit',
    light = 0,
    quality = 1,
    cut = true,
    selected = -1,
    spot = 0,
    height = 1600
  let dirty = true,
    last = 0,
    raf = 0,
    drag = false,
    down = false,
    px = 0,
    py = 0,
    ax = 0,
    ay = 0,
    exiting = false
  const keys = new Set<string>(),
    stick = { x: 0, y: 0 }
  const shadow = () => {
    dirty = true
    renderer.shadowMap.needsUpdate = true
  }
  function lighting() {
    const walk = mode === 'walk',
      day = !light,
      night = light === 3,
      led = light >= 2
    const direction = walk ? (day ? sun.day : sun.dusk) : day ? [0.48, 0.94, 0.61] : [-0.91, 0.59, 0.33]
    key.position.copy(key.target.position).addScaledVector(new T.Vector3(...direction), 18200)
    key.color.set(day ? '#fff5e6' : night ? '#91a8d2' : '#ffa55f')
    key.intensity = night ? 0.36 : day ? 1.95 : 1.86
    fill.color.set(day ? '#fffdf8' : night ? '#d2dfff' : '#ffdbba')
    fill.intensity = day ? (walk ? 2.22 : 1.71) : night ? 0.94 : 1.32
    rim.intensity = day ? 0.54 : night ? 0.14 : 0.31
    home.outside.color.set(day ? '#f4f8f8' : night ? '#243244' : '#ffd6a1')
    for (const b of bulbs) b.intensity = led ? 6100000 : 0
    shadow()
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio, [0.8, 1.6, 2][quality]))
    renderer.setSize(w, h, false)
    const scale = Math.max((w < 700 ? 15100 : 15500) / w, (w < 700 ? 14300 : 10180) / Math.max(h - 133, 290))
    bird.left = (-w * scale) / 2
    bird.right = -bird.left
    bird.top = (h / 2 - (w < 700 ? 5 : 38)) * scale
    bird.bottom = bird.top - h * scale
    eye.aspect = w / h
    eye.fov = Math.min(56, (Math.atan(1.04 / eye.aspect) * 360) / Math.PI)
    eye.updateProjectionMatrix()
    bird.updateProjectionMatrix()
    dirty = true
  }
  function focus(i = -1) {
    selected = i
    const [x, z] = rooms[i]?.center ?? [4640, 5220]
    orbit.target.set(x, i < 0 ? 250 : 600, z)
    const wide = canvas.clientWidth >= 700
    bird.position
      .copy(orbit.target)
      .add(i < 0 && wide ? new T.Vector3(17100, 15400, -6280) : new T.Vector3(4600, 15300, 10500))
    bird.zoom = i < 0 ? 1 : i === 0 ? 1.91 : 2.46
    bird.updateProjectionMatrix()
    orbit.update()
    shadow()
  }
  function jump(i = 0) {
    spot = i
    const s = viewpoints[version][spot]
    eye.position.set(s.x, s.height ?? height, s.z)
    eye.rotation.set(s.pitch, Math.atan2(s.x - s.look[0], s.z - s.look[1]), 0, 'YXZ')
    exiting = !!s.exit
    dirty = true
  }
  function keyEvent(e: KeyboardEvent) {
    if (e.type === 'keyup') {
      keys.delete(e.code)
      return
    }
    if (mode !== 'walk' || e.target instanceof HTMLInputElement) return
    if (
      [
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ShiftLeft',
        'ShiftRight',
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
      ].includes(e.code)
    ) {
      e.preventDefault()
      keys.add(e.code)
    }
  }
  const blur = () => {
    keys.clear()
    stick.x = stick.y = 0
    down = false
  }
  const start = (e: PointerEvent) => {
    px = ax = e.clientX
    py = ay = e.clientY
    down = true
    drag = false
    canvas.setPointerCapture(e.pointerId)
  }
  function pointer(e: PointerEvent) {
    const locked = document.pointerLockElement === canvas
    if (!down && !locked) return
    if (Math.hypot(e.clientX - ax, e.clientY - ay) > 5) drag = true
    if (mode === 'walk') {
      eye.rotation.y -= (locked ? e.movementX : e.clientX - px) * 0.0032
      eye.rotation.x = T.MathUtils.clamp(
        eye.rotation.x - (locked ? e.movementY : e.clientY - py) * 0.0032,
        -1.32,
        1.32,
      )
      dirty = true
    }
    px = e.clientX
    py = e.clientY
  }
  function end(e: PointerEvent) {
    down = false
    if (drag || e.button !== 0) return
    if (mode === 'walk') {
      if (!document.pointerLockElement && e.pointerType === 'mouse')
        canvas.requestPointerLock?.()?.catch(() => {})
      return
    }
    const ray = new T.Raycaster(),
      b = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - b.x) / b.width) * 2 - 1, 1 - ((e.clientY - b.y) / b.height) * 2),
      bird,
    )
    const hit = ray.intersectObjects(home.items)[0]
    select(hit?.object.parent?.userData.item ?? null)
  }
  function advance(dt: number) {
    let x = Number(keys.has('KeyD')) - Number(keys.has('KeyA')) + stick.x
    let z =
      Number(keys.has('KeyS') || keys.has('ArrowDown')) -
      Number(keys.has('KeyW') || keys.has('ArrowUp')) +
      stick.y
    const turn = Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'))
    if (turn) {
      eye.rotation.y += turn * dt * 1.6
      dirty = true
    }
    if (!x && !z) return
    if (exiting) {
      const [u, v] = viewpoints[version][spot].exit!
      eye.position.set(u, height, v)
      exiting = false
    }
    const v =
      ((keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2100 : 1220) * dt) / Math.max(Math.hypot(x, z), 1)
    const s = Math.sin(eye.rotation.y),
      c = Math.cos(eye.rotation.y)
    const [u, t] = move(eye.position.x, eye.position.z, (x * c + z * s) * v, (z * c - x * s) * v, version)
    eye.position.set(u, height, t)
    dirty = true
  }
  let quadrant = ''
  function draw() {
    const walk = mode === 'walk'
    const direction = bird.position.clone().sub(orbit.target)
    const side = `${direction.x > 0}/${direction.z > 0}`
    if (side !== quadrant) {
      quadrant = side
      shadow()
    }
    home.update(walk, direction, cut, light >= 2)
    renderer.render(scene, walk ? eye : bird)
    const compass = document.getElementById('north')
    if (compass) compass.style.transform = `rotate(${walk ? eye.rotation.y : orbit.getAzimuthalAngle()}rad)`
    if (walk) {
      document
        .getElementById('locator')
        ?.setAttribute(
          'transform',
          `translate(${eye.position.x} ${eye.position.z}) rotate(${(-eye.rotation.y * 180) / Math.PI})`,
        )
    } else {
      const box = canvas.getBoundingClientRect()
      const parent = canvas.parentElement!.getBoundingClientRect()
      rooms.forEach(({ center: [x, z] }, i) => {
        const label = document.getElementById(`room${i}`)
        if (!label) return
        const pos = new T.Vector3(x, 820, z).project(bird)
        label.style.left = `${box.left - parent.left + ((pos.x + 1) / 2) * box.width}px`
        label.style.top = `${box.top - parent.top + ((1 - pos.y) / 2) * box.height}px`
        label.style.visibility = 'visible'
        const labelBox = label.getBoundingClientRect()
        const blocked = [...document.querySelectorAll('.versions, .bottom, .tools, .trigger')].some((el) => {
          const r = el.getBoundingClientRect()
          if (r.width < 2 || getComputedStyle(el).visibility === 'hidden') return false
          const overlapX = Math.min(labelBox.right, r.right) - Math.max(labelBox.left, r.left)
          const overlapY = Math.min(labelBox.bottom, r.bottom) - Math.max(labelBox.top, r.top)
          return overlapX > 4 && overlapY > 4
        })
        label.style.visibility = blocked ? 'hidden' : 'visible'
      })
    }
    dirty = false
  }
  function loop(t: number) {
    const dt = Math.min(0.06, (t - last) * 0.001)
    last = t
    if (mode === 'walk') advance(dt)
    if (mode !== 'plan' && dirty) draw()
    raf = requestAnimationFrame(loop)
  }
  const ground = (
    scene.children.find((m) => m instanceof T.Mesh && m.material.isMeshStandardMaterial) as T.Mesh
  )?.material
  function setQuality(q: number) {
    quality = q
    renderer.shadowMap.enabled = q > 0
    key.shadow.mapSize.setScalar(q === 2 ? 4096 : 2048)
    key.shadow.map?.dispose()
    key.shadow.map = null
    scene.traverse((o) => {
      if (o instanceof T.Mesh && o.material.isMeshStandardMaterial) {
        const mat = o.material
        if (!mat.userData.map && mat.map) mat.userData.map = mat.map
        if (mat.userData.map === undefined || mat === ground) return
        mat.map = q === 0 ? null : mat.userData.map
        mat.needsUpdate = true
      }
    })
    resize()
    shadow()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  window.addEventListener('keydown', keyEvent)
  window.addEventListener('keyup', keyEvent)
  window.addEventListener('blur', blur)
  canvas.addEventListener('pointerdown', start)
  canvas.addEventListener('pointermove', pointer)
  canvas.addEventListener('pointerup', end)
  orbit.addEventListener('change', () => {
    dirty = true
  })
  resize()
  focus()
  jump()
  lighting()
  loop(0)
  return {
    focus,
    jump,
    stick,
    resize,
    draw,
    setQuality,
    north() {
      bird.position.copy(orbit.target).add(new T.Vector3(0, 21800, 3200))
      orbit.update()
      shadow()
    },
    angle(deg: number, pitch: number) {
      bird.position
        .setFromSphericalCoords(22000, ((90 - pitch) * Math.PI) / 180, (deg * Math.PI) / 180)
        .add(orbit.target)
      orbit.update()
      shadow()
    },
    state: () => ({
      version,
      mode,
      light,
      quality,
      selected,
      spot,
      x: eye.position.x,
      z: eye.position.z,
      zoom: bird.zoom,
      angle: orbit.getAzimuthalAngle(),
      calls: renderer.info.render.calls,
    }),
    setVersion(next: Version) {
      if (next === version) return
      blur()
      version = next
      home.setVersion(version)
      // Keep the view for comparisons unless the new layout would put the walker inside furniture.
      if (exiting || clearance(eye.position.x, eye.position.z, designs[version].blocks) < 205) jump(spot)
      shadow()
    },
    setMode(next: Mode) {
      blur()
      mode = next
      orbit.enabled = mode === 'orbit'
      resize()
      lighting()
    },
    light(i: number) {
      light = i
      lighting()
    },
    cut(v: boolean) {
      cut = v
      shadow()
    },
    height(v: number) {
      height = v
      if (!exiting) eye.position.y = height
      dirty = true
    },
    zoom(k: number) {
      bird.zoom = T.MathUtils.clamp(bird.zoom * k, 0.42, 8)
      bird.updateProjectionMatrix()
      dirty = true
    },
    reset() {
      if (mode === 'walk') jump(spot)
      else focus(selected)
    },
    dispose() {
      ro.disconnect()
      cancelAnimationFrame(raf)
      orbit.dispose()
      home.dispose()
      window.removeEventListener('keydown', keyEvent)
      window.removeEventListener('keyup', keyEvent)
      window.removeEventListener('blur', blur)
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', pointer)
      canvas.removeEventListener('pointerup', end)
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose()
          o.material.map?.dispose()
          o.material.dispose()
        }
      })
      renderer.dispose()
    },
  }
}
export type Viewer = ReturnType<typeof viewer>
