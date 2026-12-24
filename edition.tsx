import { area, rooms } from './home'
import type { Version } from './designs'

const versions = [1, 2, 3] as const
function picture(index: number) {
  return new URL(`v3/view${index + 1}.webp`, document.baseURI).href
}

export function EditionIntro({
  version,
  onVersion,
}: {
  version: Version
  onVersion: (next: Version) => void
}) {
  return (
    <div className="edition-intro">
      <p className="crumb">導覽　／　住宅</p>
      <h1 className="edition-title">北歐之家</h1>
      <div className="versions" role="group" aria-label="導覽版本">
        {versions.map((v) => (
          <button key={v} type="button" onClick={() => onVersion(v)} aria-pressed={version === v}>
            Version {v}
          </button>
        ))}
      </div>
    </div>
  )
}

export function EditionStory({
  index,
  onRoom,
  onWalk,
}: {
  index: number
  onRoom: (room: number) => void
  onWalk: () => void
}) {
  const meters = rooms.reduce((sum, _, i) => sum + area(i), 0)
  const ping = meters / 3.3058
  const facts = [
    ['項目名稱', '北歐之家'],
    ['家具配置', 'Version 1 原配置'],
    ['座落推算', '新北市中和'],
    ['室內地坪', `約 ${ping.toFixed(1)} 坪`],
    ['設計風格', '北歐日常'],
    ['空間格局', '3 房 2 廳 2 衛'],
    ['居住成員', '4 人'],
    ['樓高', '3200 mm'],
  ]
  const shots = [
    { room: -1, label: '全室總覽' },
    ...rooms.slice(0, 5).map((room, i) => ({
      room: i,
      label: `${room.name} · 約 ${(area(i) / 3.3058).toFixed(1)} 坪`,
    })),
  ]
  return (
    <section className="edition-body">
      <div className="edition-facts">
        <dl>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="fine">
          中和只用於日照試算，不是門牌。室內地坪把各空間的地面矩形加總，約 {meters.toFixed(1)}{' '}
          m²，不是權狀或可售坪數。
        </p>
        <button className="edition-cta" type="button" onClick={onWalk}>
          走進空間
        </button>
      </div>
      <div className="edition-story">
        <p className="lead">玄關在西北角。往裡走是餐廳和客廳，東側三間臥室順著南向的光排開。</p>
        <p>
          這份模型依原圖隔間重建，單位是毫米。原點放在西北玄關的內角，向東為橫軸、向南為縱軸。樓高
          3200，淨高先用圖上的 CH 3000，門高 2150，窗台約 880、窗頂約 2400。柱位和開口是對圖定位，還沒有現場複測。
        </p>
        <p>
          餐桌橫在玄關進客廳的路上。四張餐椅各拉出 350 mm 之後，這條路大約只剩 585
          mm，要通過就先把椅子推進去。客廳南窗前面是直立琴，琴深 750，背牆留 100
          mm。南向光直接落到琴上，適合加遮光，也要避開冷氣直吹。型號還沒有核對，畫面用的是屋主給的外徑。
        </p>
        <p>
          主臥留著雙人床和床尾衣櫃。A、B 兩間單人房的內寬各 2725 mm、內深 2412.5 mm。原配置裡，A
          房靠窗只剩大約 120 mm，人走不過去，窗簾要從床邊操作。B
          房的衣櫃側板同時托著電視和薄層板，承重還要再確認。
        </p>
        <p>
          上面的畫面可以轉、可以拉近，也可以走進去。下面六張是同一套模型的房間截圖，點一張，視角會回到那個空間。點家具時看到的是模型外徑和選型對照，不是施工尺寸。
        </p>
        <div className="edition-gallery">
          {shots.map((shot) => (
            <button
              key={shot.room}
              type="button"
              aria-pressed={index === shot.room}
              onClick={() => onRoom(shot.room)}
            >
              <img alt="" src={picture(shot.room)} />
              <span>{shot.label}</span>
            </button>
          ))}
        </div>
        <button className="edition-back" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          回到頁首
        </button>
      </div>
    </section>
  )
}
