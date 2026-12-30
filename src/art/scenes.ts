import type { DayInfo } from '../lib/day'
import type { HolidayArt } from '../lib/holidays'
import * as d from './draw'
import { between, pick, type Rng } from './draw'

interface Ctx {
  id: string
  r: Rng
  info: DayInfo
  night: boolean
}

type Scene = (c: Ctx) => string

const season = (m: number) => (m >= 6 && m <= 10 ? 'rain' : m === 4 || m === 5 ? 'hot' : 'cool')

/** Sun by day, the real moon phase by night. */
function sky(c: Ctx, cx: number, cy: number, rad: number, horizon: number): string {
  if (c.night) {
    return d.nightSky(c.id, horizon) + d.stars(c.r, 14, horizon - 20) + d.moon(c.id, cx, cy, rad * .72, c.info.phase)
  }
  return d.sun(cx, cy, rad)
}

function weather(c: Ctx, horizon: number): string {
  const s = season(c.info.m)
  let out = ''
  if (s === 'rain' && !c.night) {
    out += d.cloud(between(c.r, 10, 60), between(c.r, 30, 60), between(c.r, .9, 1.3))
    out += d.cloud(between(c.r, 110, 160), between(c.r, 20, 70), between(c.r, .7, 1.1))
    if (c.r() < .5) out += d.rain(c.r, 70, horizon)
  } else if (!c.night && c.r() < .6) {
    out += d.birds(c.r, 5, between(c.r, 40, 160), between(c.r, 30, 70))
  }
  return out
}

// ── everyday scenes ────────────────────────────────────────────────────────

const angkorDawn: Scene = (c) => {
  const hz = 172
  const sx = between(c.r, 70, 130)
  return [
    sky(c, sx, 92, 46, hz),
    weather(c, hz),
    d.angkor(100, hz, between(c.r, .95, 1.15)),
    d.sugarPalm(c.r, 18, hz + 4, 92), d.sugarPalm(c.r, 182, hz + 4, 80),
    c.r() < .5 ? d.sugarPalm(c.r, 36, hz + 6, 64) : '',
    `<rect y="${hz}" width="200" height="68" class="p"/>`,
    d.water(c.r, hz, 240),
    `<g transform="translate(0 ${hz * 2}) scale(1 -1)" opacity=".35">${d.angkor(100, hz, 1, 'i')}</g>`,
  ].join('')
}

const ricefields: Scene = (c) => {
  const hz = 158
  const palms = Array.from({ length: 2 + Math.floor(c.r() * 3) }, () => {
    const x = between(c.r, 14, 186)
    return d.sugarPalm(c.r, x, hz + between(c.r, 0, 8), between(c.r, 70, 110))
  }).join('')
  return [
    sky(c, between(c.r, 50, 150), 84, 40, hz),
    weather(c, hz),
    d.paddies(c.id, hz),
    `<path d="M0 ${hz}H200" class="si" stroke-width="1"/>`,
    palms,
    c.r() < .5 ? d.ox(between(c.r, 30, 130), 222, .9, c.r() < .5) : d.person(between(c.r, 40, 160), 214, 1.3),
  ].join('')
}

const lotusPond: Scene = (c) => {
  const hz = 120
  let leaves = ''
  for (let k = 0; k < 5; k++) {
    leaves += d.lotusLeaf(c.id, between(c.r, 10, 190), between(c.r, 150, 230), between(c.r, 16, 28), between(c.r, 5, 9))
  }
  const fx = between(c.r, 50, 150)
  return [
    sky(c, between(c.r, 40, 160), 60, 34, hz),
    `<rect y="${hz}" width="200" height="120" class="p"/>`,
    d.water(c.r, hz, 240),
    leaves,
    d.stem(fx, 236, fx, 190, 4),
    d.lotusFlower(fx, 190, 1.6),
    d.stem(fx + 40, 236, fx + 36, 176, -6), d.lotusBud(fx + 36, 178, 1.2),
    d.stem(fx - 42, 236, fx - 38, 186, 6), d.lotusBud(fx - 38, 188, .9, 'p si'),
  ].join('')
}

const tonleSap: Scene = (c) => {
  const hz = 176
  let houses = ''
  let x = between(c.r, 6, 20)
  while (x < 200) {
    if (x < 70 || x > 130 || c.r() < .3) houses += d.stiltHouse(x, hz, between(c.r, 16, 24))
    x += between(c.r, 26, 40)
  }
  return [
    sky(c, between(c.r, 60, 140), 86, 42, hz),
    weather(c, hz),
    houses,
    `<rect y="${hz}" width="200" height="64" class="p"/>`,
    d.water(c.r, hz, 240),
    d.fishingBoat(between(c.r, 50, 120), 214, 1.2),
  ].join('')
}

const kiteSeason: Scene = (c) => {
  const hz = 196
  const kx = between(c.r, 60, 150), ky = between(c.r, 60, 90)
  const px = between(c.r, 20, 60)
  return [
    d.sun(between(c.r, 30, 170), between(c.r, 40, 70), 22, 'p si'),
    d.cloud(between(c.r, 0, 50), 120, 1.1), d.cloud(between(c.r, 120, 170), 150, .8),
    d.kite(kx, ky, 1.5),
    d.line([[kx, ky + 26], [kx - 20, ky + 80], [px + 2, hz - 16]], 'si', .5),
    d.ground(c.id, hz, 'ht'),
    `<path d="M0 ${hz}H200" class="si" stroke-width="1"/>`,
    d.person(px, hz, 1.2),
    d.sugarPalm(c.r, 176, hz, 72),
  ].join('')
}

const pagoda: Scene = (c) => {
  const hz = 196
  return [
    sky(c, between(c.r, 40, 160), 64, 36, hz),
    weather(c, hz),
    d.coconut(c.r, 22, hz, 96),
    d.vihear(100, hz, 130),
    d.stupa(178, hz, 60),
    d.ground(c.id, hz + 4, 'hatch'),
    d.person(56, hz + 4, 1, 'r'), d.person(64, hz + 4, 1, 'r'),
  ].join('')
}

const elephants: Scene = (c) => {
  const hz = 190
  return [
    sky(c, between(c.r, 50, 150), 80, 44, hz),
    weather(c, hz),
    prasatsFar(c, hz),
    d.ground(c.id, hz, 'ht'),
    d.elephant(between(c.r, 20, 50), hz + 26, 1.25),
    c.r() < .6 ? d.elephant(between(c.r, 110, 140), hz + 20, .9) : '',
  ].join('')
}

function prasatsFar(c: Ctx, hz: number): string {
  return d.prasat(between(c.r, 140, 180), hz, 16, 46, 'i') + d.prasat(between(c.r, 110, 130), hz, 12, 34, 'i')
}

const dolphins: Scene = (c) => {
  const hz = 150
  return [
    sky(c, between(c.r, 40, 160), 70, 36, hz),
    weather(c, hz),
    `<path d="M0 ${hz}Q50 ${hz - 10} 100 ${hz - 4}T200 ${hz - 8}V${hz}Z" class="i"/>`,
    `<rect y="${hz}" width="200" height="90" class="p"/>`,
    d.water(c.r, hz, 240),
    d.dolphin(between(c.r, 30, 70), 190, 1.6),
    c.r() < .7 ? d.dolphin(between(c.r, 110, 150), 206, 1.2, true) : '',
  ].join('')
}

const rumdulBranch: Scene = (c) => {
  let out = d.sun(between(c.r, 120, 170), between(c.r, 50, 80), 40)
  out += `<path d="M-4 220Q60 170 120 150T210 90" fill="none" class="si" stroke-width="2.2"/>`
  for (let k = 0; k < 9; k++) {
    const t = k / 8
    const x = -4 + t * 214, y = 220 - t * 130 + Math.sin(t * 6) * 6
    out += d.leaf(x, y, between(c.r, 22, 32), between(c.r, 200, 340))
  }
  for (let k = 0; k < 6; k++) {
    out += d.rumdul(between(c.r, 20, 180), between(c.r, 100, 200), between(c.r, 1.2, 1.8))
  }
  return out
}

const EVERYDAY: Record<'cool' | 'hot' | 'rain', Scene[]> = {
  cool: [angkorDawn, ricefields, kiteSeason, kiteSeason, pagoda, elephants, lotusPond, tonleSap],
  hot: [angkorDawn, ricefields, pagoda, elephants, rumdulBranch, lotusPond, dolphins],
  rain: [ricefields, ricefields, lotusPond, tonleSap, dolphins, pagoda, angkorDawn],
}

// ── holiday scenes ─────────────────────────────────────────────────────────

const HOLIDAY: Record<HolidayArt, Scene> = {
  fireworks: (c) => {
    const hz = 186
    return [
      d.nightSky(c.id, hz),
      d.fireworks(60, 60, 30, 18), d.fireworks(150, 44, 22, 14, 'p'), d.fireworks(130, 104, 18, 12),
      d.angkor(100, hz, 1.05),
      `<rect y="${hz}" width="200" height="54" class="p"/>`, d.water(c.r, hz, 240),
    ].join('')
  },
  victory: (c) => {
    const hz = 196
    return [
      d.sunRays(100, hz, 30, 260, 18, 'r'),
      d.sun(100, hz, 34, 'r'),
      d.ground(c.id, hz, 'solid'),
      d.lotusBud(40, hz - 2, 1.6, 'p si'), d.lotusBud(160, hz - 2, 1.6, 'p si'),
      d.lotusFlower(100, hz + 2, 1.5, 'p si'),
    ].join('')
  },
  rumdul: (c) => rumdulBranch(c) + d.rumdul(100, 120, 3),
  newyear: (c) => {
    const hz = 186
    const day = c.info.holidays.find((h) => h.art === 'newyear')?.part?.index ?? 1
    let flags = ''
    for (let k = 0; k < 9; k++) {
      const x = 20 + k * 20
      flags += `<path d="M${x} 150L${x + 8} 146L${x + 8} 158Z" class="${pick(c.r, ['r', 'b', 'g'])}"/>`
    }
    const sand = day === 2
      ? d.stupa(100, hz, 86, 'i') + `<path d="M40 ${hz}L100 ${hz - 30}L160 ${hz}Z" ${d.fill(c.id, 'ht')}/>`
      : d.angkor(100, hz, 1)
    return [
      d.sunRays(100, 84, 40, 200, 24, 'r'),
      d.sun(100, 84, 36, 'r'),
      d.line([[0, 140], [100, 152], [200, 140]], 'si', .6),
      flags,
      sand,
      `<rect y="${hz}" width="200" height="54" class="p"/>`, d.water(c.r, hz, 240),
    ].join('')
  },
  labour: (c) => {
    const hz = 200
    let sheaf = ''
    for (let k = -5; k <= 5; k++) sheaf += d.line([[100, 220], [100 + k * 8, 140 - Math.abs(k) * 4]], 'si', 1.2)
    let grains = ''
    for (let k = -5; k <= 5; k++) grains += d.leaf(100 + k * 8, 140 - Math.abs(k) * 4, 12, -90 + k * 8, 'g')
    return [
      d.sunRays(100, 110, 40, 200, 20, 'r'), d.sun(100, 110, 42, 'r'),
      d.ground(c.id, hz, 'hatch'),
      sheaf, grains,
      `<rect x="88" y="178" width="24" height="6" class="r"/>`,
    ].join('')
  },
  visak: (c) => {
    const hz = 190
    let candles = ''
    for (let k = 0; k < 7; k++) candles += d.candle(30 + k * 23, hz + 30, 14)
    return [
      d.nightSky(c.id, hz), d.stars(c.r, 18, 150),
      d.moon(c.id, 100, 70, 34, .5),
      d.bodhiLeaf(30, 60, 1, 'g'),
      d.stupa(100, hz, 110),
      d.ground(c.id, hz, 'hatch'),
      candles,
      d.lotusFlower(160, hz + 6, 1.1),
    ].join('')
  },
  plough: (c) => {
    const hz = 170
    return [
      d.sun(140, 70, 38),
      d.paddies(c.id, hz),
      d.chhatra(160, hz + 40, 90),
      d.ox(28, hz + 52, 1.2), d.ox(40, hz + 44, 1.1),
      d.line([[94, hz + 34], [116, hz + 50]], 'si', 1.6),
      d.person(124, hz + 54, 1.4),
    ].join('')
  },
  royal: (c) => {
    // four royal days a year; vary the light and the parasols so each is its own print
    const sy = between(c.r, 90, 130)
    const rays = pick(c.r, [24, 28, 32, 36])
    const pw = between(c.r, 100, 124)
    const flowers = Array.from({ length: 5 }, () => d.rumdul(between(c.r, 10, 190), between(c.r, 226, 236), .8)).join('')
    return [
      d.sunRays(100, sy, 50, 220, rays, 'g'),
      d.sun(100, sy, between(c.r, 40, 52), 'r'),
      d.chhatra(between(c.r, 26, 40), 230, between(c.r, 130, 160)), d.chhatra(between(c.r, 160, 174), 230, between(c.r, 130, 160)),
      d.palace(100, 222, pw),
      d.ground(c.id, 222, 'hatch'),
      flowers,
    ].join('')
  },
  constitution: (c) => [
    d.sun(100, 90, 50),
    d.palace(100, 200, 140),
    d.ground(c.id, 200, 'ht'),
    `<path d="M70 214H130V232H70Z" class="p si" stroke-width=".8"/><path d="M100 214V232M76 219H96M76 224H96M104 219H124M104 224H124" class="si" stroke-width=".5"/>`,
  ].join(''),
  pchumben: (c) => {
    const hz = 194
    let incense = ''
    for (let k = 0; k < 5; k++) incense += d.incense(140 + k * 5, hz + 24, 26, c.r)
    let balls = ''
    for (let k = 0; k < 7; k++) balls += `<circle cx="${40 + (k % 4) * 9 + (k > 3 ? 4 : 0)}" cy="${hz + 20 - (k > 3 ? 7 : 0)}" r="4.5" class="p si" stroke-width=".7"/>`
    return [
      d.nightSky(c.id, hz), d.stars(c.r, 12, 120),
      d.moon(c.id, 160, 52, 20, c.info.phase),
      d.vihear(92, hz, 120),
      d.ground(c.id, hz, 'hatch'),
      `<ellipse cx="56" cy="${hz + 26}" rx="26" ry="5" class="r"/>`, balls,
      incense, d.candle(122, hz + 26, 14), d.candle(178, hz + 26, 14),
    ].join('')
  },
  independence: (c) => [
    d.fireworks(44, 50, 26, 16), d.fireworks(160, 70, 22, 14, 'b'),
    `<rect x="0" y="204" width="200" height="8" class="b"/><rect x="0" y="212" width="200" height="14" class="r"/><rect x="0" y="226" width="200" height="14" class="b"/>`,
    d.independence(100, 204, 1.6),
  ].join(''),
  water: (c) => {
    const hz = 168
    let lights = ''
    for (let k = 0; k < 16; k++) lights += `<circle cx="${f1(between(c.r, 10, 190))}" cy="${f1(between(c.r, hz + 4, hz + 22))}" r="1.1" class="r"/>`
    return [
      d.nightSky(c.id, hz), d.stars(c.r, 10, 100),
      d.moon(c.id, 140, 56, 26, .5),
      d.fireworks(46, 60, 22, 16),
      `<rect y="${hz}" width="200" height="72" class="p"/>`, d.water(c.r, hz, 240),
      lights,
      d.racingBoat(96, 208, 130),
      d.racingBoat(110, 232, 90, 'r', 'i'),
    ].join('')
  },
  peace: (c) => [
    d.sun(100, 96, 56, 'r'),
    d.dove(60, 60, 2.4, 'p'),
    d.lotusLeaf(c.id, 60, 214, 40, 10), d.lotusLeaf(c.id, 150, 222, 34, 8),
    d.stem(100, 240, 100, 200, 3), d.lotusFlower(100, 200, 1.5, 'p si'),
  ].join(''),
  meak: (c) => {
    const hz = 190
    let candles = ''
    for (let k = 0; k < 5; k++) candles += d.candle(50 + k * 25, hz + 30, 16)
    return [
      d.nightSky(c.id, hz), d.stars(c.r, 14, 140),
      d.moon(c.id, 100, 70, 30, .5),
      d.vihear(100, hz, 120),
      d.ground(c.id, hz, 'hatch'),
      candles,
    ].join('')
  },
}

const f1 = (n: number) => Math.round(n * 10) / 10

export function sceneFor(info: DayInfo, id: string): string {
  const r = d.rng(info.n * 2654435761)
  const holiday = info.holidays[0]
  // Full moon and new moon nights are always night scenes, other days sometimes.
  const night = info.lunarDay === 15 || (info.sila && r() < .6) || r() < .18
  const c: Ctx = { id, r, info, night }
  const body = holiday ? HOLIDAY[holiday.art](c) : pick(r, EVERYDAY[season(info.m)])(c)
  return `${d.defs(id)}${body}`
}
