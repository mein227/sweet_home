import { useEffect, useRef, useState } from 'react'
import {
  area,
  center,
  columns,
  doors,
  rails,
  rooms,
  size,
  walls,
  windows,
  sliding,
  showerPanel,
  type Rect,
  type Item,
} from './home'
import { swing, type check, type routes } from './checks'
import { leds } from './lighting'

function R({ b, ...p }: { b: Rect; [key: string]: unknown }) {
  return <rect x={b.x} y={b.z} width={b.w} height={b.d} {...p} />
}
function Shell() {
  return (
    <g>
      {rooms
        .flatMap((r) => r.floor)
        .map((b, i) => (
          <R key={i} b={b} fill="#fffcf6" />
        ))}
      {[...walls, ...columns].map((b, i) => (
        <R key={i} b={b} fill="#564e44" />
      ))}
      {windows.map((b, i) => (
        <R key={i} b={b} fill="#c9dfe0" stroke="#587576" strokeWidth="18" />
      ))}
      {rails.map((b, i) => (
        <R key={i} b={b} fill="#95826c" />
      ))}
      {[...sliding, showerPanel].map((b, i) => (
        <R key={i} b={b} stroke="#68837b" strokeWidth={22} fill="#a5bab6" />
      ))}
    </g>
  )
}
export function Mini({ furniture }: { furniture: Item[] }) {
  return (
    <svg className="mini floating" viewBox="-700 -1100 11000 12600">
      <Shell />
      {furniture.map((f) => (
        <R b={f} key={f.name} fill="#d9c4ac" />
      ))}
      <g id="locator">
        <path d="M0 0 -900 -1720H900Z" fill="#b97c43" opacity=".55" />
        <circle r="380" fill="#976137" stroke="white" strokeWidth="140" />
      </g>
    </svg>
  )
}
type Props = {
  furniture: Item[]
  scale: number
  setScale: (v: number) => void
  reset: number
  dims: boolean
  paths: boolean
  select: (f: Item) => void
  index: number
  flow: ReturnType<typeof routes>
  checks: ReturnType<typeof check>
}
function Dim({ x, z, len, rotate = false }: { x: number; z: number; len: number; rotate?: boolean }) {
  return (
    <g transform={`translate(${x} ${z}) rotate(${rotate ? 90 : 0})`}>
      <path d={`M0 -96V96 M0 0H${len} m0 -96V96`} stroke="#8e7560" strokeWidth="12" />
      <text x={len / 2} y={-55} fontSize="172" fill="#785c40">
        {len}
      </text>
    </g>
  )
}
export function Plan({ furniture, scale, setScale, reset, dims, paths, select, index, flow, checks }: Props) {
  const [pan, setPan] = useState([0, 0]),
    svg = useRef<SVGSVGElement>(null)
  const touches = useRef(new Map<number, number[]>()),
    moved = useRef(false)
  useEffect(() => setPan([0, 0]), [reset])
  const [x, z] = rooms[index]?.center ?? [4710, 5230]
  const [w, h] = [12700 / scale, 14700 / scale]
  return (
    <svg
      className="drawing"
      ref={svg}
      viewBox={`${x - w / 2 - pan[0]} ${z - h / 2 - pan[1]} ${w} ${h}`}
      textAnchor="middle"
      onWheel={(e) => setScale(Math.min(6, Math.max(0.6, scale * Math.exp(-e.deltaY * 0.0015))))}
      onPointerDown={(e) => {
        touches.current.set(e.pointerId, [e.clientX, e.clientY])
        moved.current = false
        ;(e.target as Element).setPointerCapture(e.pointerId)
      }}
      onLostPointerCapture={(e) => touches.current.delete(e.pointerId)}
      onPointerMove={(e) => {
        const t = touches.current,
          old = t.get(e.pointerId)
        if (!old) return
        const dx = e.clientX - old[0],
          dy = e.clientY - old[1]
        if (Math.abs(dx) + Math.abs(dy) < 2) return
        moved.current = true
        if (t.size === 1) {
          const k = svg.current!.getScreenCTM()!.a
          setPan(([u, v]) => [u + dx / k, v + dy / k])
        } else {
          const other = [...t.values()].find((a) => a !== old)!
          const dist = Math.hypot(old[0] - other[0], old[1] - other[1])
          setScale(
            Math.max(
              0.6,
              Math.min(
                6,
                (scale * Math.hypot(e.clientX - other[0], e.clientY - other[1])) / Math.max(1, dist),
              ),
            ),
          )
        }
        t.set(e.pointerId, [e.clientX, e.clientY])
      }}
    >
      <Shell />
      {doors.map(({ o, c, e, name }, i) => (
        <g key={name} stroke="#877055" fill="none">
          <polyline points={[o, c, ...swing[i]].join(' ')} strokeDasharray="50 30" strokeWidth="14" />
          <polyline points={[o, e].join(' ')} strokeWidth="38" />
        </g>
      ))}
      {furniture.map((f) => {
        const [x, z] = center(f),
          [w, d] = size(f)
        return (
          <g
            key={f.name}
            className="piece"
            onClick={() => !moved.current && select(f)}
            transform={`translate(${x} ${z}) rotate(${-90 * f.r})`}
            stroke="#907a62"
            strokeWidth="15"
            fill="#ecddc8"
          >
            <title>
              {f.name} · {size(f).join(' × ')} mm
            </title>
            <rect
              x={-w / 2}
              y={-d / 2}
              width={w}
              height={d}
              rx={Math.min(80, d * 0.1)}
              fill={f.kind === 'piano' || f.kind === 'tv' ? '#625952' : undefined}
            />
            {['bed', 'double', 'sofa', 'armchair', 'chair', 'studyChair'].includes(f.kind) && (
              <rect x={-w * 0.41} y={-d * 0.44} width={w * 0.82} height={d * 0.22} rx={66} fill="#fffbf3" />
            )}
            {f.kind === 'desk' && (
              <g transform={`rotate(${f.r === 2 ? 180 : 0})`}>
                <circle cx="-413" cy={f.r ? 143 : -143} r="64" fill="#907a62" />
                <text fontSize="118" stroke="none" fill="#735939" y={dims && !paths ? -54 : 45}>
                  書桌
                </text>
              </g>
            )}
            {f.kind === 'piano' && (
              <rect x={-w * 0.42} y={d * 0.23} width={w * 0.84} height={d * 0.22} fill="white" />
            )}
            {dims && !paths && d > 395 && w > 520 && (
              <text
                transform={`rotate(${f.r === 2 ? 180 : 0})`}
                fontSize={Math.min(w / 5, 145)}
                stroke="none"
                fill={f.kind === 'piano' ? 'white' : '#735939'}
                y={f.kind === 'desk' ? 135 : 55}
              >
                {w}×{d}
              </text>
            )}
          </g>
        )
      })}
      {!paths &&
        rooms.map(({ name, center: [x, z] }, i) => (
          <g
            key={name}
            className="roomname"
            transform={`translate(${x + (i === 3 ? -465 : i === 6 ? 340 : 0)} ${z + (i === 1 ? -320 : i === 2 ? 650 : i === 4 ? 400 : i === 6 ? -990 : 0)})`}
          >
            <text fontSize="219" fill="#43372a">
              {name}
            </text>
            <text y="204" fontSize="165" fill="#746454">
              {area(i).toFixed(1)} m²
            </text>
          </g>
        ))}
      {dims && (
        <g>
          <Dim x={0} z={-1210} len={9425} />
          <Dim x={1775} z={11580} len={7650} />
          <Dim x={1775} z={11280} len={3025} />
          <Dim x={4900} z={11280} len={2725} />
          <Dim rotate x={-560} z={2650} len={7800} />
          <Dim rotate x={10000} z={450} len={10000} />
          <Dim rotate x={8040} z={5525} len={2412.5} />
          <Dim rotate x={8040} z={8037.5} len={2412.5} />
          <Dim x={5500} z={190} len={2875} />
          <Dim x={3900} z={190} len={1500} />
          <text x={600} y={11180} fontSize="175">
            單位 mm
          </text>
        </g>
      )}
      {paths && (
        <g pointerEvents="none">
          {checks.zones.map(({ zone, gap, f }) => (
            <R
              key={f.name}
              b={zone}
              fill={gap === Infinity ? '#849a7460' : '#d8784399'}
              stroke="#a67e5c"
              strokeWidth="12"
              strokeDasharray="50 20"
            />
          ))}
          {flow.map(({ points, width, name, target }, i) => {
            const [x, z] = points[Math.floor(points.length * (name === '床側 → 衣櫃' ? 0.2 : 0.51))]
            const color = width < target ? '#ae5524' : '#447457'
            return (
              <g key={name}>
                <polyline
                  points={points.join(' ')}
                  fill="none"
                  stroke={color}
                  strokeWidth={40}
                  strokeDasharray="55 28"
                />
                <text className="roomname" x={x} y={z} fill={color} fontSize="172">
                  {width}
                </text>
              </g>
            )
          })}
          {leds.map(({ x, z }) => (
            <circle key={x + '-' + z} cx={x} cy={z} r={63} stroke="#b88120" strokeWidth={12} fill="#ffdf92" />
          ))}
          <text x="900" y="3610" fontSize="177" fill="#885e37">
            淨寬 mm
          </text>
          <text x="900" y="3920" fontSize="153" fill="#ae5524">
            橘：未達目標
          </text>
          <text x="900" y="4190" fontSize="153" fill="#b88120">
            黃：LED 燈位
          </text>
        </g>
      )}
    </svg>
  )
}
