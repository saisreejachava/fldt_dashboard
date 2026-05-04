import { useEffect, useRef } from 'react'

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    let W = canvas.width = window.innerWidth
    let H = canvas.height = window.innerHeight

    const onResize = () => {
      W = canvas.width = window.innerWidth
      H = canvas.height = window.innerHeight
    }
    window.addEventListener('resize', onResize)

    // Sky cycle is fully automatic — phase animates 0 (deep night) → 1 (full day)
    // and back over CYCLE_SECONDS using a smooth cosine ping-pong, completely
    // independent of scroll. Frame-rate independent via performance.now().
    const CYCLE_SECONDS = 18
    const startTime = performance.now()

    const stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * 1600, y: Math.random() * 600,
      r: Math.random() * 1.3 + 0.2, a: Math.random(), speed: Math.random() * 0.005 + 0.001,
    }))

    interface Spec {
      hasSpire: boolean
      hasSetback: boolean
      hasCrown: boolean
      acBoxes: { x: number; w: number; h: number }[]
      setbackW: number
      setbackH: number
      spireH: number
      blinkOffset: number
      mullions: number
      floorBands: number
    }
    interface Building {
      x: number; w: number; h: number; layer: number
      windows: { wx: number; wy: number; lit: boolean; flicker: number; warm: number; bright: number }[]
      spec: Spec
    }
    const buildings: Building[] = []

    // Deterministic per-building random so the same building always renders the
    // same rooftop/spire/AC config (no flicker between frames).
    const mkRng = (seed: number) => {
      let s = seed | 0
      return () => {
        s = (s * 9301 + 49297) % 233280
        return s / 233280
      }
    }

    const mkSpec = (b: { x: number; w: number; h: number }, layer: number): Spec => {
      const rnd = mkRng(b.x * 7 + b.h * 13 + (layer + 1) * 31)
      const isTall = b.h >= 240
      const isMid = b.h >= 160 && b.h < 240

      const hasSpire = isTall && rnd() > 0.45
      const hasSetback = isTall && !hasSpire && rnd() > 0.35
      const hasCrown = !hasSetback && !hasSpire && b.h >= 200 && rnd() > 0.45

      const acCount = (isMid && !hasSpire) ? Math.floor(rnd() * 3) + 1 : 0
      const acBoxes: Spec['acBoxes'] = []
      for (let i = 0; i < acCount; i++) {
        acBoxes.push({
          x: 8 + rnd() * Math.max(2, b.w - 22),
          w: 8 + rnd() * 6,
          h: 5 + rnd() * 4,
        })
      }

      return {
        hasSpire,
        hasSetback,
        hasCrown,
        acBoxes,
        setbackW: hasSetback ? b.w * (0.5 + rnd() * 0.25) : 0,
        setbackH: hasSetback ? 24 + rnd() * 32 : 0,
        spireH: hasSpire ? 30 + rnd() * 55 : 0,
        blinkOffset: rnd() * 6.28,
        mullions: b.w >= 70 ? 2 : b.w >= 40 ? 1 : 0,
        floorBands: Math.max(0, Math.floor(b.h / 75) - 1),
      }
    }

    const bgData = [
      { x: 0, w: 70, h: 240 }, { x: 80, w: 55, h: 180 }, { x: 145, w: 90, h: 310 },
      { x: 245, w: 60, h: 220 }, { x: 315, w: 80, h: 165 }, { x: 405, w: 100, h: 290 },
      { x: 515, w: 65, h: 250 }, { x: 590, w: 85, h: 340 }, { x: 685, w: 70, h: 210 },
      { x: 765, w: 110, h: 270 }, { x: 885, w: 55, h: 185 }, { x: 950, w: 85, h: 305 },
      { x: 1045, w: 75, h: 245 }, { x: 1130, w: 65, h: 195 }, { x: 1205, w: 90, h: 265 },
      { x: 1305, w: 60, h: 220 }, { x: 1375, w: 80, h: 175 }, { x: 1465, w: 95, h: 295 },
    ]
    const midData = [
      { x: -10, w: 120, h: 160 }, { x: 120, w: 70, h: 130 }, { x: 200, w: 140, h: 190 },
      { x: 350, w: 90, h: 150 }, { x: 450, w: 175, h: 210 }, { x: 635, w: 105, h: 160 },
      { x: 750, w: 160, h: 185 }, { x: 920, w: 80, h: 145 }, { x: 1010, w: 125, h: 195 },
      { x: 1145, w: 140, h: 175 }, { x: 1295, w: 70, h: 155 }, { x: 1375, w: 110, h: 150 },
    ]

    const makeWindows = (x: number, w: number, h: number, baseY: number) => {
      const ws: Building['windows'] = []
      // Per-floor "occupancy" — some floors are mostly lit, some mostly dark
      // (mimics real office buildings at night where some floors are active).
      const floorY: number[] = []
      for (let wy = baseY - h + 20; wy < baseY - 18; wy += 16) floorY.push(wy)
      const floorOccupancy = floorY.map(() => Math.random())
      floorY.forEach((wy, fi) => {
        const occ = floorOccupancy[fi]
        for (let wx = x + 7; wx < x + w - 7; wx += 13) {
          // Lit probability blends global (~0.5) with the floor's occupancy.
          const litProb = 0.18 + occ * 0.7
          ws.push({
            wx,
            wy,
            lit: Math.random() < litProb,
            flicker: Math.random() * 100,
            warm: Math.random(), // 0 = cool white, 1 = warm yellow
            bright: 0.55 + Math.random() * 0.45,
          })
        }
      })
      return ws
    }

    bgData.forEach(b => buildings.push({ ...b, layer: 0, spec: mkSpec(b, 0), windows: makeWindows(b.x, b.w, b.h, 900) }))
    midData.forEach(b => buildings.push({ ...b, layer: 1, spec: mkSpec(b, 1), windows: makeWindows(b.x, b.w, b.h, 900) }))

    const waterParticles = Array.from({ length: 70 }, () => ({
      x: Math.random() * 1600, y: 720 + Math.random() * 55,
      vx: (Math.random() - 0.5) * 0.25, a: Math.random() * 0.4 + 0.1, size: Math.random() * 2.5 + 0.8,
    }))

    // Boats on the river — silhouette hulls with running lights, wakes,
    // mast (sailboat) and reflection. yOffset is 0..1 across the water area
    // (0 = right at the horizon, 1 = at the bottom of the screen). Boats
    // closer to the camera (larger yOffset) render larger.
    interface Boat {
      x: number
      yOffset: number
      speed: number
      baseSize: number
      type: 'motor' | 'sail' | 'barge'
      blinkSeed: number
    }
    const boats: Boat[] = [
      { x: 200,  yOffset: 0.18, speed: 0.18,  baseSize: 14, type: 'motor', blinkSeed: 0.0 },
      { x: 850,  yOffset: 0.42, speed: -0.12, baseSize: 22, type: 'sail',  blinkSeed: 1.7 },
      { x: 1300, yOffset: 0.30, speed: 0.24,  baseSize: 30, type: 'barge', blinkSeed: 3.1 },
      { x: 500,  yOffset: 0.58, speed: -0.09, baseSize: 12, type: 'motor', blinkSeed: 0.8 },
    ]

    const bokeh = Array.from({ length: 8 }, () => ({
      x: Math.random() * 1600, y: Math.random() * 450,
      r: 20 + Math.random() * 60, a: Math.random() * 0.08 + 0.02, speed: (Math.random() - 0.5) * 0.2,
    }))

    let t = 0

    const li = (a: number, b: number, t: number) => Math.round(a + (b - a) * Math.max(0, Math.min(1, t)))

    const draw = () => {
      t += 0.005
      ctx.clearRect(0, 0, W, H)

      // Smooth ping-pong: cosine wave over CYCLE_SECONDS gives a continuous
      // night → dawn → day → dusk → night loop for the SKY colors.
      const elapsed = (performance.now() - startTime) / 1000
      const phase = 0.5 - 0.5 * Math.cos((elapsed / CYCLE_SECONDS) * Math.PI * 2)
      const baseY = H * 0.78

      // The SUN gets its own monotonic 0..1 day progress so it always moves
      // east → zenith → west and then (invisibly, below horizon) loops back to
      // the east. Fixes the previous "pendulum" issue where the sun reversed
      // direction every half-cycle.
      const dayProgress = (elapsed / CYCLE_SECONDS) % 1
      const sunArc = Math.sin(dayProgress * Math.PI)              // 0..1..0
      const sunVis = Math.min(1, Math.max(0, sunArc / 0.15))       // fade in/out near horizon
      const sunX = W * (0.08 + dayProgress * 0.84)                 // monotonic L → R
      const sunY = H * (0.80 - 0.62 * sunArc)                      // arcs up over horizon

      // Sky
      const sg = ctx.createLinearGradient(0, 0, 0, H * 0.78)
      if (phase < 0.3) {
        const p = phase / 0.3
        sg.addColorStop(0, `rgb(${li(3,12,p)},${li(5,6,p)},${li(15,28,p)})`)
        sg.addColorStop(0.4, `rgb(${li(6,22,p)},${li(8,12,p)},${li(22,45,p)})`)
        sg.addColorStop(0.75, `rgb(${li(12,48,p)},${li(14,20,p)},${li(35,72,p)})`)
        sg.addColorStop(1, `rgb(${li(18,90,p)},${li(20,35,p)},${li(50,95,p)})`)
      } else if (phase < 0.65) {
        const p = (phase - 0.3) / 0.35
        sg.addColorStop(0, `rgb(${li(12,8,p)},${li(6,15,p)},${li(28,42,p)})`)
        sg.addColorStop(0.35, `rgb(${li(22,40,p)},${li(12,20,p)},${li(45,38,p)})`)
        sg.addColorStop(0.65, `rgb(${li(90,180,p)},${li(35,80,p)},${li(95,35,p)})`)
        sg.addColorStop(1, `rgb(${li(200,255,p)},${li(90,160,p)},${li(30,60,p)})`)
      } else {
        const p = (phase - 0.65) / 0.35
        sg.addColorStop(0, `rgb(${li(8,25,p)},${li(15,80,p)},${li(42,160,p)})`)
        sg.addColorStop(0.4, `rgb(${li(40,80,p)},${li(20,140,p)},${li(38,210,p)})`)
        sg.addColorStop(0.75, `rgb(${li(180,220,p)},${li(80,180,p)},${li(35,120,p)})`)
        sg.addColorStop(1, `rgb(${li(255,240,p)},${li(160,210,p)},${li(60,160,p)})`)
      }
      ctx.fillStyle = sg
      ctx.fillRect(0, 0, W, H)

      // Stars
      const starAlpha = Math.max(0, 1 - phase / 0.5)
      if (starAlpha > 0) {
        stars.forEach(s => {
          s.a += s.speed
          const alpha = starAlpha * (0.4 + 0.6 * Math.sin(s.a))
          ctx.beginPath()
          ctx.arc(s.x * (W / 1600), s.y * (H / 900), s.r, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255,255,240,${alpha})`
          ctx.fill()
        })
      }

      // Bokeh orbs (dawn)
      bokeh.forEach(b => {
        b.x += b.speed
        if (b.x < -100) b.x = 1700
        if (b.x > 1700) b.x = -100
        const ba = b.a * Math.max(0, Math.sin(phase * Math.PI))
        if (ba > 0.005) {
          const bx = b.x * (W / 1600), by = b.y * (H / 900)
          const grad = ctx.createRadialGradient(bx, by, 0, bx, by, b.r)
          grad.addColorStop(0, `rgba(200,140,220,${ba})`)
          grad.addColorStop(1, 'rgba(200,140,220,0)')
          ctx.fillStyle = grad
          ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill()
        }
      })

      // Horizon glow — follows the sun's x position so the warm haze
      // is always *under* the sun (rising in the east, setting in the west),
      // not stuck in the middle of the sky.
      const isLowSun = sunArc < 0.45
      const glowHue = isLowSun ? `255,140,60` : `255,200,90`
      const hg = ctx.createRadialGradient(sunX, H * 0.73, 0, sunX, H * 0.73, W * 0.55)
      const ga = 0.06 + 0.22 * sunArc + 0.18 * (1 - sunArc) * sunVis + 0.03 * Math.sin(t * 0.3)
      hg.addColorStop(0, `rgba(${glowHue},${ga})`)
      hg.addColorStop(0.45, `rgba(${glowHue},${ga * 0.22})`)
      hg.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H)

      // Sun — proper east → zenith → west arc with cinematic color shift.
      // sunX, sunY, sunArc, sunVis already computed at top of frame.
      if (sunVis > 0.02) {
        const sr = 13 + sunArc * 22

        // Color temperature: deep red-orange at the horizon (Rayleigh
        // scattering through more atmosphere) → brilliant warm white at noon.
        const warmth = Math.max(0, 1 - sunArc * 1.4) // 1 at horizon, 0 at zenith
        const sR = 255
        const sG = Math.round(252 - warmth * 80)
        const sB = Math.round(220 - warmth * 160)

        // Outer atmospheric halo — much larger when sun is low (sunrise/set
        // bloom is huge in real photography because of long air-mass).
        const haloR = sr * (4 + warmth * 3.5)
        const haloG = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, haloR)
        haloG.addColorStop(0, `rgba(${sR},${sG},${sB},${sunVis * (0.55 + sunArc * 0.35)})`)
        haloG.addColorStop(0.18, `rgba(${sR},${Math.round(sG * 0.78)},${Math.round(sB * 0.55)},${sunVis * (0.28 + sunArc * 0.22)})`)
        haloG.addColorStop(0.55, `rgba(255,150,55,${sunVis * (0.08 + warmth * 0.18)})`)
        haloG.addColorStop(1, 'rgba(255,120,30,0)')
        ctx.fillStyle = haloG; ctx.fillRect(0, 0, W, H)

        // Sun disc
        ctx.beginPath(); ctx.arc(sunX, sunY, sr, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${sR},${Math.min(255, sG + 5)},${Math.min(255, sB + 28)},${sunVis * (0.85 + sunArc * 0.15)})`
        ctx.fill()

        // Hot inner core (slightly off-white, brightest pixel of the scene)
        ctx.beginPath(); ctx.arc(sunX, sunY, sr * 0.55, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,${245 - Math.round(warmth * 40)},${sunVis * 0.45})`
        ctx.fill()

        // Vertical "sun pillar" reflection on the river (only when sun is
        // close to horizon — classic sunset shot).
        if (warmth > 0.3 && sunY > H * 0.55) {
          const pillarH = H - baseY
          const pg = ctx.createLinearGradient(sunX, baseY, sunX, baseY + pillarH)
          pg.addColorStop(0, `rgba(${sR},${sG},${sB},${sunVis * warmth * 0.45})`)
          pg.addColorStop(0.4, `rgba(${sR},${sG},${sB},${sunVis * warmth * 0.18})`)
          pg.addColorStop(1, 'rgba(0,0,0,0)')
          ctx.fillStyle = pg
          const pw = sr * (3 + warmth * 4)
          ctx.fillRect(sunX - pw / 2, baseY, pw, pillarH)
        }
      }

      // ===== Realistic building renderer =====
      // Single helper used by all three layers. Adds:
      //  - vertical gradient body (top reflects sky, bottom shadowed)
      //  - right-edge dark shadow + left-edge subtle highlight
      //  - structural mullions and horizontal floor bands
      //  - lit windows with warm/cool color temperature, halo on brightest
      //  - rooftop "crown" LED band, stepped setbacks, antenna spires with
      //    blinking aviation lights, and AC units
      const drawBuilding = (
        b: Building,
        baseR: number,
        baseG: number,
        baseB: number,
        alpha: number,
        windowAlpha: number,
        layer: number,
      ) => {
        const sx = W / 1600
        const sy = H / 900
        const bh = b.h * sy
        const bx = b.x * sx
        const bw = b.w * sx
        const topY = baseY - bh

        // --- Body with vertical gradient (top mixes a hint of sky color) ---
        const skyTopR = phase < 0.4 ? 12 : phase < 0.7 ? 80 : 60
        const skyTopG = phase < 0.4 ? 10 : phase < 0.7 ? 50 : 110
        const skyTopB = phase < 0.4 ? 30 : phase < 0.7 ? 35 : 180
        const topR = Math.min(255, baseR + 14 + skyTopR * 0.04) | 0
        const topG = Math.min(255, baseG + 12 + skyTopG * 0.04) | 0
        const topB = Math.min(255, baseB + 18 + skyTopB * 0.05) | 0
        const bg = ctx.createLinearGradient(bx, topY, bx, baseY)
        bg.addColorStop(0, `rgba(${topR},${topG},${topB},${alpha})`)
        bg.addColorStop(0.45, `rgba(${baseR},${baseG},${baseB},${alpha})`)
        bg.addColorStop(1, `rgba(${Math.max(0, baseR - 18) | 0},${Math.max(0, baseG - 14) | 0},${Math.max(0, baseB - 10) | 0},${Math.min(1, alpha + 0.04)})`)
        ctx.fillStyle = bg
        ctx.fillRect(bx, topY, bw, bh)

        // --- Side shading (3D feel) ---
        const shadowW = Math.max(2, bw * 0.04)
        ctx.fillStyle = `rgba(0,0,0,${0.18 + 0.04 * (1 - phase)})`
        ctx.fillRect(bx + bw - shadowW, topY, shadowW, bh)
        ctx.fillStyle = `rgba(255,255,255,${0.04 + 0.03 * phase})`
        ctx.fillRect(bx, topY, 1, bh)

        // --- Mullions (vertical structural lines, layers 0/1 only) ---
        if (layer < 2 && b.spec.mullions > 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.18)'
          for (let i = 1; i <= b.spec.mullions; i++) {
            const mx = bx + (bw / (b.spec.mullions + 1)) * i
            ctx.fillRect(mx, topY, 1, bh)
          }
        }

        // --- Floor bands (horizontal divisions every ~6 floors) ---
        if (layer < 2 && b.spec.floorBands > 0) {
          ctx.fillStyle = 'rgba(0,0,0,0.13)'
          for (let i = 1; i <= b.spec.floorBands; i++) {
            const fy = topY + (bh / (b.spec.floorBands + 1)) * i
            ctx.fillRect(bx + 1, fy, bw - 2, 1)
          }
        }

        // --- Lit windows (layers 0/1) ---
        // Larger, brighter, with a wider radial halo so the towers actually
        // glow at night (not just the river reflections).
        if (layer < 2 && windowAlpha > 0.04) {
          const winW = layer === 0 ? 5 : 6
          const winH = layer === 0 ? 7 : 8
          for (let i = 0; i < b.windows.length; i++) {
            const w = b.windows[i]
            if (!w.lit) continue
            const wx = w.wx * sx
            // Convert source y (ground at 900) → screen y. Windows live in
            // building source rows (900 - b.h + 20) .. (900 - 18), so the
            // screen position is baseY + (w.wy - 900) * sy. The previous
            // formula included a stray "+ bh" that pushed all windows below
            // the building into the river.
            const wy = baseY + (w.wy - 900) * sy
            const fl = Math.sin(t * 2 + w.flicker) > 0.96
            // Color temperature (warm office vs cool fluorescent)
            const r = w.warm > 0.5 ? 255 : 230
            const g = w.warm > 0.5 ? 220 : 235
            const bl2 = w.warm > 0.5 ? 130 : 220
            // Boosted: was 0.55 base, now 0.95 — windows actually visible
            const wAlpha = Math.min(1, windowAlpha * w.bright * (fl ? 1.2 : 0.95))
            ctx.fillStyle = `rgba(${r},${g},${bl2},${wAlpha})`
            ctx.fillRect(wx, wy, winW, winH)
            // Wider halo on most lit windows (was only the brightest)
            if (w.bright > 0.55 && wAlpha > 0.25) {
              const hr = 11 + w.bright * 4
              const cx = wx + winW / 2
              const cy = wy + winH / 2
              const hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, hr)
              hg.addColorStop(0, `rgba(${r},${g},${bl2},${wAlpha * 0.65})`)
              hg.addColorStop(0.5, `rgba(${r},${g},${bl2},${wAlpha * 0.18})`)
              hg.addColorStop(1, `rgba(${r},${g},${bl2},0)`)
              ctx.fillStyle = hg
              ctx.beginPath()
              ctx.arc(cx, cy, hr, 0, Math.PI * 2)
              ctx.fill()
            }
          }
        }

        // --- Rooftop: crown / setback / spire / AC units ---
        // LED crown band (lit at night, dim during day)
        if (b.spec.hasCrown) {
          const ca = (1 - phase) * 0.55 + 0.15
          ctx.fillStyle = `rgba(255,180,90,${ca})`
          ctx.fillRect(bx + 2, topY, Math.max(0, bw - 4), 2)
        }
        // Stepped setback box on top
        if (b.spec.hasSetback) {
          const sw = b.spec.setbackW * sx
          const sh = b.spec.setbackH * sy
          const sxx = bx + (bw - sw) / 2
          const sg = ctx.createLinearGradient(sxx, topY - sh, sxx, topY)
          sg.addColorStop(0, `rgba(${Math.min(255, baseR + 18) | 0},${Math.min(255, baseG + 16) | 0},${Math.min(255, baseB + 22) | 0},${alpha})`)
          sg.addColorStop(1, `rgba(${baseR},${baseG},${baseB},${alpha})`)
          ctx.fillStyle = sg
          ctx.fillRect(sxx, topY - sh, sw, sh)
          ctx.fillStyle = 'rgba(0,0,0,0.2)'
          ctx.fillRect(sxx + sw - Math.max(1.5, sw * 0.05), topY - sh, Math.max(1.5, sw * 0.05), sh)
        }
        // Antenna spire with blinking aviation light
        if (b.spec.hasSpire) {
          const sh = b.spec.spireH * sy
          const cx = bx + bw / 2
          ctx.fillStyle = 'rgba(20,25,40,0.95)'
          ctx.fillRect(cx, topY - sh, 1.5, sh)
          const blinkOn = Math.sin(t * 1.5 + b.spec.blinkOffset) > 0.7
          if (blinkOn) {
            ctx.fillStyle = 'rgba(255,40,40,0.95)'
            ctx.beginPath()
            ctx.arc(cx + 0.5, topY - sh, 2.4, 0, Math.PI * 2)
            ctx.fill()
            const grad = ctx.createRadialGradient(cx + 0.5, topY - sh, 0, cx + 0.5, topY - sh, 10)
            grad.addColorStop(0, 'rgba(255,40,40,0.55)')
            grad.addColorStop(1, 'rgba(255,40,40,0)')
            ctx.fillStyle = grad
            ctx.beginPath()
            ctx.arc(cx + 0.5, topY - sh, 10, 0, Math.PI * 2)
            ctx.fill()
          }
        }
        // Rooftop AC boxes
        for (let i = 0; i < b.spec.acBoxes.length; i++) {
          const box = b.spec.acBoxes[i]
          const ax = bx + box.x * (bw / b.w)
          const aw = box.w * (bw / b.w)
          const ah = box.h * sy
          ctx.fillStyle = 'rgba(15,20,32,0.95)'
          ctx.fillRect(ax, topY - ah, aw, ah)
          ctx.fillStyle = 'rgba(255,255,255,0.05)'
          ctx.fillRect(ax, topY - ah, aw, 1)
        }
      }

      // Background buildings (layer 0) — most distant, hazy
      buildings.filter(b => b.layer === 0).forEach(b => {
        const r = phase > 0.5 ? li(8, 40, (phase - 0.5) / 0.5) : 8
        const g = phase > 0.5 ? li(16, 50, (phase - 0.5) / 0.5) : 16
        const bl = phase > 0.5 ? li(38, 70, (phase - 0.5) / 0.5) : 38
        const wa = Math.max(0, 1 - phase / 0.7)
        drawBuilding(b, r, g, bl, 0.92, wa, 0)
      })

      // Water
      const wg = ctx.createLinearGradient(0, baseY, 0, H)
      if (phase < 0.4) {
        wg.addColorStop(0, 'rgba(8,22,55,0.97)'); wg.addColorStop(1, 'rgba(2,4,10,1)')
      } else if (phase < 0.75) {
        const p = (phase - 0.4) / 0.35
        wg.addColorStop(0, `rgba(${li(8,20,p)},${li(22,55,p)},${li(55,90,p)},0.97)`)
        wg.addColorStop(1, `rgba(${li(2,5,p)},${li(4,15,p)},${li(10,30,p)},1)`)
      } else {
        const p = (phase - 0.75) / 0.25
        wg.addColorStop(0, `rgba(${li(20,30,p)},${li(55,100,p)},${li(90,160,p)},0.9)`)
        wg.addColorStop(1, `rgba(${li(5,10,p)},${li(15,30,p)},${li(30,60,p)},1)`)
      }
      ctx.fillStyle = wg; ctx.fillRect(0, baseY, W, H - baseY)

      // Shimmer
      const sc = phase < 0.5 ? `201,150,60` : phase < 0.8 ? `255,150,50` : `60,160,255`
      for (let i = 0; i < 10; i++) {
        const sx = (W * 0.08) + Math.sin(t * 0.4 + i * 0.7) * W * 0.38
        const ssy = baseY + 18 + i * 14
        const shg = ctx.createLinearGradient(sx - 90, 0, sx + 90, 0)
        shg.addColorStop(0, `rgba(${sc},0)`)
        shg.addColorStop(0.5, `rgba(${sc},${0.03 + 0.025 * Math.sin(t + i)})`)
        shg.addColorStop(1, `rgba(${sc},0)`)
        ctx.fillStyle = shg; ctx.fillRect(sx - 90, ssy, 180, 2)
      }
      waterParticles.forEach(p => {
        p.x += p.vx
        if (p.x < 0) p.x = 1600; if (p.x > 1600) p.x = 0
        ctx.beginPath(); ctx.arc(p.x * (W / 1600), p.y * (H / 900), p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${sc},${p.a * 0.25})`; ctx.fill()
      })

      // ===== Boats on the river =====
      const drawBoat = (boat: Boat) => {
        const sxs = W / 1600
        const facingRight = boat.speed > 0
        const bx = boat.x * sxs
        // Closer boats sit lower on screen, scale up
        const by = baseY + boat.yOffset * (H - baseY) * 0.6
        const depthScale = 0.55 + boat.yOffset * 0.85
        const bw = boat.baseSize * sxs * depthScale * 1.6
        const bh = bw * 0.34
        const nightFactor = Math.max(0, 1 - phase * 1.15)

        // --- Reflection in the water (faint vertical streak below boat) ---
        const refG = ctx.createLinearGradient(bx, by + bh, bx, by + bh * 4)
        refG.addColorStop(0, `rgba(8,12,28,${0.5 - phase * 0.25})`)
        refG.addColorStop(1, 'rgba(8,12,28,0)')
        ctx.fillStyle = refG
        ctx.fillRect(bx + bw * 0.08, by + bh, bw * 0.84, bh * 3)

        // --- Wake trail behind the boat (gradient fading away) ---
        const wakeStartX = facingRight ? bx : bx + bw
        const wakeDir = facingRight ? -1 : 1
        const wakeG = ctx.createLinearGradient(wakeStartX, 0, wakeStartX + wakeDir * bw * 4, 0)
        wakeG.addColorStop(0, 'rgba(200,215,235,0.28)')
        wakeG.addColorStop(0.5, 'rgba(200,215,235,0.12)')
        wakeG.addColorStop(1, 'rgba(200,215,235,0)')
        ctx.fillStyle = wakeG
        const wakeW = bw * 4
        const wx = facingRight ? bx - wakeW : bx + bw
        ctx.fillRect(wx, by + bh * 0.55, wakeW, Math.max(1.5, bh * 0.18))

        // --- Mast + sail (sailboats only) ---
        if (boat.type === 'sail') {
          const mastH = bh * 4.2
          ctx.fillStyle = 'rgba(15,20,35,0.9)'
          ctx.fillRect(bx + bw / 2, by - mastH, 1.2, mastH)
          // Sail (faint triangle, slightly translucent)
          ctx.fillStyle = `rgba(220,225,235,${0.18 + phase * 0.18})`
          ctx.beginPath()
          ctx.moveTo(bx + bw / 2, by - mastH + 2)
          ctx.lineTo(bx + bw / 2 - bw * 0.42, by - bh * 0.4)
          ctx.lineTo(bx + bw / 2 + 1.2, by - bh * 0.4)
          ctx.closePath()
          ctx.fill()
        }

        // --- Hull (trapezoid silhouette) ---
        ctx.fillStyle = 'rgba(8,12,24,0.96)'
        ctx.beginPath()
        ctx.moveTo(bx, by)
        ctx.lineTo(bx + bw, by)
        ctx.lineTo(bx + bw - bw * 0.16, by + bh)
        ctx.lineTo(bx + bw * 0.16, by + bh)
        ctx.closePath()
        ctx.fill()
        // Waterline highlight
        ctx.fillStyle = 'rgba(220,230,245,0.18)'
        ctx.fillRect(bx + bw * 0.16, by + bh - 0.5, bw * 0.68, 0.6)

        // --- Cabin / superstructure ---
        if (boat.type === 'motor') {
          ctx.fillStyle = 'rgba(20,28,45,0.95)'
          ctx.fillRect(bx + bw * 0.32, by - bh * 0.55, bw * 0.42, bh * 0.55)
          // Lit cabin window (warm glow)
          if (nightFactor > 0.1) {
            ctx.fillStyle = `rgba(255,210,120,${nightFactor * 0.85})`
            ctx.fillRect(bx + bw * 0.42, by - bh * 0.42, bw * 0.22, bh * 0.22)
          }
        } else if (boat.type === 'barge') {
          // Long flat container shape
          ctx.fillStyle = 'rgba(15,22,36,0.95)'
          ctx.fillRect(bx + bw * 0.1, by - bh * 0.35, bw * 0.8, bh * 0.35)
          // Deck stripe of dim work-lights
          if (nightFactor > 0.1) {
            for (let i = 0; i < 4; i++) {
              const lx = bx + bw * (0.18 + i * 0.18)
              ctx.fillStyle = `rgba(255,200,120,${nightFactor * 0.7})`
              ctx.fillRect(lx, by - bh * 0.4, 1.3, 1.3)
            }
          }
        }

        // --- Running lights (visible at night/dusk only) ---
        if (nightFactor > 0.05) {
          // Bow / mast-top white anchor light + halo
          const topY = boat.type === 'sail' ? by - bh * 4.2 : by - bh * 0.6
          const topX = bx + bw / 2
          ctx.fillStyle = `rgba(255,250,210,${nightFactor})`
          ctx.beginPath(); ctx.arc(topX, topY, 1.5, 0, Math.PI * 2); ctx.fill()
          const wG = ctx.createRadialGradient(topX, topY, 0, topX, topY, 8)
          wG.addColorStop(0, `rgba(255,250,210,${nightFactor * 0.55})`)
          wG.addColorStop(1, 'rgba(255,250,210,0)')
          ctx.fillStyle = wG
          ctx.beginPath(); ctx.arc(topX, topY, 8, 0, Math.PI * 2); ctx.fill()

          // Port (red, left side relative to direction of travel)
          const portX = facingRight ? bx + bw * 0.22 : bx + bw * 0.78
          const stbdX = facingRight ? bx + bw * 0.78 : bx + bw * 0.22
          ctx.fillStyle = `rgba(255,60,60,${nightFactor * 0.95})`
          ctx.beginPath(); ctx.arc(portX, by + bh * 0.32, 1.3, 0, Math.PI * 2); ctx.fill()
          // Starboard (green)
          ctx.fillStyle = `rgba(60,255,90,${nightFactor * 0.95})`
          ctx.beginPath(); ctx.arc(stbdX, by + bh * 0.32, 1.3, 0, Math.PI * 2); ctx.fill()

          // Slow red blink at top of mast (sailboat only — anchor strobe)
          if (boat.type === 'sail') {
            const blink = Math.sin(t * 1.2 + boat.blinkSeed) > 0.5
            if (blink) {
              const rG = ctx.createRadialGradient(topX, topY - 4, 0, topX, topY - 4, 6)
              rG.addColorStop(0, `rgba(255,80,80,${nightFactor * 0.7})`)
              rG.addColorStop(1, 'rgba(255,80,80,0)')
              ctx.fillStyle = rG
              ctx.beginPath(); ctx.arc(topX, topY - 4, 6, 0, Math.PI * 2); ctx.fill()
            }
          }
        }
      }

      boats.forEach(boat => {
        boat.x += boat.speed
        if (boat.x < -80) boat.x = 1700
        if (boat.x > 1700) boat.x = -80
        drawBoat(boat)
      })

      // Mid buildings (layer 1) — slightly closer, full detail, dimmer windows
      buildings.filter(b => b.layer === 1).forEach(b => {
        const r = phase > 0.5 ? li(5, 30, (phase - 0.5) / 0.5) : 5
        const g = phase > 0.5 ? li(10, 38, (phase - 0.5) / 0.5) : 10
        const bl = phase > 0.5 ? li(26, 55, (phase - 0.5) / 0.5) : 26
        const wa = Math.max(0, 1 - phase / 0.65) * 0.78
        drawBuilding(b, r, g, bl, 0.95, wa, 1)
      })

      // Fog
      const fogA = Math.max(0, 0.5 - phase * 0.48)
      if (fogA > 0.02) {
        const fg = ctx.createLinearGradient(0, baseY - H * 0.06, 0, baseY + H * 0.04)
        fg.addColorStop(0, `rgba(10,18,45,0)`); fg.addColorStop(1, `rgba(10,18,45,${fogA})`)
        ctx.fillStyle = fg; ctx.fillRect(0, baseY - H * 0.06, W, H * 0.1)
      }

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => {
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(animRef.current)
    }
  }, [])

  return (
    <section id="hero" style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 50%, transparent 25%, rgba(2,4,12,0.5) 100%)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 10, padding: '0 60px', maxWidth: '1200px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(201,168,76,0.12)', border: '1px solid rgba(201,168,76,0.35)', borderRadius: '100px', padding: '6px 18px', marginBottom: '32px', animation: 'fade-up 1s ease 0.2s both' }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-gold)', display: 'inline-block' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.25em', color: 'var(--color-gold)', textTransform: 'uppercase' }}>Florida Digital Twin · FLDT</span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(52px, 8vw, 112px)', fontWeight: 900, lineHeight: 0.93, letterSpacing: '-0.035em', color: '#fff', animation: 'fade-up 1s ease 0.4s both', marginBottom: '28px', maxWidth: '700px' }}>
          Florida<br />
          <span style={{ background: 'linear-gradient(135deg, #c9a84c 0%, #e8b84b 50%, #ff7235 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Digital</span><br />
          Twin
        </h1>

        <p style={{ fontFamily: 'var(--font-body)', fontSize: 'clamp(15px, 1.6vw, 19px)', fontWeight: 300, color: 'rgba(255,255,255,0.6)', lineHeight: 1.75, animation: 'fade-up 1s ease 0.6s both', marginBottom: '44px', maxWidth: '480px' }}>
          To transform Florida from the most at-risk state to the most prepared state in one generation through resilient and regenerative design, investment, and development.
        </p>

        <div style={{ display: 'flex', gap: '0', animation: 'fade-up 1s ease 0.75s both', marginBottom: '44px', border: '1px solid rgba(201,168,76,0.18)', background: 'rgba(2,4,12,0.55)', backdropFilter: 'blur(12px)' }}>
          {[{ n: '5', label: 'Platform Outputs', color: 'var(--color-gold)' }, { n: '3', label: 'Institutional Pillars', color: '#4a90d9' }, { n: '1', label: 'Generation Horizon', color: '#e85d5d' }].map((s, i) => (
            <div key={s.label} style={{ padding: '20px 32px', borderRight: i < 2 ? '1px solid rgba(201,168,76,0.15)' : 'none', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', fontWeight: 900, color: s.color, lineHeight: 1, letterSpacing: '-0.03em' }}>{s.n}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', marginTop: '6px' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '16px', animation: 'fade-up 1s ease 0.9s both' }}>
          <a href="#pillars" style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-void)', background: 'var(--color-gold)', textDecoration: 'none', padding: '15px 38px', borderRadius: '2px', transition: 'all 0.3s ease' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#e8b84b'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 16px 36px rgba(201,168,76,0.35)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-gold)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
            Explore Platform
          </a>
          <a href="#buildings" style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)', textDecoration: 'none', padding: '15px 38px', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '2px', transition: 'all 0.3s ease' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-gold)'; e.currentTarget.style.color = 'var(--color-gold)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'; e.currentTarget.style.color = 'rgba(255,255,255,0.75)' }}>
            View Skyline
          </a>
        </div>
      </div>

      <div style={{ position: 'absolute', top: '50%', right: '32px', transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', pointerEvents: 'none' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', writingMode: 'vertical-rl' }}>Florida Digital Twin · {new Date().getFullYear()}</span>
        <div style={{ width: '1px', height: '60px', background: 'linear-gradient(to bottom, rgba(201,168,76,0.5), transparent)' }} />
      </div>

      <div style={{ position: 'absolute', bottom: '36px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', pointerEvents: 'none' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.22em', color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase' }}>Live sky · auto-cycling</span>
        <div style={{ width: '1px', height: '44px', background: 'linear-gradient(to bottom, var(--color-gold), transparent)', animation: 'float 2s ease-in-out infinite' }} />
      </div>
    </section>
  )
}
