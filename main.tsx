import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react'
import {
  Box,
  BookOpen,
  Sun,
  Sunset,
  Lightbulb,
  Moon,
  Maximize,
  Minimize,
  Plus,
  Minus,
  RotateCcw,
  ChevronDown,
  Check,
  ChevronRight,
  X,
  Footprints,
  Mouse,
  Move,
  Layers,
  Ruler,
  Route,
  Armchair,
  ExternalLink,
  SlidersHorizontal,
  CircleHelp,
  LogIn,
  MapPin,
  ArrowUpRight,
  Tag,
  Eye,
  LayoutDashboard,
} from 'lucide-react'
import { type Mode, spots, viewer, type Viewer } from './engine'
import { rooms, size, area, type Item } from './home'
import { designs, type Version } from './designs'
import { check, routes } from './checks'
import { lightingSummary, secondLightingSummary } from './lighting'
import { catalog } from './catalog'
import { Plan, Mini } from './plan'
import { EditionIntro, EditionStory } from './edition'
import '@fontsource/noto-sans-tc/400.css'
import '@fontsource/noto-sans-tc/500.css'
import '@fontsource/noto-sans-tc/600.css'
import './style.css'

const modes = [
  ['plan', '平面圖', LayoutDashboard],
  ['orbit', '立體鳥瞰', Box],
  ['walk', '沉浸看房', Footprints],
] as const
const lights = [
  ['白天自然光', Sun],
  ['傍晚自然光', Sunset],
  ['傍晚＋LED', Lightbulb],
  ['夜間 LED', Moon],
] as const
const pages = ['家具清單', '動線檢查', '照明設計', '建模依據']
const reports = new Map<Version, { flow: ReturnType<typeof routes>; checks: ReturnType<typeof check> }>()
function report(version: Version) {
  const set = designs[version].furniture
  if (!reports.has(version)) reports.set(version, { flow: routes(set, version), checks: check(set) })
  return reports.get(version)!
}
function reference(f: Item) {
  if (f.name === 'A 房西牆滑門衣櫃') return '訂製薄軌滑門衣櫃，暫定尺寸'
  if (f.kind === 'desk') return catalog.desk[0].name
  if (f.kind === 'studyChair') return `${catalog.chair[1].name}（作為書椅）`
  if (f.kind === 'piano') return '屋主指定 Yamaha，型號待確認'
  if (f.kind === 'tv') return f.w === 76 ? 'Xiaomi A Pro 55（不含基座）' : '壁掛式顯示器，暫定尺寸'
  if (f.kind === 'console') return f.d === 1600 ? 'IKEA BYÅS' : '訂製層板，暫定尺寸'
  const sku: Record<string, number> = {
    sofa: 1,
    armchair: 0,
    table: 1,
    chair: 1,
    bed: 0,
    double: 0,
    bench: 0,
  }
  return catalog[f.kind]?.[sku[f.kind]]?.name ?? '圖面或設計暫定尺寸'
}
type Panel = 'guide' | 'data' | 'item' | 'settings' | null
const previews = [-1, 0, 1, 2, 3, 4]
function Logo() {
  return (
    <div className="brand">
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M3 35V16L17 4l14 12v19H3ZM12 35V19L25 8l12 11v16H12ZM18 35V23h7v12" />
      </svg>
      <span className="wordmark">Nordic Home</span>
    </div>
  )
}
function IconButton({
  label,
  children,
  action,
  active = false,
}: {
  label: string
  children: ReactNode
  action: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={'icon ' + (active ? 'on' : '')}
      onClick={action}
    >
      {children}
    </button>
  )
}
function App() {
  const canvas = useRef<HTMLCanvasElement>(null),
    engine = useRef<Viewer | null>(null)
  const [mode, setMode] = useState<Mode>('orbit'),
    [index, setIndex] = useState(-1),
    [spot, setSpot] = useState(0)
  const [light, setLight] = useState(0),
    [panel, setPanel] = useState<Panel>(null),
    [tab, setTab] = useState(0)
  const [item, setItem] = useState<Item | null>(null),
    [menu, setMenu] = useState(false),
    [full, setFull] = useState(false)
  const [labels, setLabels] = useState(true),
    [cut, setCut] = useState(true),
    [dims, setDims] = useState(true),
    [paths, setPaths] = useState(false)
  const [height, setHeight] = useState(160),
    [quality, setQuality] = useState(1),
    [error, setError] = useState(false)
  const [scale, setScale] = useState(1),
    [reset, setReset] = useState(0)
  const [version, setVersion] = useState<Version>(() => {
    const query = new URLSearchParams(location.search).get('version')
    if (query === '2') return 2
    if (query === '3') return 3
    return 1
  })
  const { furniture } = designs[version]
  const { flow, checks } = report(version)
  function switchVersion(next: Version) {
    if (next === version) return
    setVersion(next)
    setMenu(false)
    if (panel === 'item') select(null)
    const url = new URL(location.href)
    url.searchParams.set('version', String(next))
    history.replaceState(history.state, '', url)
  }
  const walk = mode === 'walk',
    plan = mode === 'plan',
    Light = lights[light][1]
  function select(f: Item | null) {
    setItem(f)
    setPanel(f ? 'item' : null)
    setMenu(false)
  }
  useEffect(() => {
    let v: Viewer
    try {
      v = viewer(canvas.current!, select)
    } catch (e) {
      console.error(e)
      setError(true)
      setMode('plan')
      return
    }
    engine.current = v
    if (import.meta.env.DEV) Object.assign(window, { tour: v })
    const change = () => setFull(!!document.fullscreenElement)
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenu(false)
        setPanel(null)
      }
    }
    document.addEventListener('fullscreenchange', change)
    window.addEventListener('keydown', key)
    return () => {
      v.dispose()
      document.removeEventListener('fullscreenchange', change)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    engine.current?.setVersion(version)
    const frame = requestAnimationFrame(() => engine.current?.resize())
    return () => cancelAnimationFrame(frame)
  }, [version])
  useEffect(() => {
    engine.current?.setMode(mode)
    engine.current?.resize()
  }, [mode, labels, index, panel])
  function choose(i: number) {
    setIndex(i)
    engine.current?.focus(i)
    setScale(i < 0 ? 1 : 2)
    setReset((n) => n + 1)
    setPanel(null)
  }
  function go(i: number) {
    setSpot(i)
    engine.current?.jump(i)
    setPanel(null)
  }
  function change(m: Mode) {
    setMode(m)
    setMenu(false)
    setPanel(null)
    if (m === 'walk') go(index === -1 ? 0 : ([1, 3, 7, 5, 8][index] ?? 0))
  }
  function showRoom(i: number) {
    if (mode === 'walk') go(i < 0 ? 0 : ([1, 3, 7, 5, 8][i] ?? 0))
    else choose(i)
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  function enterHome() {
    change('walk')
    document.getElementById('stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  function zoom(k: number) {
    if (plan) setScale((v) => Math.max(0.6, Math.min(6, v * k)))
    else engine.current?.zoom(k)
  }
  function settings(p: Panel) {
    setMenu(false)
    setPanel(p === panel ? null : p)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen()
      else setFull(!full)
    } catch {
      setFull(!full)
    }
  }
  const title = walk ? spots[spot].name : index === -1 ? '全室總覽' : rooms[index].name
  return (
    <div className={`app ${mode} light${light} ${full ? 'full' : ''} ${version === 3 ? 'edition' : ''}`}>
      <header>
        <Logo />
        <nav>
          {modes.map(([m, name, I]) => (
            <button
              key={m}
              disabled={error && m !== 'plan'}
              aria-pressed={m === mode}
              onClick={() => change(m)}
            >
              <I />
              <span className="mode-label">{name}</span>
            </button>
          ))}
        </nav>
        <div className="actions">
          <button className="data" title="設計資料" aria-label="設計資料" onClick={() => settings('data')}>
            <BookOpen />
            <span>設計資料</span>
          </button>
          <i />
          <IconButton label="操作說明" action={() => settings('guide')}>
            <CircleHelp />
          </IconButton>
          <IconButton label={full ? '離開全螢幕' : '全螢幕'} action={fullscreen}>
            {full ? <Minimize /> : <Maximize />}
          </IconButton>
        </div>
      </header>
      {version === 3 && <EditionIntro version={version} onVersion={switchVersion} />}
      <main
        id="stage"
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).closest('.light')) setMenu(false)
        }}
      >
        <canvas
          ref={canvas}
          className="scene"
          style={{ display: plan ? 'none' : 'block' }}
          aria-label="住宅 3D 模型"
        />
        {plan && (
          <Plan {...{ furniture, scale, setScale, reset, dims, paths, select, index, flow, checks }} />
        )}
        {error && <div className="error">無法使用 WebGL 2，請開啟硬體加速後重新載入。</div>}
        {!walk &&
          !plan &&
          labels &&
          index < 0 &&
          [0, 1, 2, 3, 4, 5].map((i) => (
            <button id={'room' + i} className="marker" key={i} onClick={() => choose(i)}>
              {rooms[i].name}
            </button>
          ))}
        <section className="heading">
          {version !== 3 && (
            <div className="overline">
              <b />
              {walk ? 'WALKTHROUGH' : plan ? 'FLOOR PLAN' : 'DOLLHOUSE'}
            </div>
          )}
          {version === 3 ? <p className="viewname">{title}</p> : <h1>{title}</h1>}
          {version !== 3 && (
            <div className="meta">
              {walk ? (
                <>
                  <Eye />
                  {spots[spot].height ? '坐臥視角' : `視線 ${height} cm`}
                </>
              ) : index < 0 ? (
                <>
                  3 房 2 廳 2 衛 <em /> 1 : 1 比例
                </>
              ) : (
                <>
                  約 {area(index).toFixed(1)} m² <em /> {(area(index) / 3.3058).toFixed(1)} 坪
                </>
              )}
            </div>
          )}
          {version !== 3 && (
            <div className="versions floating" role="group" aria-label="導覽版本">
              {([1, 2, 3] as const).map((v) => (
                <button key={v} onClick={() => switchVersion(v)} aria-pressed={version === v}>
                  Version {v}
                </button>
              ))}
            </div>
          )}
        </section>
        {!plan && (
          <div className="light">
            <button className="trigger floating" onClick={() => setMenu(!menu)} aria-expanded={menu}>
              <Light />
              <span>{lights[light][0]}</span>
              <ChevronDown />
            </button>
            {menu && (
              <div className="popup floating">
                {lights.map(([name, I], i) => (
                  <button
                    key={i}
                    onClick={() => {
                      engine.current?.light(i)
                      setLight(i)
                      setMenu(false)
                    }}
                  >
                    <I />
                    {name}
                    {i === light && <Check />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {walk && (
          <>
            <Mini furniture={furniture} />
            <div className="cross" />
            <div
              className="stick"
              onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
                const b = e.currentTarget.getBoundingClientRect(),
                  x = e.clientX - b.left - b.width / 2,
                  z = e.clientY - b.top - b.height / 2,
                  limit = b.width * 0.29
                Object.assign(engine.current!.stick, { x: x / (b.width * 0.356), y: z / (b.width * 0.356) })
                e.currentTarget.style.setProperty('--x', `${Math.max(-limit, Math.min(limit, x))}px`)
                e.currentTarget.style.setProperty('--y', `${Math.max(-limit, Math.min(limit, z))}px`)
              }}
              onLostPointerCapture={(e) => {
                Object.assign(engine.current!.stick, { x: 0, y: 0 })
                e.currentTarget.removeAttribute('style')
              }}
            >
              <i />
            </div>
          </>
        )}
        <div className="tools">
          {!walk && (
            <button
              aria-label="朝北"
              className="compass"
              onClick={() => (plan ? choose(index) : engine.current?.north())}
            >
              <div id="north">
                <strong>N</strong>
                <svg viewBox="0 0 22 26">
                  <path fill="#222" d="M11 0 21 24 11 19Z" />
                  <path fill="#8a8a8a" d="M11 0 1 24 11 19Z" />
                </svg>
              </div>
            </button>
          )}
          <div className="floating stack">
            {walk ? (
              <IconButton action={() => go(0)} label="返回入口">
                <LogIn />
              </IconButton>
            ) : (
              <>
                <IconButton label="放大" action={() => zoom(1.22)}>
                  <Plus />
                </IconButton>
                <IconButton label="縮小" action={() => zoom(1 / 1.22)}>
                  <Minus />
                </IconButton>
                <i />
              </>
            )}
            <IconButton label="重設視角" action={() => (walk ? go(spot) : choose(-1))}>
              <RotateCcw />
            </IconButton>
          </div>
          <div className="floating stack">
            {plan ? (
              <>
                <IconButton label="尺寸標註" active={dims} action={() => setDims(!dims)}>
                  <Ruler />
                </IconButton>
                <IconButton label="動線與使用範圍" active={paths} action={() => setPaths(!paths)}>
                  <Route />
                </IconButton>
              </>
            ) : (
              !walk && (
                <>
                  <IconButton label="空間標籤" active={labels} action={() => setLabels(!labels)}>
                    <Tag />
                  </IconButton>
                  <IconButton
                    label="牆面剖切"
                    active={cut}
                    action={() => {
                      engine.current?.cut(!cut)
                      setCut(!cut)
                    }}
                  >
                    <Layers />
                  </IconButton>
                </>
              )
            )}
            {!plan && (
              <IconButton label="觀看設定" action={() => settings('settings')}>
                <SlidersHorizontal />
              </IconButton>
            )}
          </div>
        </div>
        <div className="bottom">
          <div className="hints">
            {walk ? (
              <>
                <span>W A S D　移動</span>
                <span>Esc　解除鎖定</span>
              </>
            ) : (
              <>
                <span>
                  <Mouse />
                  {plan ? '拖曳平移' : '拖曳旋轉'}
                </span>
                <span>
                  <Move />
                  {plan ? '滾輪縮放' : '右鍵平移'}
                </span>
              </>
            )}
          </div>
          <div className={`rail floating ${walk ? 'locations' : ''}`}>
            {walk
              ? spots.map(({ name }, i) => (
                  <button key={i} aria-pressed={i === spot} onClick={() => go(i)}>
                    <MapPin />
                    {name}
                  </button>
                ))
              : previews.map((i) => (
                  <button
                    key={i}
                    style={
                      {
                        '--picture': `url("${new URL(`${version === 2 ? 'v2/' : ''}view${i + 1}.webp`, document.baseURI).href}")`,
                      } as CSSProperties
                    }
                    aria-pressed={index === i}
                    onClick={() => choose(i)}
                  >
                    <span>{i < 0 ? '全室' : rooms[i].name}</span>
                  </button>
                ))}
          </div>
          {!walk && (
            <button className="enter" onClick={() => change('walk')}>
              <Footprints />
              進入看房
              <ArrowUpRight />
            </button>
          )}
        </div>
        {panel && (
          <button type="button" className="scrim" aria-label="關閉面板" onClick={() => setPanel(null)} />
        )}
        {panel && (
          <aside className="floating">
            <div className="panelhead">
              <div>
                <div className="overline">NORDIC HOME</div>
                <h2>
                  {panel === 'guide'
                    ? '操作說明'
                    : panel === 'settings'
                      ? '觀看設定'
                      : panel === 'data'
                        ? '設計資料'
                        : item?.name}
                </h2>
              </div>
              <IconButton label="關閉" action={() => setPanel(null)}>
                <X />
              </IconButton>
            </div>
            {panel === 'data' && (
              <>
                <div className="tabs">
                  {pages.map((t, i) => (
                    <button key={t} aria-pressed={i === tab} onClick={() => setTab(i)}>
                      {t}
                    </button>
                  ))}
                </div>
                {tab === 0 && (
                  <>
                    {furniture.map((f) => (
                      <button key={f.name} className="row" onClick={() => select(f)}>
                        {f.name}
                        <small>{size(f).join(' × ')}</small>
                        <ChevronRight />
                      </button>
                    ))}
                    <Products kind="light" />
                  </>
                )}
                {tab === 1 && (
                  <>
                    <p>淨寬單位 mm，25 mm 網格的保守估算。橘色為低於目標或有使用限制。</p>
                    {flow.map((r) => (
                      <div className={'row ' + (r.width < r.target ? 'warn' : '')} key={r.name}>
                        {r.name}
                        <small>
                          {r.width} / {r.target}
                        </small>
                      </div>
                    ))}
                    <h3>操作淨空</h3>
                    {checks.usage.map((t) => (
                      <p className="warn" key={t}>
                        {t}
                      </p>
                    ))}
                    {version !== 2 ? (
                      <>
                        <p className="warn">
                          四張餐椅拉出 350 mm 後，玄關至客廳只剩約 585 mm。需要通行時先收椅。
                        </p>
                        <p>
                          主臥採滑門、分次取衣。A 房床頭櫃建議改壁掛層板，窗側只餘 120
                          mm，無法步行至窗；須從床側操作窗簾或加裝遙控。
                        </p>
                        <p>
                          大門圖示寬 1100，琴深 750，直進名義餘 350。空屋試算可轉入；琴北端與玻璃拉門僅差
                          25，四周加 50 保護時找不到路徑。建議先搬琴再裝拉門，外廊、電梯與門框需複測。
                        </p>
                      </>
                    ) : (
                      <>
                        <p>
                          餐桌改靠餐廳東側，西側留出約 1076 mm 的玄關通道。四張餐椅後拉 350 mm
                          時，這條通道寬度不變。
                        </p>
                        <p>
                          三間臥室各有一床、一座衣櫃和一張 1050 × 500 mm 書桌。主臥由西側門廳進入，書桌在西北角。A
                          房西牆設 1750 × 550 mm 滑門衣櫃，床改南北向靠東窗，書桌置南牆中段（桌東側櫃兼床頭檯面）。B
                          房書桌靠南窗。
                        </p>
                        <p className="warn">
                          主臥衣櫃前約 620 mm（低於 900 mm 目標），建議滑門或單人取衣。A
                          房西牆滑門衣櫃開門時門扇停於北段前約 30 mm（建議加門擋並關門取用北段）；門南側 835 mm
                          櫃段可直接拉開，關門後全寬 1750 mm 享 1110 mm 櫃前淨空，惟床靠東窗（距牆 125
                          mm）須從床尾或床側操作窗簾。B 房書椅拉出後距床約 45 mm，請由側邊入座。
                        </p>
                        <p>
                          沙發靠客廳東牆、電視靠西牆，觀看距離約 2 m。琴仍靠西南牆，搬運前複測門框及外廊。
                        </p>
                      </>
                    )}
                    <button
                      className="primary"
                      onClick={() => {
                        change('plan')
                        choose(-1)
                        setPaths(true)
                      }}
                    >
                      在平面圖檢視 <Route />
                    </button>
                    <h3>配置比較 · Version 1 / Version 2</h3>
                    <div className="row">
                      玄關至客廳 · 收椅<small>925 / 1076</small>
                    </div>
                    <div className="row">
                      玄關至客廳 · 四椅拉出<small>585 / 1076</small>
                    </div>
                    <div className="row">
                      客廳至琴區<small>1115 / 791</small>
                    </div>
                    <div className="row">
                      A 房衣櫃寬度<small>1280 / 1750</small>
                    </div>
                    <div className="row">
                      A 房衣櫃前淨空（關門）<small>630 / 1110</small>
                    </div>
                    <div className="row">
                      A 房床側至衣櫃<small>641 / 895</small>
                    </div>
                  </>
                )}
                {tab === 2 && (
                  <>
                    <h3>LED 排燈 · 夜間估算</h3>
                    {(version === 2 ? secondLightingSummary : lightingSummary).map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                    <p>
                      依廣角 80°、譜燈 26°、維護係數 0.85
                      及一次漫反射估算。非現場量測，畫面亮度不代表實際照度。
                    </p>
                    <p>新北中和，北向依原圖。冬至日照為幾何情境，未納入鄰棟及天氣遮蔽。</p>
                    <Products kind="light" />
                  </>
                )}
                {tab === 3 && (
                  <>
                    <h3>原圖與屋主資料</h3>
                    <p>
                      依 PDF 01 的設施、02 與 JPG 的隔間；圖面 cm 轉 mm，北向朝上。樓層高 3200，客廳淨寬
                      3025，兩間單人房各 2725 × 2412.5。
                    </p>
                    <h3>交叉推算</h3>
                    <p>內牆依尺寸鏈定位，柱位、開口與設備依圖比對。面積依各空間矩形估算，非權狀坪數。</p>
                    <h3>暫定值</h3>
                    <p>
                      以 CH 3000 暫代全室淨高，門高 2150、窗台 880、窗頂
                      2400。窗扇、窗簾、櫃體與家具外徑仍需現場複核。
                    </p>
                  </>
                )}
              </>
            )}
            {panel === 'item' && item && (
              <>
                <p className="spec">
                  {size(item).join(' × ')} <small>mm</small>
                </p>
                <p>
                  模型外徑 · 寬 × 深 × 高<br />
                  {reference(item)}
                </p>
                <h3>使用空間</h3>
                <p>
                  {item.kind === 'desk'
                    ? '先拉開書椅，再開抽屜。暫估抽屜伸出 250 mm，實際行程請現場確認。'
                    : item.use
                      ? `${item.use < 0 ? '椅後拉出' : '正面預留'} ${Math.abs(item.use)} mm`
                      : '固定配置，另核對安裝與維修淨空。'}
                </p>
                {checks.usage
                  .filter((s) => s.startsWith(item.name))
                  .map((s) => (
                    <p className="warn" key={s}>
                      {s}
                    </p>
                  ))}
                {item.kind === 'piano' && (
                  <p>採屋主尺寸，背牆留 100 mm。型號未確認，非 U1。南窗加遮光簾，避開冷氣直吹並監控濕度。</p>
                )}
                <Products kind={item.kind === 'studyChair' ? 'chair' : item.kind} />
                <button
                  className="primary"
                  onClick={() => {
                    setPanel('data')
                    setTab(0)
                  }}
                >
                  全部家具 <Armchair />
                </button>
              </>
            )}
            {panel === 'settings' && (
              <>
                <h3>站姿視線高度 · {height} cm</h3>
                <input
                  aria-label="視線高度"
                  type="range"
                  min={135}
                  max={185}
                  value={height}
                  onChange={(e) => {
                    setHeight(+e.target.value)
                    engine.current?.height(+e.target.value * 10)
                  }}
                />
                <h3>渲染品質</h3>
                {['流暢 · 簡化材質', '平衡 · 標準陰影', '精細 · 高解析陰影'].map((s, i) => (
                  <button
                    className="row"
                    key={i}
                    onClick={() => {
                      engine.current?.setQuality(i)
                      setQuality(i)
                    }}
                  >
                    {s}
                    {quality === i && <Check />}
                  </button>
                ))}
                <p>坐姿與躺姿使用各自的視線高度。移動時會先回到座位旁站立。</p>
              </>
            )}
            {panel === 'guide' && (
              <>
                <h3>家具配置版本</h3>
                <p>
                  Version 1 是原配置，Version 2 讓出玄關通道，三間臥室都有床、衣櫃和書桌。Version 3
                  沿用原配置，改成直式的作品閱讀頁。坐姿會跟著家具移動；若站立位置被新家具占用，會回到所選視點。
                </p>
                <h3>平面圖</h3>
                <p>拖曳平移，滾輪或雙指縮放。右側尺規與路徑可切換尺寸、淨寬和操作區域。</p>
                <h3>立體鳥瞰</h3>
                <p>拖曳旋轉、右鍵或雙指平移，滾輪縮放。點選家具查看規格。底部可切換房間。</p>
                <h3>沉浸看房</h3>
                <p>
                  點擊畫面鎖定滑鼠，Esc 解除。W A S D 移動，Shift
                  加速，方向鍵轉向。手機可拖曳環視，左下搖桿移動。
                </p>
                <p>切換底部位置可體驗不同坐姿，開始行走時會自動起身。</p>
              </>
            )}
          </aside>
        )}
      </main>
      {version === 3 && <EditionStory index={index} onRoom={showRoom} onWalk={enterHome} />}
    </div>
  )
}
function Products({ kind }: { kind: string }) {
  return (
    <>
      <h3>{kind === 'light' ? '輔助立燈參考 · 非排燈規格' : '市售規格參考'}</h3>
      <p>
        {catalog[kind]
          ? '以下為選型比較，尺寸不一定與模型相同，庫存請洽通路。'
          : '依平面圖或設計暫定，商品未查證。'}
      </p>
      {catalog[kind]?.map((p) => (
        <a className="product" href={p.url} rel="noreferrer" target="_blank" key={p.name}>
          <ExternalLink />
          {p.name}
          <small>{p.size}</small>
          {p.note && <small>{p.note}</small>}
        </a>
      ))}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
