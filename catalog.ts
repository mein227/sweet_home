const ikea = 'https://www.ikea.com.tw/zh/products'
const uSeries =
  'https://tw.yamaha.com/zh/musical-instruments/pianos/products/upright-pianos/u-series/specs.html'

// 寬 × 深 × 高（mm）；尺寸基準、選配與未公布項目見 PRODUCTS.md。
export const catalog: Record<string, { name: string; size: string; url: string; note?: string }[]> = {
  sofa: [
    {
      name: 'IKEA GLOSTAD 三人座沙發',
      size: '1710 × 780 × 680 mm',
      url: `${ikea}/sofas/sofas/glostad-art-30595933`,
      note: '高度取椅背高；座寬 1640、座高 410 mm。',
    },
    {
      name: 'IKEA EKTORP 三人座沙發',
      size: '2180 × 880 × 880 mm',
      url: `${ikea}/sofas/sofas/ektorp-spr-19508999`,
      note: '高度含靠墊；座深 490、座高 450 mm。',
    },
    {
      name: 'IKEA KIVIK 三人座沙發',
      size: '2280 × 950 × 830 mm',
      url: `${ikea}/sofas/sofas/kivik-spr-59440592`,
      note: '直排款，座深 600、座高 450 mm。',
    },
  ],
  armchair: [
    {
      name: 'IKEA EKENÄSET 扶手椅',
      size: '650 × 740 × 750 mm',
      url: `${ikea}/armchairs-footstool-and-sofa-tables/armchairs/ekenaset-art-10624347`,
      note: '座高 440 mm。',
    },
    {
      name: 'IKEA POÄNG 扶手椅',
      size: '680 × 830 × 1000 mm',
      url: `${ikea}/armchairs-footstool-and-sofa-tables/armchairs/poang-spr-19240788`,
      note: '座高 400 mm，背後需保留活動空間。',
    },
    {
      name: 'IKEA STRANDMON 扶手椅',
      size: '820 × 960 × 1010 mm',
      url: `${ikea}/armchairs-footstool-and-sofa-tables/armchairs/strandmon-art-30359827`,
      note: '座高 450 mm。',
    },
  ],
  table: [
    {
      name: 'IKEA SANDSBERG 四人餐桌',
      size: '1100 × 670 × 750 mm',
      url: `${ikea}/dining-tables/tables/sandsberg-spr-09420394`,
    },
    {
      name: 'IKEA PINNTORP 四人餐桌',
      size: '1250 × 750 × 750 mm',
      url: `${ikea}/dining-tables/tables/pinntorp-art-10529468`,
    },
    {
      name: 'IKEA LISABO 四人餐桌',
      size: '1400 × 780 × 740 mm',
      url: `${ikea}/dining-tables/tables/lisabo-art-80365717`,
    },
  ],
  desk: [
    {
      name: 'IKEA MICKE 書桌',
      size: '1050 × 500 × 750 mm',
      url: `${ikea}/home-workspace/home-desks/micke-art-80354276`,
      note: '兩房採此款外徑，抽屜與側櫃為示意。',
    },
    {
      name: 'IKEA MICKE 小書桌',
      size: '730 × 500 × 750 mm',
      url: `${ikea}/home-workspace/home-desks/micke-art-00488883`,
    },
    {
      name: 'IKEA TORALD 書桌',
      size: '650 × 400 × 750 mm',
      url: `${ikea}/home-workspace/home-desks/torald-art-70493956`,
    },
  ],
  chair: [
    {
      name: 'IKEA SANDSBERG 餐椅',
      size: '390 × 470 × 770 mm',
      url: `${ikea}/dining-seating/non-upholstered-chairs/sandsberg-art-00605429`,
      note: '座高 450 mm。',
    },
    {
      name: 'IKEA PINNTORP 餐椅',
      size: '420 × 490 × 900 mm',
      url: `${ikea}/dining-seating/non-upholstered-chairs/pinntorp-art-80590481`,
      note: '座高 450 mm。',
    },
    {
      name: 'IKEA LISABO 餐椅',
      size: '460 × 510 × 800 mm',
      url: `${ikea}/dining-seating/non-upholstered-chairs/lisabo-art-10457230`,
      note: '座高 450 mm。',
    },
  ],
  bed: [
    {
      name: 'IKEA SLATTUM 單人軟墊式床框',
      size: '940 × 2060 × 850 mm',
      url: `${ikea}/beds/bed-with-upholstered-headboard/slattum-art-60571252`,
      note: '適用 900 × 2000 mm 床墊。',
    },
    {
      name: 'IKEA TARVA / LURÖY 單人床框',
      size: '980 × 2090 × 920 mm',
      url: `${ikea}/beds/bed-frames/tarva-spr-69198471`,
      note: '適用 900 × 2000 mm 床墊。',
    },
    {
      name: 'IKEA TARVA / LURÖY 單人加大床框',
      size: '1280 × 2090 × 920 mm',
      url: `${ikea}/beds/bed-frames/tarva-spr-19198478`,
      note: '適用 1200 × 2000 mm 床墊。',
    },
  ],
  double: [
    {
      name: 'IKEA SLATTUM 雙人軟墊式床框',
      size: '1540 × 2060 × 850 mm',
      url: `${ikea}/beds/bed-with-upholstered-headboard/slattum-art-80571246`,
      note: '適用 1500 × 2000 mm 床墊。',
    },
    {
      name: 'IKEA TARVA / LURÖY 雙人床框',
      size: '1600 × 2090 × 920 mm',
      url: `${ikea}/beds/bed-frames/tarva-spr-09198515`,
      note: '適用 1500 × 2000 mm 床墊。',
    },
    {
      name: 'IKEA MALM / LURÖY 高床框附四收納盒',
      size: '1960 × 2090 × 1000 mm',
      url: `${ikea}/beds/bed-frames/malm-spr-19199779`,
      note: '適用 1800 × 2000 mm 床墊；兩側另留拉出收納盒的空間。',
    },
  ],
  nightstand: [
    {
      name: 'IKEA KNARREVIK 床邊桌',
      size: '370 × 280 × 450 mm',
      url: `${ikea}/chests-and-other-furniture/bedside-tables/knarrevik-art-80576319`,
    },
    {
      name: 'IKEA BRIMNES 床邊桌',
      size: '390 × 410 × 530 mm',
      url: `${ikea}/chests-and-other-furniture/bedside-tables/brimnes-art-00354063`,
    },
    {
      name: 'IKEA HAUGA 床邊桌',
      size: '396 × 355 × 625 mm',
      url: `${ikea}/chests-and-other-furniture/bedside-tables/hauga-art-80488964`,
    },
  ],
  wardrobe: [
    {
      name: 'IKEA PAX/ÅHEIM 單門衣櫃',
      size: '500 × 600 × 2012 mm',
      url: `${ikea}/wardrobes/system-wardrobes/pax-aheim-spr-99610040`,
      note: 'Version 2 臥室 A 西北角使用，須固定至牆面。',
    },
    {
      name: 'IKEA BRIMNES 雙門衣櫃',
      size: '780 × 500 × 1900 mm',
      url: `${ikea}/wardrobes/solitaire-wardrobes/brimnes-art-20400479`,
    },
    {
      name: 'IKEA KLEPPSTAD 雙門衣櫃',
      size: '794 × 550 × 1760 mm',
      url: `${ikea}/wardrobes/solitaire-wardrobes/kleppstad-art-10437237`,
    },
    {
      name: 'IKEA RAKKESTAD 三門衣櫃',
      size: '1170 × 550 × 1760 mm',
      url: `${ikea}/wardrobes/solitaire-wardrobes/rakkestad-art-30453764`,
    },
  ],
  tv: [
    {
      name: 'Xiaomi 智慧顯示器 A Pro 2026 43 型',
      size: '957 × 211 × 599 mm',
      url: 'https://www.mi.com/tw/product/xiaomi-tv-a-pro-43-2026/specs/',
      note: '含基座 6 kg；不含基座 957 × 72 × 563 mm。',
    },
    {
      name: 'Xiaomi 智慧顯示器 A Pro 2026 55 型',
      size: '1226 × 312 × 770 mm',
      url: 'https://www.mi.com/tw/product/xiaomi-tv-a-pro-55-2026/specs/',
      note: '含基座 9.2 kg；不含基座 1226 × 76 × 711 mm。',
    },
    {
      name: 'Xiaomi 智慧顯示器 A Pro 2026 65 型',
      size: '1445 × 391 × 900 mm',
      url: 'https://www.mi.com/tw/product/xiaomi-tv-a-pro-65-2026/specs/',
      note: '含基座 13 kg；不含基座 1445 × 75 × 833 mm。',
    },
  ],
  console: [
    {
      name: 'IKEA BRIMNES 120 電視櫃',
      size: '1200 × 410 × 530 mm',
      url: `${ikea}/media-furniture/tv-benches/brimnes-art-90337700`,
      note: '最大承重 30 kg，建議搭配 43 型。',
    },
    {
      name: 'IKEA BYÅS 電視櫃',
      size: '1600 × 420 × 450 mm',
      url: `${ikea}/media-furniture/tv-benches/byas-art-00352573`,
      note: '最大承重 50 kg，建議搭配 55 型。',
    },
    {
      name: 'IKEA BRIMNES 180 電視櫃',
      size: '1800 × 410 × 530 mm',
      url: `${ikea}/media-furniture/tv-benches/brimnes-art-50409893`,
      note: '最大承重 30 kg；搭配 65 型時須實測基座與走線。',
    },
  ],
  piano: [
    {
      name: 'Yamaha U1 直立鋼琴',
      size: '1530 × 620 × 1210 mm',
      url: uSeries,
      note: '228 kg。僅供比較，非屋主提供的 1530 × 750 × 1600 mm。',
    },
    {
      name: 'Yamaha U3 直立鋼琴',
      size: '1530 × 650 × 1310 mm',
      url: uSeries,
      note: '246 kg。僅供比較，非屋主琴體尺寸。',
    },
    {
      name: 'Kawai K-300 直立鋼琴',
      size: '1490 × 610 × 1220 mm',
      url: 'https://www.kawai.jp/product/k-300/',
      note: '227 kg。日本原廠規格，非屋主琴體尺寸。',
    },
  ],
  bench: [
    {
      name: 'Yamaha No.500 演奏會鋼琴椅',
      size: '660 × 372 × 406–560 mm',
      url: 'https://tw.yamaha.com/zh/musical-instruments/pianos/products/accessories/no500/specs.html',
      note: '可調高；座面深 350 mm，外深 372 mm。',
    },
    {
      name: 'Yamaha BC-205 可調式琴椅',
      size: '554 × 300 × 480–560 mm',
      url: 'https://uk.yamaha.com/en/musical-instruments/pianos/products/accessories/bc-205/specs.html',
      note: '英國原廠規格，台灣供貨未查證。',
    },
    {
      name: 'Yamaha BC-108 固定式琴椅',
      size: '595 × 295 × 500 mm',
      url: 'https://uk.yamaha.com/en/musical-instruments/pianos/products/accessories/bc-108/specs.html',
      note: '不可調高；英國原廠規格，台灣供貨未查證。',
    },
  ],
  curtain: [
    {
      name: 'IKEA MAJGULL 高度遮光窗簾',
      size: '1450 × 未標示 × 2500 mm',
      url: `${ikea}/window-solutions/curtains-and-window-panels/majgull-art-10346751`,
      note: '單片平鋪尺寸，兩件裝；安裝深度依軌道及摺量而定。',
    },
    {
      name: 'IKEA BENGTA 遮光窗簾',
      size: '2100 × 未標示 × 2500 mm',
      url: `${ikea}/window-solutions/curtains-and-window-panels/bengta-art-20602161`,
      note: '單片平鋪尺寸，一件裝；安裝深度須實測。',
    },
    {
      name: 'IKEA RITVA 窗簾附布腰',
      size: '1450 × 未標示 × 1780 mm',
      url: `${ikea}/window-solutions/curtains-and-window-panels/ritva-art-10633771`,
      note: '單片平鋪尺寸，兩件裝；安裝深度須實測。',
    },
  ],
  light: [
    {
      name: 'IKEA TÅGARP 落地燈',
      size: '240 × 240 × 1800 mm',
      url: `${ikea}/luminaires/floor-lamps/tagarp-art-00464047`,
      note: '寬深取燈罩直徑；底座直徑 210 mm。',
    },
    {
      name: 'IKEA ÅRSTID 落地燈',
      size: '360 × 360 × 1550 mm',
      url: `${ikea}/luminaires/floor-lamps/arstid-art-30321325`,
      note: '寬深取燈罩直徑；底座直徑 280 mm。',
    },
    {
      name: 'IKEA VIDJA 落地燈',
      size: '190 × 190 × 1380 mm',
      url: `${ikea}/luminaires/floor-lamps/vidja-art-40309200`,
      note: '寬深僅取燈罩直徑，底座尺寸未查證。',
    },
  ],
}
