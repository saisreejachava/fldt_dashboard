import { useEffect, useRef, useState } from 'react'

// =====================================================================================
// TimelineSection — five-phase project roadmap with an animated vertical line
// that "draws in" as the user scrolls through it. Cards alternate left / right
// of the central rail with gold/blue alternating phase markers.
// =====================================================================================

interface Phase {
  num: string
  name: string
  range: string
  desc: string
  status: 'complete' | 'active' | 'upcoming'
  accent: 'gold' | 'blue'
  deliverables: string[]
}

const PHASES: Phase[] = [
  {
    num: '01',
    name: 'Data Collection',
    range: 'Q1 2024 — Q3 2024',
    status: 'complete',
    accent: 'gold',
    desc: 'Statewide ingestion of LiDAR, satellite, parcel, transit and hydrology data. First public partnerships signed with FDOT and the City of Jacksonville.',
    deliverables: ['Statewide LiDAR ingest', 'Parcel + transit feeds', 'Partner MoUs signed'],
  },
  {
    num: '02',
    name: '3D Model Integration',
    range: 'Q4 2024 — Q2 2025',
    status: 'complete',
    accent: 'blue',
    desc: 'Tile pipelines, building extrusions and terrain meshes assembled into the first unified statewide 3D base layer running on UF HiPerGator.',
    deliverables: ['3D tile pipeline', 'Building extrusion models', 'HiPerGator deployment'],
  },
  {
    num: '03',
    name: 'Interactive Web Viewer',
    range: 'Q3 2025 — Q1 2026',
    status: 'active',
    accent: 'gold',
    desc: 'The public web platform — cinematic camera, time-of-day, weather layers, scenario tools — released for partners and academic researchers.',
    deliverables: ['Public web client', 'Scenario tooling', 'Time + weather layers'],
  },
  {
    num: '04',
    name: 'Partner Testing',
    range: 'Q2 2026 — Q4 2026',
    status: 'upcoming',
    accent: 'blue',
    desc: 'Closed pilot with municipalities, ports and utility operators. Real-time sensor integrations and operational dashboards stress-tested in production.',
    deliverables: ['City pilot programs', 'Live sensor integration', 'Operational dashboards'],
  },
  {
    num: '05',
    name: 'Research Deployment',
    range: 'Q1 2027 — ongoing',
    status: 'upcoming',
    accent: 'gold',
    desc: 'Open release for university and K-12 curriculum. Reproducible scenario library, public API, and a long-term governance structure for the twin.',
    deliverables: ['Open public release', 'Curriculum + API', 'Long-term governance'],
  },
]

function PhaseCard({ phase, index, side }: { phase: Phase; index: number; side: 'left' | 'right' }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.25 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const accentColor = phase.accent === 'gold' ? '#c9a84c' : '#5fb0ff'
  const accentRgb = phase.accent === 'gold' ? '201,168,76' : '95,176,255'

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateX(0)' : `translateX(${side === 'left' ? '-40px' : '40px'})`,
        transition: `opacity 0.7s ease ${index * 0.1}s, transform 0.7s ease ${index * 0.1}s`,
        position: 'relative',
        padding: '28px 30px',
        background: `linear-gradient(${side === 'left' ? '90deg' : '270deg'}, rgba(${accentRgb},0.06) 0%, rgba(255,255,255,0.025) 100%)`,
        border: `1px solid rgba(${accentRgb},0.22)`,
        borderRadius: '4px',
        boxShadow: `0 14px 40px -10px rgba(0,0,0,0.5), 0 0 0 1px rgba(${accentRgb},0.04)`,
      }}
    >
      {/* Status pill */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.22em',
            color: accentColor,
            textTransform: 'uppercase',
          }}
        >
          {phase.range}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.18em',
            color:
              phase.status === 'complete'
                ? '#7ed56f'
                : phase.status === 'active'
                ? '#ffb84a'
                : 'rgba(255,255,255,0.45)',
            textTransform: 'uppercase',
            padding: '4px 10px',
            border: `1px solid ${
              phase.status === 'complete'
                ? 'rgba(126,213,111,0.3)'
                : phase.status === 'active'
                ? 'rgba(255,184,74,0.35)'
                : 'rgba(255,255,255,0.15)'
            }`,
            background:
              phase.status === 'complete'
                ? 'rgba(126,213,111,0.06)'
                : phase.status === 'active'
                ? 'rgba(255,184,74,0.07)'
                : 'rgba(255,255,255,0.02)',
            borderRadius: '2px',
          }}
        >
          {phase.status === 'complete' ? '✓ Complete' : phase.status === 'active' ? '◉ Active' : '○ Upcoming'}
        </span>
      </div>

      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: '#fff', lineHeight: 1.2, marginBottom: '12px', letterSpacing: '-0.01em' }}>
        Phase {phase.num} — {phase.name}
      </h3>

      <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, fontWeight: 300, marginBottom: '18px' }}>
        {phase.desc}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {phase.deliverables.map((d) => (
          <span
            key={d}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.1em',
              color: 'rgba(255,255,255,0.7)',
              background: `rgba(${accentRgb},0.08)`,
              padding: '5px 10px',
              borderRadius: '2px',
              border: `1px solid rgba(${accentRgb},0.2)`,
            }}
          >
            {d}
          </span>
        ))}
      </div>
    </div>
  )
}

function PhaseMarker({ phase, index }: { phase: Phase; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.5 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  const accentColor = phase.accent === 'gold' ? '#c9a84c' : '#5fb0ff'
  const accentRgb = phase.accent === 'gold' ? '201,168,76' : '95,176,255'

  return (
    <div
      ref={ref}
      style={{
        position: 'relative',
        width: '54px',
        height: '54px',
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 30%, ${accentColor}, rgba(${accentRgb},0.4) 70%, transparent)`,
        border: `2px solid ${accentColor}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: visible ? 1 : 0,
        transform: visible ? 'scale(1)' : 'scale(0.6)',
        transition: `opacity 0.5s ease ${index * 0.08 + 0.3}s, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 0.08 + 0.3}s, box-shadow 0.6s ease`,
        boxShadow: visible
          ? `0 0 30px rgba(${accentRgb},0.55), 0 0 60px rgba(${accentRgb},0.25), inset 0 0 12px rgba(${accentRgb},0.4)`
          : 'none',
        zIndex: 2,
      }}
    >
      {/* Pulse ring (active phase only) */}
      {phase.status === 'active' && (
        <div
          style={{
            position: 'absolute',
            inset: '-6px',
            borderRadius: '50%',
            border: `1px solid ${accentColor}`,
            animation: 'phasePulse 2.5s ease-out infinite',
          }}
        />
      )}
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '18px',
          fontWeight: 900,
          color: '#0a0e1a',
          textShadow: `0 0 8px rgba(${accentRgb},0.6)`,
        }}
      >
        {phase.num}
      </span>
    </div>
  )
}

export default function TimelineSection() {
  const titleRef = useRef<HTMLDivElement>(null)
  const [titleVisible, setTitleVisible] = useState(false)
  const [lineProgress, setLineProgress] = useState(0)
  const railRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTitleVisible(true) }, { threshold: 0.3 })
    if (titleRef.current) obs.observe(titleRef.current)
    return () => obs.disconnect()
  }, [])

  // Drive the central rail "draw-in" based on how much of the rail is in view
  useEffect(() => {
    const onScroll = () => {
      const rail = railRef.current
      if (!rail) return
      const rect = rail.getBoundingClientRect()
      const total = rect.height
      // Progress from 0 (rail bottom at viewport bottom) to 1 (rail top at viewport top)
      const start = window.innerHeight * 0.85
      const end = window.innerHeight * 0.15
      const dy = start - rect.top
      const range = start - end + total
      const p = Math.max(0, Math.min(1, dy / range))
      setLineProgress(p)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section id="roadmap" style={{ background: 'var(--color-void)', position: 'relative', overflow: 'hidden', paddingTop: '140px', paddingBottom: '160px' }}>
      <style>{`
        @keyframes phasePulse {
          0% { transform: scale(1); opacity: 0.85; }
          100% { transform: scale(1.9); opacity: 0; }
        }
      `}</style>

      {/* Soft accents */}
      <div style={{ position: 'absolute', top: '6%', right: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(201,168,76,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '6%', left: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(95,176,255,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px', position: 'relative' }}>
        {/* Header */}
        <div ref={titleRef} style={{ marginBottom: '88px' }}>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.3em',
              color: 'var(--color-gold)',
              textTransform: 'uppercase',
              marginBottom: '22px',
              opacity: titleVisible ? 1 : 0,
              transform: titleVisible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s ease',
            }}
          >
            05 — Project Roadmap
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '48px', flexWrap: 'wrap' }}>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(40px, 5vw, 72px)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.0,
                letterSpacing: '-0.03em',
                maxWidth: '640px',
                opacity: titleVisible ? 1 : 0,
                transform: titleVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'all 0.7s ease 0.15s',
              }}
            >
              Five phases<br />
              to <em style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>deployment</em>.
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '16px',
                color: 'rgba(255,255,255,0.52)',
                maxWidth: '380px',
                lineHeight: 1.82,
                fontWeight: 300,
                opacity: titleVisible ? 1 : 0,
                transition: 'all 0.7s ease 0.3s',
                paddingBottom: '8px',
              }}
            >
              From statewide data collection in 2024 to a public, curriculum-ready research platform — tracked openly, in the open.
            </p>
          </div>
        </div>

        {/* Timeline rail */}
        <div ref={railRef} style={{ position: 'relative' }}>
          {/* Static dim track */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              bottom: 0,
              width: '2px',
              transform: 'translateX(-50%)',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '2px',
            }}
          />
          {/* Animated colored progress rail */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              width: '2px',
              transform: 'translateX(-50%)',
              height: `${lineProgress * 100}%`,
              background: 'linear-gradient(to bottom, var(--color-gold) 0%, var(--color-river) 50%, var(--color-gold) 100%)',
              boxShadow: '0 0 18px rgba(201,168,76,0.5)',
              borderRadius: '2px',
              transition: 'height 0.15s linear',
            }}
          />

          {/* Phases */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '70px' }}>
            {PHASES.map((p, i) => {
              const side: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right'
              return (
                <div
                  key={p.num}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 80px 1fr',
                    alignItems: 'center',
                    gap: '24px',
                  }}
                >
                  {/* Left side */}
                  <div style={{ gridColumn: 1 }}>
                    {side === 'left' && <PhaseCard phase={p} index={i} side="left" />}
                  </div>
                  {/* Center marker */}
                  <div style={{ gridColumn: 2, display: 'flex', justifyContent: 'center' }}>
                    <PhaseMarker phase={p} index={i} />
                  </div>
                  {/* Right side */}
                  <div style={{ gridColumn: 3 }}>
                    {side === 'right' && <PhaseCard phase={p} index={i} side="right" />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
