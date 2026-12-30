/**
 * Drawing primitives for the day artwork. Everything returns SVG markup in a
 * 200 × 240 box, coloured with classes (see .art in style.css):
 *   i = ink, r = vermilion, b = blue, g = gold, p = paper
 * plus halftone pattern fills made in defs().
 */

export type Rng = () => number

export function rng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const W = 200
export const H = 240
export const f = (n: number) => Math.round(n * 10) / 10
export const pick = <T>(r: Rng, list: readonly T[]): T => list[Math.floor(r() * list.length)]
export const between = (r: Rng, a: number, b: number) => a + r() * (b - a)

export function defs(id: string): string {
  return `<defs>
  <pattern id="${id}-ht" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.6" cy="1.6" r=".62" class="i"/></pattern>
  <pattern id="${id}-hd" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.3" cy="1.3" r="1" class="i"/></pattern>
  <pattern id="${id}-hr" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.5" cy="1.5" r=".8" class="r"/></pattern>
  <pattern id="${id}-hb" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="1.5" cy="1.5" r=".75" class="b"/></pattern>
  <pattern id="${id}-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="3" height=".7" class="i"/></pattern>
</defs>`
}

export const fill = (id: string, kind: 'ht' | 'hd' | 'hr' | 'hb' | 'hatch') => `fill="url(#${id}-${kind})"`

// ── sky ────────────────────────────────────────────────────────────────────

export function sun(cx: number, cy: number, r: number, cls = 'r'): string {
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" class="${cls}"/>`
}

export function sunRays(cx: number, cy: number, r0: number, r1: number, n: number, cls = 'r'): string {
  let d = ''
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2
    const a1 = a0 + Math.PI / n / 1.6
    d += `M${f(cx + Math.cos(a0) * r0)} ${f(cy + Math.sin(a0) * r0)}L${f(cx + Math.cos(a0) * r1)} ${f(cy + Math.sin(a0) * r1)}L${f(cx + Math.cos(a1) * r1)} ${f(cy + Math.sin(a1) * r1)}L${f(cx + Math.cos(a1) * r0)} ${f(cy + Math.sin(a1) * r0)}Z`
  }
  return `<path d="${d}" class="${cls}"/>`
}

/** Moon with the right phase. phase 0..1 (0.5 = full). */
export function moon(id: string, cx: number, cy: number, r: number, phase: number): string {
  const lit = 0.5 - Math.abs(phase - 0.5) // 0 new … 0.5 full
  const waxing = phase <= 0.5
  const k = Math.cos(lit * 2 * Math.PI) // 1 new, -1 full
  const rx = f(Math.abs(k) * r)
  const top = `${f(cx)} ${f(cy - r)}`
  const bottom = `${f(cx)} ${f(cy + r)}`
  // limb on the lit side, then back along the terminator
  const limbSweep = waxing ? 1 : 0
  const termSweep = k > 0 ? (waxing ? 0 : 1) : (waxing ? 1 : 0)
  const litPath = `M${top}A${f(r)} ${f(r)} 0 0 ${limbSweep} ${bottom}A${rx} ${f(r)} 0 0 ${termSweep} ${top}Z`
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + 1.4)}" class="p"/>
<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${fill(id, 'hd')}/>
${lit > 0.02 ? `<path d="${litPath}" class="p"/>` : ''}
<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" class="si" stroke-width=".8"/>`
}

export function nightSky(id: string, horizon: number): string {
  return `<rect width="${W}" height="${horizon}" ${fill(id, 'hd')}/>`
}

export function stars(r: Rng, n: number, maxY: number): string {
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = between(r, 6, W - 6), y = between(r, 6, maxY), z = between(r, 0.6, 1.4)
    s += `<path d="M${f(x)} ${f(y - z * 2)}L${f(x + z * .5)} ${f(y)}L${f(x)} ${f(y + z * 2)}L${f(x - z * .5)} ${f(y)}Z M${f(x - z * 2)} ${f(y)}L${f(x)} ${f(y - z * .5)}L${f(x + z * 2)} ${f(y)}L${f(x)} ${f(y + z * .5)}Z" class="p"/>`
  }
  return s
}

/** Scroll clouds in the style of woodblock prints. */
export function cloud(x: number, y: number, s: number, cls = 'p'): string {
  const bumps = [[0, 0, 7], [9, -5, 9], [21, -3, 8], [30, 1, 6]]
  const circles = bumps.map(([dx, dy, rr]) => `<circle cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" r="${f(rr * s)}"/>`).join('')
  return `<g class="${cls} si" stroke-width=".9">${circles}</g><rect x="${f(x - 8 * s)}" y="${f(y + 1 * s)}" width="${f(46 * s)}" height="${f(7 * s)}" class="${cls}"/><path d="M${f(x - 8 * s)} ${f(y + 1 * s)}H${f(x + 37 * s)}" class="si" stroke-width=".9"/>`
}

export function rain(r: Rng, n: number, maxY: number): string {
  let d = ''
  for (let i = 0; i < n; i++) {
    const x = between(r, -20, W), y = between(r, 0, maxY), l = between(r, 6, 14)
    d += `M${f(x)} ${f(y)}l${f(l * 0.35)} ${f(l)}`
  }
  return `<path d="${d}" class="si" stroke-width=".6" opacity=".7"/>`
}

export function birds(r: Rng, n: number, x0: number, y0: number): string {
  let d = ''
  for (let i = 0; i < n; i++) {
    const x = x0 + between(r, -28, 28), y = y0 + between(r, -14, 14), s = between(r, 1.6, 3)
    d += `M${f(x - s)} ${f(y - s * .5)}Q${f(x - s * .4)} ${f(y - s * .7)} ${f(x)} ${f(y)}Q${f(x + s * .4)} ${f(y - s * .7)} ${f(x + s)} ${f(y - s * .5)}`
  }
  return `<path d="${d}" fill="none" class="si" stroke-width=".8"/>`
}

export function fireworks(cx: number, cy: number, rad: number, n: number, cls = 'r'): string {
  let d = ''
  let dots = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    d += `M${f(cx + Math.cos(a) * rad * .25)} ${f(cy + Math.sin(a) * rad * .25)}L${f(cx + Math.cos(a) * rad)} ${f(cy + Math.sin(a) * rad)}`
    dots += `<circle cx="${f(cx + Math.cos(a) * rad * 1.15)}" cy="${f(cy + Math.sin(a) * rad * 1.15)}" r=".9" class="${cls}"/>`
  }
  return `<path d="${d}" class="s${cls}" stroke-width=".9"/>${dots}`
}

// ── land and water ─────────────────────────────────────────────────────────

export function ground(id: string, y: number, kind: 'ht' | 'hatch' | 'solid' = 'ht'): string {
  return kind === 'solid'
    ? `<rect y="${f(y)}" width="${W}" height="${f(H - y)}" class="i"/>`
    : `<rect y="${f(y)}" width="${W}" height="${f(H - y)}" ${fill(id, kind)}/>`
}

export function water(r: Rng, y0: number, y1: number, cls = 'si'): string {
  let d = ''
  for (let y = y0 + 3; y < y1; y += between(r, 3.5, 6)) {
    let x = between(r, -10, 10)
    while (x < W) {
      const l = between(r, 6, 22)
      d += `M${f(x)} ${f(y)}h${f(l)}`
      x += l + between(r, 4, 16)
    }
  }
  return `<path d="${d}" class="${cls}" stroke-width=".7"/>`
}

export function paddies(id: string, horizon: number): string {
  let d = ''
  const vx = W / 2
  for (let i = -6; i <= 6; i++) {
    d += `M${f(vx + i * 4)} ${f(horizon)}L${f(vx + i * 48)} ${H}`
  }
  let lines = ''
  for (let k = 1; k < 7; k++) {
    const y = horizon + Math.pow(k / 7, 1.8) * (H - horizon)
    lines += `M0 ${f(y)}H${W}`
  }
  return `<rect y="${f(horizon)}" width="${W}" height="${f(H - horizon)}" ${fill(id, 'ht')}/>
<path d="${d}${lines}" class="si" stroke-width=".7"/>`
}

// ── buildings ──────────────────────────────────────────────────────────────

const PRANG: [number, number][] = [
  [0.5, 0], [0.5, 0.16], [0.42, 0.18], [0.45, 0.3], [0.36, 0.32], [0.38, 0.44], [0.3, 0.46],
  [0.31, 0.57], [0.23, 0.59], [0.24, 0.69], [0.16, 0.71], [0.16, 0.79], [0.1, 0.81], [0.08, 0.9], [0.03, 0.96], [0, 1],
]

/** Angkorian tower (prasat) as a lotus-bud silhouette. */
export function prasat(x: number, base: number, w: number, h: number, cls = 'i'): string {
  const pts = PRANG.map(([dx, dy]) => `${f(x + dx * w)},${f(base - dy * h)}`)
  const back = [...PRANG].reverse().map(([dx, dy]) => `${f(x - dx * w)},${f(base - dy * h)}`)
  return `<polygon points="${pts.concat(back).join(' ')}" class="${cls}"/>`
}

export function angkor(x: number, base: number, s: number, cls = 'i'): string {
  return [
    `<rect x="${f(x - 62 * s)}" y="${f(base - 10 * s)}" width="${f(124 * s)}" height="${f(10 * s)}" class="${cls}"/>`,
    `<rect x="${f(x - 52 * s)}" y="${f(base - 18 * s)}" width="${f(104 * s)}" height="${f(9 * s)}" class="${cls}"/>`,
    prasat(x - 44 * s, base - 16 * s, 16 * s, 34 * s, cls),
    prasat(x + 44 * s, base - 16 * s, 16 * s, 34 * s, cls),
    prasat(x - 24 * s, base - 16 * s, 18 * s, 44 * s, cls),
    prasat(x + 24 * s, base - 16 * s, 18 * s, 44 * s, cls),
    prasat(x, base - 16 * s, 24 * s, 62 * s, cls),
  ].join('')
}

export function stupa(x: number, base: number, h: number, cls = 'i'): string {
  const w = h * 0.42
  return `<path d="M${f(x - w)} ${f(base)}H${f(x + w)}V${f(base - h * .08)}H${f(x + w * .82)}V${f(base - h * .16)}H${f(x + w * .66)}
  C${f(x + w * .7)} ${f(base - h * .36)} ${f(x + w * .4)} ${f(base - h * .46)} ${f(x + w * .2)} ${f(base - h * .5)}
  L${f(x + w * .12)} ${f(base - h * .62)}L${f(x + w * .06)} ${f(base - h * .86)}L${f(x)} ${f(base - h)}L${f(x - w * .06)} ${f(base - h * .86)}L${f(x - w * .12)} ${f(base - h * .62)}L${f(x - w * .2)} ${f(base - h * .5)}
  C${f(x - w * .4)} ${f(base - h * .46)} ${f(x - w * .7)} ${f(base - h * .36)} ${f(x - w * .66)} ${f(base - h * .16)}H${f(x - w * .82)}V${f(base - h * .08)}H${f(x - w)}Z" class="${cls}"/>`
}

/** Pagoda hall (vihear) with stacked roofs and chofa horns. */
export function vihear(x: number, base: number, w: number, cls = 'i', accent = 'r'): string {
  const h = w * 0.34
  const body = `<rect x="${f(x - w * .38)}" y="${f(base - h)}" width="${f(w * .76)}" height="${f(h)}" class="${cls}"/>`
  let roofs = ''
  let top = base - h
  for (let k = 0; k < 3; k++) {
    const half = w * (0.56 - k * 0.12)
    const rh = w * (0.16 - k * 0.02)
    roofs += `<path d="M${f(x - half)} ${f(top)}L${f(x - half * .35)} ${f(top - rh)}H${f(x + half * .35)}L${f(x + half)} ${f(top)}Z" class="${cls}"/>`
    // chofa horns at the eaves
    roofs += `<path d="M${f(x - half)} ${f(top)}q${f(-w * .03)} ${f(-w * .02)} ${f(-w * .015)} ${f(-w * .06)}M${f(x + half)} ${f(top)}q${f(w * .03)} ${f(-w * .02)} ${f(w * .015)} ${f(-w * .06)}" class="s${cls}" stroke-width="1.1" fill="none"/>`
    top -= rh * 0.82
  }
  const finial = `<path d="M${f(x)} ${f(top - w * .14)}L${f(x + w * .02)} ${f(top)}H${f(x - w * .02)}Z" class="${accent}"/>`
  const door = `<path d="M${f(x - w * .05)} ${f(base)}V${f(base - h * .55)}Q${f(x)} ${f(base - h * .75)} ${f(x + w * .05)} ${f(base - h * .55)}V${f(base)}Z" class="${accent}"/>`
  const steps = `<rect x="${f(x - w * .46)}" y="${f(base)}" width="${f(w * .92)}" height="${f(w * .03)}" class="${cls}"/>`
  return body + roofs + finial + door + steps
}

export function stiltHouse(x: number, waterY: number, w: number): string {
  const h = w * .55
  const floor = waterY - w * .45
  let legs = ''
  for (let k = 0; k <= 4; k++) legs += `M${f(x - w / 2 + (k * w) / 4)} ${f(floor)}V${f(waterY + 3)}`
  return `<path d="${legs}" class="si" stroke-width="1"/>
<rect x="${f(x - w / 2)}" y="${f(floor - h)}" width="${f(w)}" height="${f(h)}" class="i"/>
<path d="M${f(x - w * .62)} ${f(floor - h)}L${f(x)} ${f(floor - h - w * .42)}L${f(x + w * .62)} ${f(floor - h)}Z" class="i"/>
<rect x="${f(x - w * .15)}" y="${f(floor - h * .7)}" width="${f(w * .3)}" height="${f(h * .38)}" class="p"/>`
}

export function independence(x: number, base: number, s: number, cls = 'i'): string {
  let out = `<rect x="${f(x - 34 * s)}" y="${f(base - 8 * s)}" width="${f(68 * s)}" height="${f(8 * s)}" class="${cls}"/>`
  out += `<rect x="${f(x - 26 * s)}" y="${f(base - 16 * s)}" width="${f(52 * s)}" height="${f(9 * s)}" class="${cls}"/>`
  // five tiers of naga heads
  let y = base - 16 * s
  for (let k = 0; k < 5; k++) {
    const hw = (20 - k * 3.4) * s
    const th = 11 * s
    out += `<path d="M${f(x - hw)} ${f(y)}L${f(x - hw * .86)} ${f(y - th)}H${f(x + hw * .86)}L${f(x + hw)} ${f(y)}Z" class="${cls}"/>`
    out += `<path d="M${f(x - hw)} ${f(y - th * .2)}q${f(-4 * s)} ${f(-3 * s)} ${f(-2 * s)} ${f(-8 * s)}M${f(x + hw)} ${f(y - th * .2)}q${f(4 * s)} ${f(-3 * s)} ${f(2 * s)} ${f(-8 * s)}" class="s${cls}" stroke-width="${f(1.4 * s)}" fill="none"/>`
    y -= th
  }
  out += prasat(x, y, 7 * s, 22 * s, cls)
  return out
}

export function palace(x: number, base: number, w: number, cls = 'i'): string {
  // a pavilion with a tall spire, like the Throne Hall
  return vihear(x, base, w, cls, 'g') + prasat(x, base - w * .78, w * .07, w * .5, cls)
}

// ── plants ─────────────────────────────────────────────────────────────────

/** Sugar palm (ដើមត្នោត). */
export function sugarPalm(r: Rng, x: number, base: number, h: number, cls = 'i'): string {
  const lean = between(r, -6, 6)
  const tx = x + lean, ty = base - h
  const trunk = `<path d="M${f(x - 1.4)} ${f(base)}Q${f(x + lean * .3)} ${f(base - h * .5)} ${f(tx - .8)} ${f(ty)}H${f(tx + .8)}Q${f(x + lean * .3 + 1.6)} ${f(base - h * .5)} ${f(x + 1.4)} ${f(base)}Z" class="${cls}"/>`
  let fronds = ''
  const n = 15
  const R = h * 0.2
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * 1.08 + (i / (n - 1)) * Math.PI * 1.16 + between(r, -.08, .08)
    const len = R * between(r, .8, 1.1)
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len
    const wa = .2
    fronds += `M${f(tx)} ${f(ty)}L${f(tx + Math.cos(a - wa) * len)} ${f(ty + Math.sin(a - wa) * len)}Q${f(ex + Math.cos(a) * 2)} ${f(ey + Math.sin(a) * 2)} ${f(tx + Math.cos(a + wa) * len)} ${f(ty + Math.sin(a + wa) * len)}Z`
  }
  // a skirt of dry leaves
  let skirt = ''
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (.25 + i * .1)
    skirt += `M${f(tx)} ${f(ty)}L${f(tx + Math.cos(a) * R * .55)} ${f(ty + Math.sin(a) * R * .75)}`
  }
  return trunk + `<path d="${fronds}" class="${cls}"/><path d="${skirt}" class="s${cls}" stroke-width=".8"/>`
}

export function coconut(r: Rng, x: number, base: number, h: number, cls = 'i'): string {
  const lean = between(r, -16, 16)
  const tx = x + lean, ty = base - h
  const trunk = `<path d="M${f(x)} ${f(base)}Q${f(x + lean * .1)} ${f(base - h * .6)} ${f(tx)} ${f(ty)}" class="s${cls}" stroke-width="2.2" fill="none"/>`
  let leaves = ''
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + (i / 6) * Math.PI + between(r, -.15, .15)
    const len = h * between(r, .32, .42)
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .5 + len * .35
    const mx = tx + Math.cos(a) * len * .5, my = ty + Math.sin(a) * len * .5 - 4
    leaves += `M${f(tx)} ${f(ty)}Q${f(mx)} ${f(my - 4)} ${f(ex)} ${f(ey)}Q${f(mx)} ${f(my + 2)} ${f(tx)} ${f(ty)}Z`
  }
  return trunk + `<path d="${leaves}" class="${cls}"/>`
}

export function lotusFlower(cx: number, cy: number, s: number, cls = 'r', open = 1): string {
  const petal = (a: number, len: number, wid: number) => {
    const ca = Math.cos(a), sa = Math.sin(a)
    const tip = [cx + sa * len, cy - ca * len]
    const l = [cx + Math.sin(a - wid) * len * .55, cy - Math.cos(a - wid) * len * .55]
    const rr = [cx + Math.sin(a + wid) * len * .55, cy - Math.cos(a + wid) * len * .55]
    return `M${f(cx)} ${f(cy)}Q${f(l[0])} ${f(l[1])} ${f(tip[0])} ${f(tip[1])}Q${f(rr[0])} ${f(rr[1])} ${f(cx)} ${f(cy)}Z`
  }
  let back = ''
  for (const a of [-1.15, -.6, 0, .6, 1.15]) back += petal(a * open, 20 * s, .55)
  let front = ''
  for (const a of [-.75, 0, .75]) front += petal(a * open * .8, 15 * s, .6)
  return `<path d="${back}" class="${cls} sp" stroke-width=".8"/><path d="${front}" class="${cls} sp" stroke-width=".8"/>`
}

export function lotusBud(cx: number, cy: number, s: number, cls = 'r'): string {
  return `<path d="M${f(cx)} ${f(cy - 14 * s)}Q${f(cx + 7 * s)} ${f(cy - 4 * s)} ${f(cx)} ${f(cy)}Q${f(cx - 7 * s)} ${f(cy - 4 * s)} ${f(cx)} ${f(cy - 14 * s)}Z" class="${cls}"/>`
}

export function lotusLeaf(id: string, cx: number, cy: number, rx: number, ry: number): string {
  return `<g><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" ${fill(id, 'hd')}/>
<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" class="si" stroke-width=".9"/>
<path d="M${f(cx)} ${f(cy)}L${f(cx + rx * .2)} ${f(cy - ry)}" class="sp" stroke-width="1.6"/></g>`
}

export function stem(x0: number, y0: number, x1: number, y1: number, bend = 6): string {
  return `<path d="M${f(x0)} ${f(y0)}Q${f((x0 + x1) / 2 + bend)} ${f((y0 + y1) / 2)} ${f(x1)} ${f(y1)}" fill="none" class="si" stroke-width="1.2"/>`
}

/** Rumdul (Mitrella mesnyi), Cambodia's national flower. */
export function rumdul(cx: number, cy: number, s: number, cls = 'p'): string {
  let petals = ''
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 - Math.PI / 2
    petals += `<ellipse cx="${f(cx + Math.cos(a) * 3.6 * s)}" cy="${f(cy + Math.sin(a) * 3.6 * s)}" rx="${f(4.4 * s)}" ry="${f(3.4 * s)}" transform="rotate(${f((a * 180) / Math.PI)} ${f(cx + Math.cos(a) * 3.6 * s)} ${f(cy + Math.sin(a) * 3.6 * s)})" class="${cls} si" stroke-width=".8"/>`
  }
  return petals + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(2.2 * s)}" class="r"/>`
}

export function leaf(cx: number, cy: number, len: number, angle: number, cls = 'i'): string {
  const a = (angle * Math.PI) / 180
  const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len
  const nx = -Math.sin(a) * len * .22, ny = Math.cos(a) * len * .22
  const mx = (cx + ex) / 2, my = (cy + ey) / 2
  return `<path d="M${f(cx)} ${f(cy)}Q${f(mx + nx)} ${f(my + ny)} ${f(ex)} ${f(ey)}Q${f(mx - nx)} ${f(my - ny)} ${f(cx)} ${f(cy)}Z" class="${cls}"/>`
}

export function bodhiLeaf(cx: number, cy: number, s: number, cls = 'i'): string {
  return `<path d="M${f(cx)} ${f(cy + 20 * s)}C${f(cx - 4 * s)} ${f(cy + 8 * s)} ${f(cx - 22 * s)} ${f(cy + 2 * s)} ${f(cx - 18 * s)} ${f(cy - 12 * s)}C${f(cx - 14 * s)} ${f(cy - 22 * s)} ${f(cx - 4 * s)} ${f(cy - 18 * s)} ${f(cx)} ${f(cy - 12 * s)}C${f(cx + 4 * s)} ${f(cy - 18 * s)} ${f(cx + 14 * s)} ${f(cy - 22 * s)} ${f(cx + 18 * s)} ${f(cy - 12 * s)}C${f(cx + 22 * s)} ${f(cy + 2 * s)} ${f(cx + 4 * s)} ${f(cy + 8 * s)} ${f(cx)} ${f(cy + 20 * s)}Z" class="${cls}" transform="rotate(180 ${f(cx)} ${f(cy)})"/>
<path d="M${f(cx)} ${f(cy - 20 * s)}V${f(cy + 14 * s)}" class="sp" stroke-width=".8" />`
}

// ── animals and people ─────────────────────────────────────────────────────

export function elephant(x: number, base: number, s: number, flip = false, cls = 'i'): string {
  const t = `translate(${f(x)} ${f(base - 40 * s)}) scale(${flip ? -s : s} ${s})`
  return `<g transform="${t}" class="${cls}">
<ellipse cx="30" cy="18" rx="20" ry="13"/>
<circle cx="50" cy="13" r="9.5"/>
<path d="M56 14Q64 26 60 37L56.5 37Q59 27 52 20Z"/>
<rect x="13" y="24" width="7" height="16" rx="1.5"/><rect x="22" y="25" width="6.5" height="15" rx="1.5"/>
<rect x="36" y="24" width="7" height="16" rx="1.5"/><rect x="44" y="23" width="6.5" height="17" rx="1.5"/>
<path d="M10 14Q5 20 7 30" fill="none" class="si" stroke-width="1.4"/>
<path d="M44 9Q38 14 42 24Q48 22 47 12Z" class="p"/>
<path d="M55 20Q60 23 63 21" fill="none" class="sp" stroke-width="1.3"/>
</g>`
}

export function ox(x: number, base: number, s: number, flip = false, cls = 'i'): string {
  const t = `translate(${f(x)} ${f(base - 30 * s)}) scale(${flip ? -s : s} ${s})`
  return `<g transform="${t}" class="${cls}">
<path d="M4 8Q6 4 16 4Q22 1 26 4H38Q42 6 43 10L46 12L52 12Q55 14 54 18L50 19Q47 18 44 18Q42 20 40 20Z"/>
<rect x="4" y="8" width="38" height="12" rx="5"/>
<rect x="7" y="17" width="4" height="13" rx="1"/><rect x="13" y="17" width="4" height="12" rx="1"/>
<rect x="31" y="17" width="4" height="12" rx="1"/><rect x="37" y="17" width="4" height="13" rx="1"/>
<path d="M45 11Q44 5 49 4M49 11Q52 7 56 8" fill="none" class="si" stroke-width="1.3"/>
<path d="M4 10Q0 14 2 22" fill="none" class="si" stroke-width="1"/>
</g>`
}

export function dolphin(x: number, y: number, s: number, flip = false): string {
  const t = `translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})`
  return `<g transform="${t}"><path d="M0 10Q10 -6 30 2Q36 5 34 9Q30 6 26 7Q18 4 8 12L12 18L4 14Q2 12 0 10Z" class="i"/><circle cx="29" cy="5" r=".9" class="p"/></g>`
}

export function dove(x: number, y: number, s: number, cls = 'p'): string {
  const t = `translate(${f(x)} ${f(y)}) scale(${f(s)})`
  return `<g transform="${t}"><path d="M0 14Q8 10 14 12Q18 2 30 -6Q26 6 24 12Q30 12 36 8Q34 16 24 18Q20 22 12 21L6 26L7 20Q2 18 0 14Z" class="${cls} si" stroke-width=".7"/><circle cx="31" cy="9.5" r=".7" class="i"/></g>`
}

export function person(x: number, base: number, s: number, cls = 'i'): string {
  return `<g class="${cls}"><circle cx="${f(x)}" cy="${f(base - 15 * s)}" r="${f(2.2 * s)}"/><path d="M${f(x - 2.6 * s)} ${f(base)}L${f(x - 2 * s)} ${f(base - 12.4 * s)}H${f(x + 2 * s)}L${f(x + 2.6 * s)} ${f(base)}Z"/></g>`
}

/** Fisherman casting a net from a small boat. */
export function fishingBoat(x: number, y: number, s: number): string {
  return `<path d="M${f(x - 22 * s)} ${f(y - 4 * s)}Q${f(x)} ${f(y + 4 * s)} ${f(x + 22 * s)} ${f(y - 4 * s)}L${f(x + 18 * s)} ${f(y)}H${f(x - 18 * s)}Z" class="i"/>
${person(x + 6 * s, y - 2 * s, s)}
<path d="M${f(x + 8 * s)} ${f(y - 13 * s)}Q${f(x + 22 * s)} ${f(y - 30 * s)} ${f(x + 36 * s)} ${f(y - 4 * s)}" fill="none" class="si" stroke-width=".7" stroke-dasharray="1.4 1.4"/>`
}

/** Racing boat (ទូកង) with a row of oarsmen. */
export function racingBoat(x: number, y: number, len: number, cls = 'i', accent = 'r'): string {
  const hull = `<path d="M${f(x - len / 2 - 6)} ${f(y - 9)}Q${f(x - len / 2)} ${f(y + 2)} ${f(x)} ${f(y + 2)}Q${f(x + len / 2)} ${f(y + 2)} ${f(x + len / 2 + 8)} ${f(y - 12)}L${f(x + len / 2)} ${f(y - 3)}H${f(x - len / 2 + 2)}Z" class="${cls}"/>`
  let rowers = ''
  let oars = ''
  const n = Math.floor(len / 6)
  for (let k = 0; k < n; k++) {
    const rx = x - len / 2 + 6 + k * 6
    rowers += `<circle cx="${f(rx)}" cy="${f(y - 8)}" r="1.4" class="${cls}"/><path d="M${f(rx - 1.4)} ${f(y - 3)}L${f(rx)} ${f(y - 7)}L${f(rx + 1.4)} ${f(y - 3)}Z" class="${cls}"/>`
    oars += `M${f(rx + 1)} ${f(y - 5)}L${f(rx - 4)} ${f(y + 5)}`
  }
  const prow = `<path d="M${f(x + len / 2 + 8)} ${f(y - 12)}l3 -4" class="s${accent}" stroke-width="1.6"/>`
  return hull + rowers + `<path d="${oars}" class="s${cls}" stroke-width=".7"/>` + prow
}

export function kite(x: number, y: number, s: number, cls = 'r'): string {
  // khleng ek: a bird-like kite with a humming bow stretched above it
  const t = `translate(${f(x)} ${f(y)}) rotate(-12) scale(${f(s)})`
  let tail = ''
  for (let k = 0; k < 5; k++) {
    const ty = 26 + k * 7, tx = Math.sin(k) * 3
    tail += `M${f(tx - 2.5)} ${f(ty - 2)}L${f(tx + 2.5)} ${f(ty + 2)}M${f(tx + 2.5)} ${f(ty - 2)}L${f(tx - 2.5)} ${f(ty + 2)}`
  }
  return `<g transform="${t}">
<path d="M0 -20L5 -6C14 -10 26 -8 32 -2C22 -2 12 2 6 8L0 24L-6 8C-12 2 -22 -2 -32 -2C-26 -8 -14 -10 -5 -6Z" class="${cls}"/>
<path d="M0 -20V24M-32 -2Q0 -9 32 -2" class="si" stroke-width=".7" fill="none"/>
<path d="M-24 -22Q0 -38 24 -22" fill="none" class="si" stroke-width="1.2"/>
<path d="M-24 -22L24 -22M0 -20V-30" class="si" stroke-width=".45" fill="none"/>
<path d="M0 24Q4 34 0 44T0 64" class="si" stroke-width=".6" fill="none"/>
<path d="${tail}" class="sr" stroke-width="1.1"/>
</g>`
}

export function line(points: [number, number][], cls = 'si', width = .6, extra = ''): string {
  return `<path d="M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}" fill="none" class="${cls}" stroke-width="${width}" ${extra}/>`
}

export function chhatra(x: number, base: number, h: number, cls = 'g'): string {
  // tiered royal parasol
  let out = `<path d="M${f(x)} ${f(base)}V${f(base - h)}" class="s${cls === 'g' ? 'i' : cls}" stroke-width="1.6"/>`
  const tiers = 5
  for (let k = 0; k < tiers; k++) {
    const y = base - h * .35 - k * h * .12
    const w = h * (0.34 - k * 0.055)
    out += `<path d="M${f(x - w)} ${f(y)}Q${f(x)} ${f(y - h * .07)} ${f(x + w)} ${f(y)}L${f(x + w * .9)} ${f(y + h * .045)}H${f(x - w * .9)}Z" class="${cls} si" stroke-width=".6"/>`
    let fringe = ''
    for (let j = -4; j <= 4; j++) fringe += `M${f(x + (j * w * .9) / 4)} ${f(y + h * .045)}v${f(h * .03)}`
    out += `<path d="${fringe}" class="si" stroke-width=".5"/>`
  }
  out += `<path d="M${f(x)} ${f(base - h - 6)}L${f(x + 2)} ${f(base - h)}H${f(x - 2)}Z" class="${cls}"/>`
  return out
}

export function candle(x: number, base: number, h: number): string {
  return `<rect x="${f(x - 1.2)}" y="${f(base - h)}" width="2.4" height="${f(h)}" class="p si" stroke-width=".5"/>
<path d="M${f(x)} ${f(base - h - 6)}Q${f(x + 2.4)} ${f(base - h - 2)} ${f(x)} ${f(base - h - .5)}Q${f(x - 2.4)} ${f(base - h - 2)} ${f(x)} ${f(base - h - 6)}Z" class="r"/>`
}

export function incense(x: number, base: number, h: number, r: Rng): string {
  const smoke = `M${f(x)} ${f(base - h)}c${f(between(r, -4, 4))} -6 ${f(between(r, -6, 6))} -10 ${f(between(r, -3, 3))} -18`
  return `<path d="M${f(x)} ${f(base)}V${f(base - h)}" class="sr" stroke-width=".9"/><path d="${smoke}" fill="none" class="si" stroke-width=".4" opacity=".7"/>`
}
