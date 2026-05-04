import { useEffect, useMemo, useRef, useState, Suspense } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Stars, MeshReflectorMaterial } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'

// =====================================================================================
// Stylized Jacksonville: a day-cycle scene with the iconic skyline.
// Scroll drives one continuous timeline: pre-dawn → morning → midday → cloudy →
// thunderstorm → sunset → night, with moving boats on the St. Johns River, cars on
// the bridges, drifting clouds, and city lights that come on at dusk.
// =====================================================================================

// --------------------------------------------------------------------------------------
// Iconic Jacksonville landmarks (stylized — not architecturally exact, but recognizable
// silhouettes & spatial relationships so the skyline reads as Jacksonville).
//
// World axes: +X = east, +Z = south. River runs east-west at z=0. Camera south of river
// looking north (the classic Southbank → Downtown postcard view).
// --------------------------------------------------------------------------------------

type BuildingType = 'tapered' | 'flat' | 'arched' | 'cylinder' | 'glass' | 'twin'

interface Landmark {
  name: string
  x: number
  z: number
  w: number
  d: number
  h: number
  type: BuildingType
  facade: 'glass' | 'office' | 'modern' | 'vintage'
  hasAntenna?: boolean
}

// North bank — downtown core (taller buildings)
const NORTH_BANK: Landmark[] = [
  { name: 'Bank of America Tower', x: 2, z: 26, w: 9, d: 9, h: 56, type: 'tapered', facade: 'office', hasAntenna: true },
  { name: 'Wells Fargo Center', x: -12, z: 28, w: 8, d: 8, h: 46, type: 'arched', facade: 'modern' },
  { name: 'EverBank Center', x: 14, z: 30, w: 7, d: 7, h: 38, type: 'flat', facade: 'office' },
  { name: 'VyStar Tower', x: 22, z: 26, w: 6, d: 6, h: 30, type: 'glass', facade: 'glass' },
  { name: 'Modis Building', x: -22, z: 30, w: 7, d: 7, h: 34, type: 'flat', facade: 'office' },
  { name: '11 East Forsyth', x: -28, z: 32, w: 5, d: 5, h: 26, type: 'flat', facade: 'vintage' },
  { name: 'TIAA Bank Tower', x: 8, z: 36, w: 6, d: 6, h: 24, type: 'glass', facade: 'glass' },
  { name: 'Federal Reserve', x: -6, z: 38, w: 6, d: 6, h: 18, type: 'flat', facade: 'modern' },
  { name: 'Northbank Plaza', x: 30, z: 36, w: 5, d: 5, h: 16, type: 'flat', facade: 'modern' },
  { name: 'Forsyth Block', x: -34, z: 38, w: 5, d: 5, h: 14, type: 'flat', facade: 'vintage' },
  { name: 'Bay Street Tower', x: 18, z: 40, w: 5, d: 5, h: 22, type: 'glass', facade: 'glass' },
  { name: 'Adams Block', x: -16, z: 42, w: 4, d: 4, h: 12, type: 'flat', facade: 'office' },
  { name: 'Jefferson Block', x: 0, z: 44, w: 5, d: 5, h: 14, type: 'flat', facade: 'modern' },
]

// South bank — Southbank (lower, more residential / hospitality)
const SOUTH_BANK: Landmark[] = [
  { name: 'Riverplace Tower', x: -4, z: -22, w: 6.5, d: 6.5, h: 36, type: 'cylinder', facade: 'glass', hasAntenna: true },
  { name: 'Hyatt Regency South', x: 8, z: -20, w: 7, d: 5, h: 24, type: 'arched', facade: 'modern' },
  { name: 'Peninsula Condos', x: -16, z: -22, w: 5, d: 5, h: 28, type: 'glass', facade: 'glass' },
  { name: 'San Marco Place', x: -24, z: -24, w: 5, d: 5, h: 18, type: 'flat', facade: 'office' },
  { name: 'The District', x: 16, z: -22, w: 6, d: 5, h: 16, type: 'glass', facade: 'glass' },
  { name: 'Southbank Hotel', x: 22, z: -24, w: 5, d: 4, h: 14, type: 'flat', facade: 'modern' },
  { name: 'Friendship Tower', x: -10, z: -26, w: 4, d: 4, h: 10, type: 'flat', facade: 'modern' },
]

// Bridges across the St. Johns. They run NORTH-SOUTH (crossing the river which
// flows east-west). `centerX` is where on the river they sit, `span` is how
// long the deck is in the Z (north-south) direction so it reaches both banks,
// `width` is the lane-width in the X direction.
interface BridgeSpec {
  name: string
  type: 'lift' | 'cableStayed'
  centerX: number
  span: number // length crossing river (Z extent)
  width: number // deck width (X extent)
}
const BRIDGES: BridgeSpec[] = [
  { name: 'Acosta Bridge', type: 'cableStayed', centerX: -36, span: 38, width: 5 },
  { name: 'Main Street Bridge', type: 'lift', centerX: 38, span: 38, width: 5 },
]

// =====================================================================================
// Time-of-day system — single t in [0,1]
// 0.00 night → 0.08 dawn → 0.20 morning → 0.45 midday → 0.55 cloudy → 0.70 storm
// → 0.82 sunset → 0.92 dusk → 1.00 night
// =====================================================================================

interface SkyKey {
  t: number
  top: string
  bottom: string
  fog: string
  ambient: number
}
const SKY_KEYS: SkyKey[] = [
  { t: 0.0, top: '#06081a', bottom: '#0c1230', fog: '#0a0e22', ambient: 0.18 },
  { t: 0.08, top: '#241456', bottom: '#ff6c80', fog: '#9a4868', ambient: 0.28 },
  { t: 0.16, top: '#3a4a90', bottom: '#ffb088', fog: '#c89890', ambient: 0.45 },
  { t: 0.3, top: '#4a8ec8', bottom: '#a8d8f0', fog: '#bcd6ec', ambient: 0.7 },
  { t: 0.48, top: '#3a8ad0', bottom: '#bce2f4', fog: '#cce4f0', ambient: 0.85 },
  { t: 0.58, top: '#5a6e88', bottom: '#a8b4c4', fog: '#9ea8b8', ambient: 0.6 },
  { t: 0.7, top: '#1a2230', bottom: '#3a4654', fog: '#2a323e', ambient: 0.45 },
  { t: 0.78, top: '#382240', bottom: '#7a526a', fog: '#6c485a', ambient: 0.4 },
  { t: 0.85, top: '#2c1448', bottom: '#ff7a4c', fog: '#a85838', ambient: 0.45 },
  { t: 0.92, top: '#0c0830', bottom: '#3a1850', fog: '#1a0e30', ambient: 0.25 },
  { t: 1.0, top: '#06081a', bottom: '#0c1230', fog: '#0a0e22', ambient: 0.18 },
]

const PERIODS: { range: [number, number]; title: string; subtitle: string; tag: string; clock: string; desc: string }[] = [
  {
    range: [0.0, 0.07],
    title: 'Pre-Dawn',
    subtitle: 'St. Johns Awakens',
    tag: '04:30 — Quiet River',
    clock: '04:30',
    desc: 'The first commuters cross the Acosta. Tugboats glide silently downriver. The skyline still wears its night-time glow.',
  },
  {
    range: [0.07, 0.18],
    title: 'Dawn',
    subtitle: 'First Light over Downtown',
    tag: '06:00 — Pink Horizon',
    clock: '06:00',
    desc: 'Dawn breaks behind the Bank of America Tower. The St. Johns mirrors a sky shifting from violet to coral.',
  },
  {
    range: [0.18, 0.34],
    title: 'Morning Rush',
    subtitle: 'The City Wakes',
    tag: '08:30 — Clear Skies',
    clock: '08:30',
    desc: 'Cars stream across the Main Street Bridge. The Riverplace Tower catches the morning sun. Boats fan out on the river.',
  },
  {
    range: [0.34, 0.52],
    title: 'Midday Skyline',
    subtitle: 'Sunny & Bright',
    tag: '12:30 — Peak Daylight',
    clock: '12:30',
    desc: 'Bright sun overhead, scattered cumulus drift across downtown. The river is busy with sailboats and the Skyway hums.',
  },
  {
    range: [0.52, 0.66],
    title: 'Afternoon Build-Up',
    subtitle: 'Clouds Roll In',
    tag: '15:30 — Cloudy',
    clock: '15:30',
    desc: 'Florida summers do this — towering cumulus stack over the city, wind picks up, the river darkens.',
  },
  {
    range: [0.66, 0.8],
    title: 'Thunderstorm',
    subtitle: 'A Florida Squall',
    tag: '17:00 — Heavy Rain',
    clock: '17:00',
    desc: 'Sheets of rain sweep down the river. Lightning lights the towers. Bridge headlights cut through the downpour.',
  },
  {
    range: [0.8, 0.9],
    title: 'Sunset',
    subtitle: 'Storm Clears',
    tag: '19:30 — Golden Hour',
    clock: '19:30',
    desc: 'The squall passes. Sunset paints the wet city in orange and pink. Reflections double the skyline on the river.',
  },
  {
    range: [0.9, 1.0],
    title: 'City Lights',
    subtitle: 'Night Falls on Jacksonville',
    tag: '21:30 — Night',
    clock: '21:30',
    desc: 'Window lights, bridge lights, car headlights — the digital twin shows Jacksonville at full nocturnal life.',
  },
]

function getCurrentPeriod(t: number) {
  for (const p of PERIODS) if (t >= p.range[0] && t < p.range[1]) return p
  return PERIODS[PERIODS.length - 1]
}

function lerpHex(a: string, b: string, k: number): string {
  const ar = parseInt(a.slice(1, 3), 16)
  const ag = parseInt(a.slice(3, 5), 16)
  const ab = parseInt(a.slice(5, 7), 16)
  const br = parseInt(b.slice(1, 3), 16)
  const bg = parseInt(b.slice(3, 5), 16)
  const bb = parseInt(b.slice(5, 7), 16)
  const r = Math.round(ar + (br - ar) * k)
  const g = Math.round(ag + (bg - ag) * k)
  const bl = Math.round(ab + (bb - ab) * k)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`
}

function getSkyState(t: number): SkyKey {
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    const a = SKY_KEYS[i]
    const b = SKY_KEYS[i + 1]
    if (t >= a.t && t <= b.t) {
      const k = (t - a.t) / (b.t - a.t)
      return { t, top: lerpHex(a.top, b.top, k), bottom: lerpHex(a.bottom, b.bottom, k), fog: lerpHex(a.fog, b.fog, k), ambient: a.ambient + (b.ambient - a.ambient) * k }
    }
  }
  return SKY_KEYS[SKY_KEYS.length - 1]
}

// Sun arc: from east horizon at t=0.08 to west at t=0.85, peaks at t=0.46
function getSunHeight(t: number): number {
  if (t < 0.06 || t > 0.92) return -0.2
  const dayT = (t - 0.06) / 0.86
  return Math.sin(dayT * Math.PI)
}
function getSunPosition(t: number): [number, number, number] {
  const h = getSunHeight(t)
  // east at t=0.08 → west at t=0.85
  const dayT = THREE.MathUtils.clamp((t - 0.06) / 0.86, 0, 1)
  const az = -Math.PI / 2 + dayT * Math.PI // -90deg → +90deg
  const r = 220
  return [Math.sin(az) * r, Math.max(-30, h * 120), Math.cos(az) * r * 0.4 + 80]
}
function getMoonPosition(t: number): [number, number, number] {
  // Moon roughly opposite arc, visible only when sun is below
  const tt = (t + 0.5) % 1
  const dayT = THREE.MathUtils.clamp((tt - 0.06) / 0.86, 0, 1)
  const az = -Math.PI / 2 + dayT * Math.PI
  const r = 220
  return [Math.sin(az) * r, Math.max(20, Math.sin(dayT * Math.PI) * 110), Math.cos(az) * r * 0.4 + 80]
}

function getNightFactor(t: number): number {
  // 1 = full night, 0 = full day
  const sun = getSunHeight(t)
  if (sun >= 0.4) return 0
  if (sun >= 0) return THREE.MathUtils.lerp(0.6, 0, sun / 0.4)
  return Math.min(1, 0.6 + (-sun) * 2)
}

function getCloudCover(t: number): number {
  if (t < 0.18) return 0.25
  if (t < 0.5) return THREE.MathUtils.lerp(0.25, 0.45, (t - 0.18) / 0.32)
  if (t < 0.66) return THREE.MathUtils.lerp(0.45, 0.95, (t - 0.5) / 0.16)
  if (t < 0.78) return 0.98
  if (t < 0.88) return THREE.MathUtils.lerp(0.95, 0.4, (t - 0.78) / 0.1)
  return 0.3
}

function getRainIntensity(t: number): number {
  if (t < 0.66 || t > 0.8) return 0
  const local = (t - 0.66) / 0.14
  return Math.sin(local * Math.PI)
}

function getStormFactor(t: number): number {
  // for darkening / lightning
  if (t < 0.62 || t > 0.82) return 0
  const local = THREE.MathUtils.clamp((t - 0.62) / 0.2, 0, 1)
  return Math.sin(local * Math.PI)
}

// =====================================================================================
// Procedural facade textures (cached per facade type)
// =====================================================================================

function buildFacade(facade: 'glass' | 'office' | 'modern' | 'vintage', seed: number) {
  const cnv = document.createElement('canvas')
  cnv.width = 256
  cnv.height = 512
  const ctx = cnv.getContext('2d')!
  const em = document.createElement('canvas')
  em.width = 256
  em.height = 512
  const ec = em.getContext('2d')!

  let base = '#3a4252'
  let panel = '#4a5262'
  let frame = '#0a0c10'
  let cols = 6
  let rows = 18
  switch (facade) {
    case 'glass':
      base = '#1c2a3c'
      panel = '#28384c'
      frame = '#08101c'
      cols = 8
      rows = 24
      break
    case 'office':
      base = '#5a5e6a'
      panel = '#6a6e7a'
      frame = '#181a20'
      cols = 7
      rows = 20
      break
    case 'modern':
      base = '#9ea4ac'
      panel = '#888e96'
      frame = '#1a1c20'
      cols = 6
      rows = 16
      break
    case 'vintage':
      base = '#a89880'
      panel = '#988870'
      frame = '#3a2c20'
      cols = 5
      rows = 12
      break
  }

  ctx.fillStyle = base
  ctx.fillRect(0, 0, 256, 512)
  ec.fillStyle = '#000'
  ec.fillRect(0, 0, 256, 512)

  ctx.fillStyle = panel
  for (let i = 1; i < cols; i++) ctx.fillRect((i / cols) * 256 - 0.5, 0, 1, 512)
  for (let i = 1; i < rows; i++) ctx.fillRect(0, (i / rows) * 512 - 0.5, 256, 1)

  const padX = 6
  const padY = 8
  const cellW = (256 - padX * 2) / cols
  const cellH = (512 - padY * 2) / rows
  const winW = cellW * 0.7
  const winH = cellH * 0.55
  const sr = (n: number) => {
    let v = (seed * 9301 + n * 49297 + 1234) % 233280
    v = (v * 9301 + 49297) % 233280
    return v / 233280
  }

  // ---- Realistic occupancy model ----
  // 1) Pick a per-floor "occupancy" (0..1). Some floors mostly lit (occupied),
  //    others mostly dark (vacant). Floors near top often have less occupancy.
  // 2) Within a floor, lights cluster (consecutive runs of lit windows like
  //    an open-plan office) rather than alternating uniformly.
  // 3) Each lit window has its own brightness, color temp (warm/cool/dim),
  //    and a few are partly blocked (curtains).
  const floorOccupancy: number[] = []
  for (let r = 0; r < rows; r++) {
    const fr = sr(r * 311 + 17)
    // Heavy bimodal: roughly 35% bright floors, 35% dim/empty, 30% mixed
    let occ: number
    if (fr < 0.35) occ = 0.05 + sr(r * 53) * 0.18 // mostly dark floor
    else if (fr < 0.7) occ = 0.5 + sr(r * 71) * 0.4 // active floor
    else occ = 0.25 + sr(r * 91) * 0.25 // mixed
    // Top floors (penthouses / mechanical) — fewer lights
    if (r > rows * 0.85) occ *= 0.4
    floorOccupancy.push(occ)
  }

  // Per-building "color palette bias" — some buildings skew warm (residential),
  // others cool (offices), via the seed.
  const warmBias = 0.35 + sr(999) * 0.55

  for (let r = 0; r < rows; r++) {
    // Cluster runs across this floor
    const runs: { start: number; len: number; baseIntensity: number; baseWarm: boolean }[] = []
    let c = 0
    while (c < cols) {
      const startNoise = sr(r * 999 + c * 13)
      const occ = floorOccupancy[r]
      // Probability this run is "lit" rises with floor occupancy
      const isLit = startNoise < occ + 0.05
      const runLen = 1 + Math.floor(sr(r * 17 + c * 23) * (isLit ? 4 : 3))
      if (isLit) {
        runs.push({
          start: c,
          len: Math.min(runLen, cols - c),
          baseIntensity: 0.45 + sr(r * 41 + c * 7) * 0.55,
          baseWarm: sr(r * 13 + c * 19) < warmBias,
        })
      }
      c += runLen + (isLit ? 0 : Math.floor(sr(r * 5 + c * 9) * 2))
    }

    for (let cc = 0; cc < cols; cc++) {
      // Slight horizontal jitter (break perfect grid)
      const jitterX = (sr(r * 37 + cc * 89) - 0.5) * cellW * 0.04
      const jitterY = (sr(r * 91 + cc * 53) - 0.5) * cellH * 0.06
      const wx = padX + cc * cellW + (cellW - winW) / 2 + jitterX
      const wy = padY + r * cellH + (cellH - winH) / 2 + jitterY

      // Slight per-window width variation for residential/vintage (uneven shutters)
      const wScale = facade === 'vintage' || facade === 'modern' ? 0.92 + sr(r * 7 + cc * 11) * 0.16 : 1
      const ww = winW * wScale
      const hh = winH

      // Frame
      ctx.fillStyle = frame
      ctx.fillRect(wx, wy, ww, hh)

      // Glass color (with reflection variation)
      const gr = sr(r * 73 + cc * 17)
      let glass = '#7898c0'
      if (facade === 'glass') {
        const v = 0.35 + gr * 0.4
        glass = `rgb(${Math.floor(50 + v * 60)},${Math.floor(110 + v * 70)},${Math.floor(170 + v * 60)})`
      } else if (facade === 'office') {
        const v = 0.5 + gr * 0.3
        const k = Math.floor(70 + v * 80)
        glass = `rgb(${k},${k + 6},${k + 14})`
      } else if (facade === 'modern') {
        const v = 0.5 + gr * 0.4
        const k = Math.floor(120 + v * 60)
        glass = `rgb(${k - 8},${k - 4},${k + 8})`
      } else {
        const v = 0.5 + gr * 0.3
        glass = `rgb(${Math.floor(160 + v * 50)},${Math.floor(150 + v * 50)},${Math.floor(120 + v * 30)})`
      }
      ctx.fillStyle = glass
      ctx.fillRect(wx + 1, wy + 1, ww - 2, hh - 2)

      // Is this window in a lit run?
      const run = runs.find((rr) => cc >= rr.start && cc < rr.start + rr.len)
      if (!run) continue

      // Per-window intensity variation within the run (some bright, some dim)
      const variation = 0.55 + sr(r * 211 + cc * 311) * 0.45
      const intensity = run.baseIntensity * variation

      // Pick exact color — warm yellow / cool white / dim warm / off-tone
      const colorRoll = sr(r * 17 + cc * 41 + 99)
      let cr: number, cg: number, cb: number
      if (run.baseWarm) {
        if (colorRoll < 0.6) {
          // warm yellow (incandescent)
          cr = 255
          cg = Math.floor(190 + variation * 50)
          cb = Math.floor(80 + variation * 70)
        } else if (colorRoll < 0.85) {
          // warm white
          cr = 255
          cg = Math.floor(225 + variation * 25)
          cb = Math.floor(180 + variation * 50)
        } else {
          // very dim amber (lamp behind curtain)
          cr = Math.floor(170 + variation * 50)
          cg = Math.floor(110 + variation * 40)
          cb = Math.floor(40 + variation * 30)
        }
      } else {
        if (colorRoll < 0.55) {
          // cool white (LED office)
          cr = Math.floor(220 + variation * 35)
          cg = Math.floor(235 + variation * 20)
          cb = 255
        } else if (colorRoll < 0.8) {
          // neutral white
          cr = Math.floor(235 + variation * 20)
          cg = Math.floor(235 + variation * 20)
          cb = Math.floor(225 + variation * 25)
        } else {
          // very faint blue (monitor glow)
          cr = Math.floor(80 + variation * 60)
          cg = Math.floor(120 + variation * 60)
          cb = Math.floor(180 + variation * 60)
        }
      }

      // Some lit windows are partially blocked (curtains) — paint half darker
      const blocked = sr(r * 7 + cc * 13 + 31) < 0.18
      if (blocked) {
        // Lit only on bottom or top half
        const half = sr(r + cc) < 0.5 ? 'top' : 'bottom'
        const halfH = hh * 0.5
        ec.fillStyle = `rgba(${cr},${cg},${cb},${intensity * 0.85})`
        ec.fillRect(wx, half === 'top' ? wy : wy + halfH, ww, halfH)
        // Other half barely visible
        ec.fillStyle = `rgba(${Math.floor(cr * 0.3)},${Math.floor(cg * 0.3)},${Math.floor(cb * 0.3)},${intensity * 0.25})`
        ec.fillRect(wx, half === 'top' ? wy + halfH : wy, ww, halfH)
      } else {
        ec.fillStyle = `rgba(${cr},${cg},${cb},${intensity})`
        ec.fillRect(wx, wy, ww, hh)

        // Subtle bloom halo around the brightest windows
        if (intensity > 0.78) {
          const grd = ec.createRadialGradient(wx + ww / 2, wy + hh / 2, 0, wx + ww / 2, wy + hh / 2, ww * 1.4)
          grd.addColorStop(0, `rgba(${cr},${cg},${cb},${intensity * 0.35})`)
          grd.addColorStop(1, 'rgba(0,0,0,0)')
          ec.fillStyle = grd
          ec.fillRect(wx - ww * 0.7, wy - hh * 0.7, ww * 2.4, hh * 2.4)
        }
      }
    }
  }

  // Subtle ambient glow on facade near big lit clusters (light spill)
  ec.globalCompositeOperation = 'lighter'
  for (let r = 0; r < rows; r++) {
    const occ = floorOccupancy[r]
    if (occ < 0.5) continue
    const wy = padY + r * cellH + cellH / 2
    const grd = ec.createLinearGradient(0, wy - cellH * 0.6, 0, wy + cellH * 0.6)
    grd.addColorStop(0, 'rgba(255,200,140,0)')
    grd.addColorStop(0.5, `rgba(255,200,140,${0.05 * occ})`)
    grd.addColorStop(1, 'rgba(255,200,140,0)')
    ec.fillStyle = grd
    ec.fillRect(0, wy - cellH * 0.6, 256, cellH * 1.2)
  }
  ec.globalCompositeOperation = 'source-over'

  // dirt streaks (more, varied)
  ctx.globalAlpha = 0.1
  ctx.fillStyle = '#000'
  for (let i = 0; i < 24; i++) ctx.fillRect(sr(i * 41) * 256, sr(i * 17) * 100, 0.6 + sr(i * 7) * 1.8, 180 + sr(i * 13) * 280)
  ctx.globalAlpha = 1

  const map = new THREE.CanvasTexture(cnv)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  const emissive = new THREE.CanvasTexture(em)
  emissive.colorSpace = THREE.SRGBColorSpace
  emissive.anisotropy = 4
  return { map, emissive }
}

// Cheap string hash so each named building gets a stable, unique facade seed
function nameSeed(name: string): number {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0
  return Math.abs(h % 9973) + 1
}

// Build a unique material per building (so each tower has its own window pattern,
// not the same texture repeated across the skyline).
function useBuildingMaterial(b: Landmark) {
  return useMemo(() => {
    const { map, emissive } = buildFacade(b.facade, nameSeed(b.name))
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    map.repeat.set(Math.max(1, Math.round(b.w / 4)), Math.max(1, Math.round(b.h / 6)))
    emissive.wrapS = emissive.wrapT = THREE.RepeatWrapping
    emissive.repeat.set(Math.max(1, Math.round(b.w / 4)), Math.max(1, Math.round(b.h / 6)))
    return new THREE.MeshStandardMaterial({
      map,
      emissiveMap: emissive,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.2,
      roughness: b.facade === 'glass' ? 0.18 : b.facade === 'modern' ? 0.4 : 0.7,
      metalness: b.facade === 'glass' ? 0.85 : b.facade === 'modern' ? 0.4 : 0.15,
    })
  }, [b])
}

// =====================================================================================
// Building component — recognizable silhouettes per type
// =====================================================================================

function Building({ b, nightFactor }: { b: Landmark; nightFactor: number }) {
  const mat = useBuildingMaterial(b)
  const spillRef = useRef<THREE.PointLight>(null!)

  useEffect(() => () => {
    mat.map?.dispose()
    mat.emissiveMap?.dispose()
    mat.dispose()
  }, [mat])

  // Update emissive intensity based on time + drive subtle "light spill" point
  // light near the building base for tall lit towers (gives the warm ambient
  // glow you see at the foot of a lit tower at night).
  useFrame(() => {
    mat.emissiveIntensity = 0.2 + nightFactor * 1.7
    if (spillRef.current) {
      spillRef.current.intensity = nightFactor * Math.min(1, b.h / 30) * 6
    }
  })

  // Pieces per type
  const pieces = useMemo(() => {
    const out: { pos: [number, number, number]; size: [number, number, number]; isCyl?: boolean; isAntenna?: boolean }[] = []
    if (b.type === 'tapered') {
      // Bank of America-style: main shaft + tapered top
      out.push({ pos: [0, b.h * 0.45, 0], size: [b.w, b.h * 0.9, b.d] })
      out.push({ pos: [0, b.h * 0.95, 0], size: [b.w * 0.72, b.h * 0.1, b.d * 0.72] })
      out.push({ pos: [0, b.h * 1.02, 0], size: [b.w * 0.5, b.h * 0.06, b.d * 0.5] })
    } else if (b.type === 'arched') {
      out.push({ pos: [0, b.h * 0.5, 0], size: [b.w, b.h, b.d] })
      // half-cylinder top: emulate with shorter wider cap box
      out.push({ pos: [0, b.h + 1.2, 0], size: [b.w * 0.95, 2.4, b.d * 0.6], isCyl: true })
    } else if (b.type === 'cylinder') {
      // Riverplace-style cylindrical tower
      out.push({ pos: [0, b.h * 0.5, 0], size: [b.w * 0.5, b.h, b.d * 0.5], isCyl: true })
    } else if (b.type === 'glass') {
      out.push({ pos: [0, b.h * 0.5, 0], size: [b.w, b.h, b.d] })
    } else if (b.type === 'twin') {
      out.push({ pos: [-b.w * 0.3, b.h * 0.5, 0], size: [b.w * 0.5, b.h, b.d] })
      out.push({ pos: [b.w * 0.3, b.h * 0.5, 0], size: [b.w * 0.5, b.h * 0.92, b.d] })
    } else {
      out.push({ pos: [0, b.h * 0.5, 0], size: [b.w, b.h, b.d] })
    }
    if (b.hasAntenna) out.push({ pos: [0, b.h + 5, 0], size: [0.18, 8, 0.18], isAntenna: true })
    return out
  }, [b])

  return (
    <group position={[b.x, 0, b.z]}>
      {pieces.map((p, i) =>
        p.isAntenna ? (
          <mesh key={i} position={p.pos} castShadow>
            <cylinderGeometry args={[0.1, 0.1, p.size[1], 6]} />
            <meshStandardMaterial color="#222" metalness={0.8} roughness={0.4} />
          </mesh>
        ) : p.isCyl ? (
          <mesh key={i} position={p.pos} castShadow receiveShadow material={mat}>
            <cylinderGeometry args={[p.size[0], p.size[0], p.size[1], 24]} />
          </mesh>
        ) : (
          <mesh key={i} position={p.pos} castShadow receiveShadow material={mat}>
            <boxGeometry args={p.size} />
          </mesh>
        )
      )}
      {/* Roof equipment */}
      <mesh position={[b.w * 0.15, b.h + 0.5, b.d * 0.1]} castShadow>
        <boxGeometry args={[b.w * 0.25, 1, b.d * 0.25]} />
        <meshStandardMaterial color="#333" metalness={0.4} roughness={0.7} />
      </mesh>
      {/* Warm light spill at base — subtle ambient glow at night */}
      <pointLight ref={spillRef} position={[0, 1.5, 0]} color="#ffd28a" intensity={0} distance={Math.max(8, b.w * 2.4)} decay={2} />
    </group>
  )
}

// =====================================================================================
// Bridges
// =====================================================================================

// Land approach pad — anchors a bridge end to the bank with an asphalt
// rectangle so it doesn't look like the bridge is floating in space.
function ApproachPad({ centerZ, width }: { centerZ: number; width: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, centerZ]} receiveShadow>
      <planeGeometry args={[width + 1.5, 9]} />
      <meshStandardMaterial color="#15171c" roughness={0.95} metalness={0.05} />
    </mesh>
  )
}

function LiftBridge({ b, nightFactor }: { b: BridgeSpec; nightFactor: number }) {
  const lightRef = useRef<THREE.MeshStandardMaterial>(null!)
  const railLeftRef = useRef<THREE.MeshStandardMaterial>(null!)
  const railRightRef = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(() => {
    if (lightRef.current) lightRef.current.emissiveIntensity = nightFactor * 2.4
    if (railLeftRef.current) railLeftRef.current.emissiveIntensity = nightFactor * 1.6
    if (railRightRef.current) railRightRef.current.emissiveIntensity = nightFactor * 1.6
  })
  const towerH = 13
  const deckH = 0.8
  const towerW = 1.5
  const halfZ = b.span / 2

  return (
    <group position={[b.centerX, 0, 0]}>
      {/* Land approach pads on both banks */}
      <ApproachPad centerZ={halfZ + 4} width={b.width} />
      <ApproachPad centerZ={-halfZ - 4} width={b.width} />

      {/* Deck — runs in Z direction (north-south, crossing river) */}
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[b.width, deckH, b.span]} />
        <meshStandardMaterial color="#3a4250" metalness={0.5} roughness={0.6} />
      </mesh>

      {/* Twin lift towers — straddling the river edges (z = ±9, river is 18 wide) */}
      {[-halfZ * 0.42, halfZ * 0.42].map((tz, i) => (
        <group key={i} position={[0, 0, tz]}>
          {/* East and west pylons of each tower */}
          <mesh position={[-b.width / 2 - 0.2, towerH / 2 + 1.6, 0]} castShadow>
            <boxGeometry args={[towerW, towerH, towerW]} />
            <meshStandardMaterial color="#3a6fb0" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[b.width / 2 + 0.2, towerH / 2 + 1.6, 0]} castShadow>
            <boxGeometry args={[towerW, towerH, towerW]} />
            <meshStandardMaterial color="#3a6fb0" metalness={0.4} roughness={0.5} />
          </mesh>
          {/* Horizontal cap connecting the two pylons */}
          <mesh position={[0, towerH + 1.8, 0]} castShadow>
            <boxGeometry args={[b.width + 1.4, 0.6, towerW * 1.2]} />
            <meshStandardMaterial color="#2a4880" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Lift cables (vertical) */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * (b.width / 2 - 0.4), towerH / 2 + 1.8, 0]}>
              <boxGeometry args={[0.06, towerH, 0.06]} />
              <meshStandardMaterial color="#888" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Pylon supports under deck (at intervals along the span) */}
      {[-halfZ * 0.75, -halfZ * 0.18, halfZ * 0.18, halfZ * 0.75].map((pz, i) => (
        <mesh key={i} position={[0, 0.2, pz]} castShadow>
          <boxGeometry args={[b.width + 0.2, 1.6, 1.2]} />
          <meshStandardMaterial color="#2a3242" metalness={0.4} roughness={0.7} />
        </mesh>
      ))}

      {/* Center deck light strip (warm white, Main Street style) */}
      <mesh position={[0, 1.7, 0]}>
        <boxGeometry args={[0.08, 0.06, b.span - 0.6]} />
        <meshStandardMaterial ref={lightRef} color="#fff8c0" emissive="#ffd860" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      {/* Side rail lights */}
      <mesh position={[b.width / 2 - 0.12, 1.65, 0]}>
        <boxGeometry args={[0.06, 0.06, b.span - 0.4]} />
        <meshStandardMaterial ref={railLeftRef} color="#ffd860" emissive="#ffaa30" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <mesh position={[-b.width / 2 + 0.12, 1.65, 0]}>
        <boxGeometry args={[0.06, 0.06, b.span - 0.4]} />
        <meshStandardMaterial ref={railRightRef} color="#ffd860" emissive="#ffaa30" emissiveIntensity={0} toneMapped={false} />
      </mesh>
    </group>
  )
}

function CableStayedBridge({ b, nightFactor }: { b: BridgeSpec; nightFactor: number }) {
  const railLeftRef = useRef<THREE.MeshStandardMaterial>(null!)
  const railRightRef = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(() => {
    if (railLeftRef.current) railLeftRef.current.emissiveIntensity = nightFactor * 2.6
    if (railRightRef.current) railRightRef.current.emissiveIntensity = nightFactor * 2.6
  })
  const pyH = 22
  const halfZ = b.span / 2

  // Cables fan from a pylon top down to the deck along the Z axis (north & south)
  const Cables = ({ side }: { side: -1 | 1 }) => {
    const topX = side * (b.width / 2)
    const top = new THREE.Vector3(topX, pyH, 0)
    const points: THREE.Vector3[] = []
    for (let i = 1; i <= 6; i++) {
      const dz = halfZ * 0.15 + i * (halfZ * 0.13)
      points.push(top.clone(), new THREE.Vector3(topX, 1.6, dz))
      points.push(top.clone(), new THREE.Vector3(topX, 1.6, -dz))
    }
    const geo = useMemo(() => {
      const g = new THREE.BufferGeometry()
      const arr = new Float32Array(points.length * 3)
      points.forEach((p, idx) => {
        arr[idx * 3] = p.x
        arr[idx * 3 + 1] = p.y
        arr[idx * 3 + 2] = p.z
      })
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
      return g
    }, [])
    return (
      <lineSegments geometry={geo}>
        <lineBasicMaterial color="#cce0f8" transparent opacity={0.85} />
      </lineSegments>
    )
  }

  return (
    <group position={[b.centerX, 0, 0]}>
      {/* Land approach pads */}
      <ApproachPad centerZ={halfZ + 4} width={b.width} />
      <ApproachPad centerZ={-halfZ - 4} width={b.width} />

      {/* Deck */}
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[b.width, 0.8, b.span]} />
        <meshStandardMaterial color="#cdd2da" metalness={0.4} roughness={0.45} />
      </mesh>

      {/* A-frame pylon in middle of bridge (at z=0, over middle of river) */}
      <group position={[0, 0, 0]}>
        <mesh position={[-b.width / 2 - 0.4, pyH / 2 + 1.4, 0]} rotation={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.9, pyH, 0.9]} />
          <meshStandardMaterial color="#e8eef6" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[b.width / 2 + 0.4, pyH / 2 + 1.4, 0]} rotation={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[0.9, pyH, 0.9]} />
          <meshStandardMaterial color="#e8eef6" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Top connecting cap */}
        <mesh position={[0, pyH + 1.4, 0]} castShadow>
          <boxGeometry args={[b.width + 0.8, 0.7, 1.4]} />
          <meshStandardMaterial color="#d8e0ee" metalness={0.55} roughness={0.4} />
        </mesh>
      </group>

      {/* Cables fanning along Z */}
      <Cables side={-1} />
      <Cables side={1} />

      {/* Pylon supports under deck */}
      {[-halfZ * 0.78, -halfZ * 0.42, halfZ * 0.42, halfZ * 0.78].map((pz, i) => (
        <mesh key={i} position={[0, 0.4, pz]} castShadow>
          <boxGeometry args={[b.width + 0.2, 2, 1]} />
          <meshStandardMaterial color="#2a3242" metalness={0.4} roughness={0.7} />
        </mesh>
      ))}

      {/* Acosta-style blue accent lights along both deck rails */}
      <mesh position={[b.width / 2 - 0.1, 1.95, 0]}>
        <boxGeometry args={[0.08, 0.08, b.span - 0.6]} />
        <meshStandardMaterial ref={railLeftRef} color="#5fb0ff" emissive="#5fb0ff" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <mesh position={[-b.width / 2 + 0.1, 1.95, 0]}>
        <boxGeometry args={[0.08, 0.08, b.span - 0.6]} />
        <meshStandardMaterial ref={railRightRef} color="#5fb0ff" emissive="#5fb0ff" emissiveIntensity={0} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Bridges({ nightFactor }: { nightFactor: number }) {
  return (
    <>
      {BRIDGES.map((b) =>
        b.type === 'lift' ? <LiftBridge key={b.name} b={b} nightFactor={nightFactor} /> : <CableStayedBridge key={b.name} b={b} nightFactor={nightFactor} />
      )}
    </>
  )
}

// =====================================================================================
// River — animated water plane
// =====================================================================================

// Real planar reflection of buildings + bridge lights, with wave distortion so
// it never reads as a perfect mirror. Color is tinted by the current sky bottom
// color so the river always feels in-key with the time of day.
function River({ skyBottom, stormFactor }: { skyBottom: string; stormFactor: number }) {
  // Base water color that never goes pure black — keeps reflections legible
  const baseColor = useMemo(() => new THREE.Color('#0a1c30'), [])
  const tinted = useMemo(() => baseColor.clone(), [baseColor])
  useFrame(() => {
    // Subtly mix the base water color with the bottom-of-sky color
    tinted.set(baseColor).lerp(new THREE.Color(skyBottom), 0.18)
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
      <planeGeometry args={[400, 22]} />
      <MeshReflectorMaterial
        mirror={0.78}
        // Heavier blur during storms (choppier water), lighter when calm
        blur={[400, 80 + stormFactor * 220]}
        resolution={512}
        mixBlur={1.2}
        mixStrength={2.4}
        mixContrast={1.0}
        depthScale={1.2}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color={tinted}
        roughness={0.45 + stormFactor * 0.4}
        metalness={0.45}
      />
    </mesh>
  )
}

// A second, additive ripple layer drawn just over the water — animated wave
// bands and sparkle highlights so the surface still reads as moving water on
// top of the reflection.
function RiverRipples() {
  const matRef = useRef<THREE.ShaderMaterial>(null!)
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { time: { value: 0 } },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec3 vWorldPos;
        void main() {
          float w1 = sin(vWorldPos.x * 0.32 + time * 0.7) * 0.5 + 0.5;
          float w2 = sin(vWorldPos.z * 0.22 + time * 0.55 + 1.7) * 0.5 + 0.5;
          float w3 = sin((vWorldPos.x + vWorldPos.z) * 0.10 - time * 0.4) * 0.5 + 0.5;
          float waves = w1 * 0.4 + w2 * 0.4 + w3 * 0.2;
          float sparkle = pow(waves, 10.0) * 0.45;
          float ripple = pow(waves, 3.0) * 0.05;
          vec3 col = vec3(sparkle + ripple);
          gl_FragColor = vec4(col, sparkle + ripple);
        }
      `,
    })
  }, [])
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.time.value = clock.elapsedTime
  })
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
      <planeGeometry args={[400, 22, 1, 1]} />
      <primitive object={mat} ref={matRef} attach="material" />
    </mesh>
  )
}

// =====================================================================================
// Boats moving along the river
// =====================================================================================

interface BoatDef { offset: number; speed: number; type: 'tug' | 'sail' | 'cargo'; lane: number }
const BOATS: BoatDef[] = [
  { offset: 0.0, speed: 0.025, type: 'tug', lane: 0.4 },
  { offset: 0.3, speed: 0.018, type: 'sail', lane: -0.3 },
  { offset: 0.55, speed: 0.022, type: 'cargo', lane: 0.0 },
  { offset: 0.7, speed: 0.03, type: 'tug', lane: -0.5 },
  { offset: 0.85, speed: 0.02, type: 'sail', lane: 0.2 },
]

function Boat({ def, nightFactor }: { def: BoatDef; nightFactor: number }) {
  const ref = useRef<THREE.Group>(null!)
  const lightRef = useRef<THREE.MeshStandardMaterial>(null!)
  const startX = -120
  const endX = 120
  useFrame(({ clock }) => {
    const t = ((clock.elapsedTime * def.speed + def.offset) % 1.4) - 0.2
    const x = THREE.MathUtils.lerp(startX, endX, t)
    if (!ref.current) return
    ref.current.position.set(x, 0.3 + Math.sin(clock.elapsedTime * 1.5 + def.offset * 7) * 0.08, def.lane * 5)
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.2 + def.offset * 5) * 0.04
    if (lightRef.current) lightRef.current.emissiveIntensity = nightFactor * 4
  })

  return (
    <group ref={ref}>
      {def.type === 'tug' && (
        <>
          <mesh castShadow position={[0, 0.4, 0]}>
            <boxGeometry args={[2.6, 0.7, 1.0]} />
            <meshStandardMaterial color="#aa3d28" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[-0.6, 1.1, 0]}>
            <boxGeometry args={[1.0, 0.7, 0.85]} />
            <meshStandardMaterial color="#ddd" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[-0.6, 1.65, 0]}>
            <cylinderGeometry args={[0.18, 0.22, 0.55, 8]} />
            <meshStandardMaterial color="#222" roughness={0.6} />
          </mesh>
          {/* Nav light */}
          <mesh position={[1.2, 0.85, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial ref={lightRef} color="#fff" emissive="#ffe070" emissiveIntensity={0} toneMapped={false} />
          </mesh>
        </>
      )}
      {def.type === 'sail' && (
        <>
          <mesh castShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[2.0, 0.4, 0.7]} />
            <meshStandardMaterial color="#eaeaea" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, 1.4, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 2.2, 6]} />
            <meshStandardMaterial color="#444" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[-0.45, 1.4, 0]} rotation={[0, 0, -0.3]}>
            <planeGeometry args={[1.1, 1.6]} />
            <meshStandardMaterial color="#fff" side={THREE.DoubleSide} roughness={0.7} />
          </mesh>
        </>
      )}
      {def.type === 'cargo' && (
        <>
          <mesh castShadow position={[0, 0.4, 0]}>
            <boxGeometry args={[4, 0.7, 1.4]} />
            <meshStandardMaterial color="#385070" roughness={0.7} />
          </mesh>
          <mesh castShadow position={[1.4, 1.0, 0]}>
            <boxGeometry args={[1.0, 0.7, 1.0]} />
            <meshStandardMaterial color="#ddd" roughness={0.6} />
          </mesh>
          {/* containers */}
          {[-0.6, 0, 0.6].map((cx) => (
            <mesh key={cx} castShadow position={[cx - 1.0, 0.95, 0]}>
              <boxGeometry args={[0.55, 0.4, 1.1]} />
              <meshStandardMaterial color={cx === 0 ? '#c9a84c' : '#5fb0ff'} roughness={0.7} />
            </mesh>
          ))}
        </>
      )}
    </group>
  )
}

function Boats({ nightFactor }: { nightFactor: number }) {
  return (
    <>
      {BOATS.map((b, i) => (
        <Boat key={i} def={b} nightFactor={nightFactor} />
      ))}
    </>
  )
}

// =====================================================================================
// Cars looping along bridges & roads
// =====================================================================================

interface CarPath { points: [number, number, number][]; speed: number; offset: number; color: string }
const CAR_PATHS: CarPath[] = [
  // Acosta Bridge (centerX=-36, span=38, width=5) — northbound east lane, southbound west lane
  { points: [[-37.4, 1.7, -22], [-37.4, 1.7, 22]], speed: 0.07, offset: 0.0, color: '#e02a2a' },
  { points: [[-37.4, 1.7, -22], [-37.4, 1.7, 22]], speed: 0.06, offset: 0.4, color: '#fff' },
  { points: [[-37.4, 1.7, -22], [-37.4, 1.7, 22]], speed: 0.08, offset: 0.7, color: '#3060c8' },
  { points: [[-34.6, 1.7, 22], [-34.6, 1.7, -22]], speed: 0.065, offset: 0.2, color: '#fff' },
  { points: [[-34.6, 1.7, 22], [-34.6, 1.7, -22]], speed: 0.07, offset: 0.55, color: '#222' },
  // Main Street Bridge (centerX=38, span=38, width=5)
  { points: [[36.6, 1.5, -22], [36.6, 1.5, 22]], speed: 0.07, offset: 0.0, color: '#fff' },
  { points: [[36.6, 1.5, -22], [36.6, 1.5, 22]], speed: 0.06, offset: 0.45, color: '#a02020' },
  { points: [[39.4, 1.5, 22], [39.4, 1.5, -22]], speed: 0.07, offset: 0.15, color: '#306aa8' },
  { points: [[39.4, 1.5, 22], [39.4, 1.5, -22]], speed: 0.08, offset: 0.6, color: '#fff' },
  // Riverfront road (north bank, runs east-west along x at z=12)
  { points: [[-80, 0.3, 12], [80, 0.3, 12]], speed: 0.04, offset: 0.0, color: '#fff' },
  { points: [[-80, 0.3, 12], [80, 0.3, 12]], speed: 0.045, offset: 0.3, color: '#cc5050' },
  { points: [[-80, 0.3, 12], [80, 0.3, 12]], speed: 0.038, offset: 0.55, color: '#306aa8' },
  { points: [[80, 0.3, 13.6], [-80, 0.3, 13.6]], speed: 0.04, offset: 0.1, color: '#fff' },
  { points: [[80, 0.3, 13.6], [-80, 0.3, 13.6]], speed: 0.05, offset: 0.5, color: '#222' },
  // Riverfront road (south bank, runs east-west at z=-12)
  { points: [[80, 0.3, -12], [-80, 0.3, -12]], speed: 0.045, offset: 0.0, color: '#cc5050' },
  { points: [[80, 0.3, -12], [-80, 0.3, -12]], speed: 0.04, offset: 0.45, color: '#fff' },
  { points: [[-80, 0.3, -13.6], [80, 0.3, -13.6]], speed: 0.04, offset: 0.25, color: '#fff' },
  { points: [[-80, 0.3, -13.6], [80, 0.3, -13.6]], speed: 0.05, offset: 0.65, color: '#306aa8' },
]

function Car({ path, nightFactor }: { path: CarPath; nightFactor: number }) {
  const ref = useRef<THREE.Group>(null!)
  const headRef = useRef<THREE.MeshStandardMaterial>(null!)
  const tailRef = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(({ clock }) => {
    const t = ((clock.elapsedTime * path.speed + path.offset) % 1.05) - 0.025
    const a = path.points[0]
    const b = path.points[path.points.length - 1]
    const x = THREE.MathUtils.lerp(a[0], b[0], t)
    const y = THREE.MathUtils.lerp(a[1], b[1], t)
    const z = THREE.MathUtils.lerp(a[2], b[2], t)
    if (!ref.current) return
    ref.current.position.set(x, y, z)
    // The car body is modeled long-axis along +X in its local frame, so we
    // rotate around Y so its +X faces the path direction.
    const dx = b[0] - a[0]
    const dz = b[2] - a[2]
    ref.current.rotation.y = Math.atan2(dx, dz) - Math.PI / 2
    if (headRef.current) headRef.current.emissiveIntensity = nightFactor * 6
    if (tailRef.current) tailRef.current.emissiveIntensity = nightFactor * 4
  })
  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[1.7, 0.45, 0.8]} />
        <meshStandardMaterial color={path.color} metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.32, 0]} castShadow>
        <boxGeometry args={[1.0, 0.35, 0.7]} />
        <meshStandardMaterial color={path.color} metalness={0.5} roughness={0.45} />
      </mesh>
      {/* Headlights — front of the car is +X in local frame */}
      <mesh position={[0.85, 0.05, 0.28]}>
        <boxGeometry args={[0.06, 0.12, 0.12]} />
        <meshStandardMaterial ref={headRef} color="#fff8d8" emissive="#fff" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <mesh position={[0.85, 0.05, -0.28]}>
        <boxGeometry args={[0.06, 0.12, 0.12]} />
        <meshStandardMaterial color="#fff8d8" emissive="#fff" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      {/* Taillights — rear is -X */}
      <mesh position={[-0.85, 0.06, 0.28]}>
        <boxGeometry args={[0.06, 0.1, 0.1]} />
        <meshStandardMaterial ref={tailRef} color="#ff4040" emissive="#ff2020" emissiveIntensity={0} toneMapped={false} />
      </mesh>
      <mesh position={[-0.85, 0.06, -0.28]}>
        <boxGeometry args={[0.06, 0.1, 0.1]} />
        <meshStandardMaterial color="#ff4040" emissive="#ff2020" emissiveIntensity={0} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Cars({ nightFactor }: { nightFactor: number }) {
  return (
    <>
      {CAR_PATHS.map((p, i) => (
        <Car key={i} path={p} nightFactor={nightFactor} />
      ))}
    </>
  )
}

// =====================================================================================
// Drifting clouds
// =====================================================================================

interface CloudDef { x: number; z: number; y: number; r: number; vx: number; phase: number }
function generateClouds(count = 14): CloudDef[] {
  const arr: CloudDef[] = []
  for (let i = 0; i < count; i++) {
    arr.push({
      x: (Math.random() - 0.5) * 280,
      z: -120 + Math.random() * 280,
      y: 50 + Math.random() * 25,
      r: 14 + Math.random() * 22,
      vx: 1.5 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
    })
  }
  return arr
}

function Clouds({ cover, color }: { cover: number; color: string }) {
  const groupRef = useRef<THREE.Group>(null!)
  const clouds = useMemo(() => generateClouds(16), [])

  useFrame((_, dt) => {
    const g = groupRef.current
    if (!g) return
    g.children.forEach((child, i) => {
      const c = clouds[i]
      child.position.x += c.vx * dt
      if (child.position.x > 160) child.position.x = -160
    })
  })

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => {
        // Cluster of overlapping spheres for puffy look
        const visible = (i / clouds.length) < cover + 0.3
        if (!visible) return <group key={i} position={[c.x, c.y, c.z]} />
        return (
          <group key={i} position={[c.x, c.y, c.z]} scale={[1, 0.55, 1]}>
            <mesh>
              <sphereGeometry args={[c.r, 12, 10]} />
              <meshStandardMaterial color={color} transparent opacity={0.8} roughness={1} />
            </mesh>
            <mesh position={[c.r * 0.6, c.r * 0.1, 0]}>
              <sphereGeometry args={[c.r * 0.7, 10, 8]} />
              <meshStandardMaterial color={color} transparent opacity={0.75} roughness={1} />
            </mesh>
            <mesh position={[-c.r * 0.6, c.r * 0.05, 0.2]}>
              <sphereGeometry args={[c.r * 0.65, 10, 8]} />
              <meshStandardMaterial color={color} transparent opacity={0.75} roughness={1} />
            </mesh>
            <mesh position={[0, c.r * 0.3, c.r * 0.4]}>
              <sphereGeometry args={[c.r * 0.6, 10, 8]} />
              <meshStandardMaterial color={color} transparent opacity={0.7} roughness={1} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

// =====================================================================================
// Rain (only during storm)
// =====================================================================================

function Rain({ intensity }: { intensity: number }) {
  const count = 5000
  const pointsRef = useRef<THREE.Points>(null!)
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 220
      arr[i * 3 + 1] = Math.random() * 90
      arr[i * 3 + 2] = (Math.random() - 0.5) * 200
    }
    return arr
  }, [])
  const velocities = useMemo(() => {
    const arr = new Float32Array(count)
    for (let i = 0; i < count; i++) arr[i] = 1.0 + Math.random() * 1.4
    return arr
  }, [])
  const matRef = useRef<THREE.PointsMaterial>(null!)

  useFrame(() => {
    if (!pointsRef.current) return
    if (matRef.current) matRef.current.opacity = 0.65 * intensity
    if (intensity < 0.02) return
    const arr = (pointsRef.current.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= velocities[i]
      arr[i * 3] -= 0.2
      if (arr[i * 3 + 1] < 0) {
        arr[i * 3 + 1] = 90
        arr[i * 3] = (Math.random() - 0.5) * 220
      }
    }
    ;(pointsRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial ref={matRef} color="#bcd4ff" size={0.13} transparent opacity={0} sizeAttenuation depthWrite={false} />
    </points>
  )
}

// =====================================================================================
// Lightning
// =====================================================================================

function Lightning({ active }: { active: number }) {
  const lightRef = useRef<THREE.PointLight>(null!)
  const next = useRef(2 + Math.random() * 4)
  const phase = useRef(0)
  useFrame((_, dt) => {
    if (active < 0.3 || !lightRef.current) {
      lightRef.current.intensity = 0
      return
    }
    next.current -= dt
    if (next.current <= 0) {
      phase.current = 0.22
      next.current = 3 + Math.random() * 5
      lightRef.current.position.set((Math.random() - 0.5) * 100, 60 + Math.random() * 30, -30 - Math.random() * 50)
    }
    if (phase.current > 0) {
      phase.current -= dt
      const k = phase.current
      const intensity = (k > 0.16 ? 1 : k > 0.12 ? 0.4 : k > 0.07 ? 0.85 : 0.2) * 35 * active
      lightRef.current.intensity = intensity
    } else {
      lightRef.current.intensity = 0
    }
  })
  return <pointLight ref={lightRef} color="#dce8ff" intensity={0} distance={400} decay={1.2} />
}

// =====================================================================================
// Sky dome
// =====================================================================================

function SkyDome({ topColor, bottomColor }: { topColor: string; bottomColor: string }) {
  const matRef = useRef<THREE.ShaderMaterial>(null!)
  const mat = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        topColor: { value: new THREE.Color(topColor) },
        bottomColor: { value: new THREE.Color(bottomColor) },
        offset: { value: 33 },
        exponent: { value: 0.65 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        uniform float offset;
        uniform float exponent;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition + offset).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
    })
  }, [])
  useFrame(() => {
    if (matRef.current) {
      matRef.current.uniforms.topColor.value.set(topColor)
      matRef.current.uniforms.bottomColor.value.set(bottomColor)
    }
  })
  useEffect(() => () => mat.dispose(), [mat])
  return (
    <mesh>
      <sphereGeometry args={[600, 32, 32]} />
      <primitive object={mat} ref={matRef} attach="material" />
    </mesh>
  )
}

// =====================================================================================
// Sun + Moon
// =====================================================================================

function Sun({ t }: { t: number }) {
  const ref = useRef<THREE.DirectionalLight>(null!)
  const discRef = useRef<THREE.Mesh>(null!)
  const matRef = useRef<THREE.MeshBasicMaterial>(null!)

  useEffect(() => {
    const l = ref.current
    if (!l) return
    l.shadow.mapSize.set(2048, 2048)
    l.shadow.camera.left = -110
    l.shadow.camera.right = 110
    l.shadow.camera.top = 110
    l.shadow.camera.bottom = -110
    l.shadow.camera.near = 0.5
    l.shadow.camera.far = 500
    l.shadow.bias = -0.0005
    l.shadow.normalBias = 0.04
  }, [])

  const sunHeight = getSunHeight(t)
  const sunPos = getSunPosition(t)
  const stormFactor = getStormFactor(t)
  const cover = getCloudCover(t)

  // Color shifts: low sun = warm, high sun = white
  const k = THREE.MathUtils.clamp(sunHeight, 0, 1)
  const sunColor = lerpHex('#ff7044', '#ffffff', k)
  const intensity = Math.max(0, sunHeight) * 3.5 * (1 - stormFactor * 0.7) * (1 - cover * 0.4)

  useFrame(() => {
    if (ref.current) {
      ref.current.position.set(sunPos[0], sunPos[1], sunPos[2])
      ref.current.color.set(sunColor)
      ref.current.intensity = intensity
    }
    if (discRef.current) {
      discRef.current.position.set(sunPos[0], sunPos[1], sunPos[2])
      discRef.current.visible = sunHeight > -0.05 && cover < 0.85
    }
    if (matRef.current) matRef.current.color.set(sunColor)
  })

  return (
    <>
      <directionalLight ref={ref} castShadow color={sunColor} intensity={intensity} />
      <mesh ref={discRef} position={sunPos}>
        <sphereGeometry args={[12, 24, 24]} />
        <meshBasicMaterial ref={matRef} color={sunColor} transparent opacity={0.95} toneMapped={false} />
      </mesh>
    </>
  )
}

function Moon({ t }: { t: number }) {
  const discRef = useRef<THREE.Mesh>(null!)
  const lightRef = useRef<THREE.DirectionalLight>(null!)
  const sunHeight = getSunHeight(t)
  const moonPos = getMoonPosition(t)
  const visible = sunHeight < 0.1
  const intensity = Math.max(0, -sunHeight + 0.1) * 0.4
  useFrame(() => {
    if (discRef.current) {
      discRef.current.position.set(moonPos[0], moonPos[1], moonPos[2])
      discRef.current.visible = visible
    }
    if (lightRef.current) {
      lightRef.current.position.set(moonPos[0], moonPos[1], moonPos[2])
      lightRef.current.intensity = intensity
    }
  })
  return (
    <>
      <directionalLight ref={lightRef} color="#aac0e0" intensity={intensity} />
      <mesh ref={discRef} position={moonPos}>
        <sphereGeometry args={[8, 20, 20]} />
        <meshBasicMaterial color="#e8edf4" toneMapped={false} />
      </mesh>
    </>
  )
}

// =====================================================================================
// Camera — slow orbit around the skyline
// =====================================================================================

function CinematicCamera({ t }: { t: number }) {
  const { camera } = useThree()
  useFrame(({ clock }) => {
    const time = clock.elapsedTime
    // Camera orbits in an arc on the south side (z<0), looking north at downtown
    const orbitT = (t * 1.6 + time * 0.018) % 1
    const angle = -Math.PI * 0.45 + orbitT * Math.PI * 0.25 // sweep gentle 45 degrees
    const radius = 95
    const x = Math.sin(angle) * radius
    const z = -Math.cos(angle) * radius - 35
    const y = 30 + Math.sin(time * 0.12) * 2
    camera.position.set(x, y, z)
    camera.lookAt(0, 14, 20)
  })
  return null
}

// =====================================================================================
// Ground
// =====================================================================================

function Ground({ groundColor }: { groundColor: string }) {
  return (
    <>
      {/* North bank */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 60]} receiveShadow>
        <planeGeometry args={[400, 100]} />
        <meshStandardMaterial color={groundColor} roughness={0.95} />
      </mesh>
      {/* South bank */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} receiveShadow>
        <planeGeometry args={[400, 100]} />
        <meshStandardMaterial color={groundColor} roughness={0.95} />
      </mesh>
      {/* Far surrounding terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[1500, 1500]} />
        <meshStandardMaterial color={groundColor} roughness={1} />
      </mesh>
    </>
  )
}

// =====================================================================================
// Top-level scene
// =====================================================================================

function Scene({ t }: { t: number }) {
  const sky = getSkyState(t)
  const cover = getCloudCover(t)
  const rain = getRainIntensity(t)
  const storm = getStormFactor(t)
  const nightFactor = getNightFactor(t)

  const { scene } = useThree()
  useEffect(() => {
    // Exponential fog gives much nicer atmospheric perspective (distant
    // objects desaturate into the sky color naturally) than linear Fog.
    scene.fog = new THREE.FogExp2(sky.fog, 0.0048)
  }, [scene])
  useFrame(() => {
    const f = scene.fog as THREE.FogExp2 | null
    if (!f) return
    f.color.set(sky.fog)
    // Denser during storms, lighter on clear midday — but never zero so
    // distant buildings always feel like they're in air, not vacuum.
    f.density = 0.0042 + storm * 0.006 + cover * 0.0012 + Math.max(0, 1 - getSunHeight(t)) * 0.001
  })

  // Ground tint shifts subtly with time
  const groundColor = lerpHex('#15171f', '#3a4250', Math.max(0, getSunHeight(t)))
  // Cloud color: white in day, gray in storm, pink in dawn/dusk
  const cloudColor = lerpHex('#dde6f4', sky.bottom, storm * 0.7 + (1 - getSunHeight(t)) * 0.3)

  return (
    <>
      <CinematicCamera t={t} />
      <SkyDome topColor={sky.top} bottomColor={sky.bottom} />
      <Sun t={t} />
      <Moon t={t} />
      {nightFactor > 0.5 && <Stars radius={500} depth={50} count={1500} factor={3} fade speed={0.4} />}

      <ambientLight intensity={sky.ambient} color={sky.top} />
      <hemisphereLight color={sky.top} groundColor={groundColor} intensity={0.35} />
      <Lightning active={storm} />

      <Ground groundColor={groundColor} />
      <River skyBottom={sky.bottom} stormFactor={storm} />
      <RiverRipples />

      {NORTH_BANK.map((b) => (
        <Building key={b.name} b={b} nightFactor={nightFactor} />
      ))}
      {SOUTH_BANK.map((b) => (
        <Building key={b.name} b={b} nightFactor={nightFactor} />
      ))}

      <Bridges nightFactor={nightFactor} />
      <Boats nightFactor={nightFactor} />
      <Cars nightFactor={nightFactor} />

      <Clouds cover={cover} color={cloudColor} />
      <Rain intensity={rain} />

      <EffectComposer>
        <Bloom intensity={0.55 + nightFactor * 0.5} luminanceThreshold={0.55} luminanceSmoothing={0.22} mipmapBlur />
        <Vignette eskil={false} offset={0.18} darkness={0.7} />
      </EffectComposer>
    </>
  )
}

// =====================================================================================
// Main exported component
// =====================================================================================

export default function CinematicSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(0)

  const period = getCurrentPeriod(t)
  const sky = useMemo(() => getSkyState(t), [t])

  useEffect(() => {
    // Auto-play: t advances from 0 → 1 over CYCLE_SECONDS, then loops back
    // to 0 (camera and sky wrap seamlessly because angle and color keys are
    // periodic). Only runs while the section is on screen, so it doesn't
    // burn cycles when the user is elsewhere on the page.
    const CYCLE_SECONDS = 70
    let rafId = 0
    let visible = true
    let startTime = performance.now()

    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !visible) {
          // When the section comes back into view, restart the clock so the
          // cycle continues from the same fractional t (no jump).
          startTime = performance.now() - (((performance.now() - startTime) / 1000) % CYCLE_SECONDS) * 1000
        }
        visible = e.isIntersecting
      },
      { threshold: 0.02 },
    )
    if (sectionRef.current) obs.observe(sectionRef.current)

    const tick = () => {
      if (visible) {
        const elapsed = (performance.now() - startTime) / 1000
        const progress = (elapsed / CYCLE_SECONDS) % 1
        setT(progress)
        const bar = document.getElementById('cinema-progress')
        if (bar) bar.style.width = `${progress * 100}%`
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      obs.disconnect()
    }
  }, [])

  // Period index for indicator
  const periodIndex = PERIODS.indexOf(period)

  return (
    <section
      id="buildings"
      ref={sectionRef}
      style={{ position: 'relative', height: '200vh', background: 'var(--color-void)' }}
    >
      <div style={{ position: 'sticky', top: 0, width: '100%', height: '100vh', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <Canvas
            shadows
            dpr={[1, 1.75]}
            gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
            camera={{ position: [0, 30, -90], fov: 38, near: 0.5, far: 1500 }}
          >
            <Suspense fallback={null}>
              <Scene t={t} />
            </Suspense>
          </Canvas>
        </div>

        {/* Subtle gradient for legibility */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'linear-gradient(to bottom, rgba(2,4,8,0.45) 0%, transparent 22%, transparent 65%, rgba(2,4,8,0.92) 100%)',
          }}
        />

        {/* Period indicator dots */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: '48px',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            zIndex: 20,
          }}
        >
          {PERIODS.map((p, i) => (
            <div
              key={p.title}
              style={{
                width: i === periodIndex ? '8px' : '5px',
                height: i === periodIndex ? '8px' : '5px',
                borderRadius: '50%',
                background: i === periodIndex ? sky.bottom : 'rgba(255,255,255,0.25)',
                transition: 'all 0.4s ease',
                boxShadow: i === periodIndex ? `0 0 14px ${sky.bottom}` : 'none',
              }}
            />
          ))}
        </div>

        {/* Vertical label */}
        <div style={{ position: 'absolute', top: '50%', left: '36px', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.3em',
              color: 'rgba(255,255,255,0.5)',
              textTransform: 'uppercase',
              writingMode: 'vertical-rl',
            }}
          >
            Jacksonville Digital Twin · {period.clock}
          </span>
        </div>

        {/* Bottom content area — sits in a clean dark gradient backdrop "card"
            with NO blur filter on the text itself. The card sits BEHIND the
            text via z-index, so anything blurry is the background, never the
            text. */}
        <div
          style={{
            position: 'absolute',
            bottom: '60px',
            left: '60px',
            maxWidth: '560px',
            zIndex: 20,
            // Solid backdrop gradient gives us guaranteed contrast without
            // backdrop-filter (which would smear the text).
            background:
              'linear-gradient(135deg, rgba(2,4,8,0.78) 0%, rgba(2,4,8,0.55) 60%, rgba(2,4,8,0.35) 100%)',
            padding: '24px 30px 26px 30px',
            borderLeft: `2px solid ${sky.bottom}`,
            borderRadius: '0 6px 6px 0',
            boxShadow: '0 24px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04)',
            // Crisp font rendering — no GPU scaling tricks
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            textRendering: 'optimizeLegibility',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.28em',
              color: sky.bottom,
              textTransform: 'uppercase',
              marginBottom: '12px',
              transition: 'color 0.4s ease',
              textShadow: '0 1px 2px rgba(0,0,0,0.85)',
            }}
          >
            {period.tag}
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(30px, 4vw, 50px)',
              fontWeight: 700,
              color: '#ffffff',
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              marginBottom: '10px',
              // Tight shadow for sharpness rather than a soft halo
              textShadow: '0 2px 4px rgba(0,0,0,0.85), 0 1px 1px rgba(0,0,0,0.95)',
            }}
          >
            {period.title}
            <br />
            <span
              style={{
                background: `linear-gradient(135deg, ${sky.bottom}, #ffffff)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                // gradient-text loses text-shadow, so add a hard drop via filter
                filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.7))',
              }}
            >
              {period.subtitle}
            </span>
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14.5px',
              color: 'rgba(255,255,255,0.95)',
              lineHeight: 1.7,
              fontWeight: 400,
              maxWidth: '460px',
              textShadow: '0 1px 2px rgba(0,0,0,0.85)',
            }}
          >
            {period.desc}
          </p>
        </div>

        {/* Big clock */}
        <div style={{ position: 'absolute', bottom: '72px', right: '60px', textAlign: 'right', pointerEvents: 'none' }}>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '72px',
              fontWeight: 900,
              color: 'rgba(255,255,255,0.12)',
              lineHeight: 1,
              letterSpacing: '-0.04em',
            }}
          >
            {period.clock}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.2em',
              color: 'rgba(255,255,255,0.5)',
              textTransform: 'uppercase',
            }}
          >
            {Math.round(t * 100)}% of Day
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '2px', background: 'rgba(255,255,255,0.08)' }}>
          <div
            id="cinema-progress"
            style={{
              height: '100%',
              background: `linear-gradient(to right, ${sky.bottom}, white)`,
              width: '0%',
              transition: 'width 0.12s linear',
            }}
          />
        </div>
      </div>
    </section>
  )
}
