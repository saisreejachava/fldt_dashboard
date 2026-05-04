import { useEffect, useRef, useState } from 'react'

// =====================================================================================
// PartnersSection — animated 3D partner cards. Each card has a procedural logo
// mark (SVG), a partner type tag, a contribution sentence, and a mouse-tracked
// 3D tilt + glow on hover.
// =====================================================================================

interface Partner {
  name: string
  type: 'Academic' | 'Government' | 'Computational' | 'Funding' | 'Industry' | 'Municipal'
  contribution: string
  desc: string
  // Two-letter monogram for the placeholder logo
  monogram: string
  accent: string
}

const PARTNERS: Partner[] = [
  {
    name: 'University of Florida',
    type: 'Academic',
    contribution: 'Lead Institution',
    desc: 'Research direction, doctoral and post-doc programs, and the academic governance of the FLDT platform.',
    monogram: 'UF',
    accent: '#0021A5',
  },
  {
    name: 'HiPerGator',
    type: 'Computational',
    contribution: 'Compute Backbone',
    desc: 'GPU compute, distributed simulation runs, and tile-pipeline rendering for the entire statewide twin.',
    monogram: 'HG',
    accent: '#5fb0ff',
  },
  {
    name: 'Florida DOT',
    type: 'Government',
    contribution: 'Transit + Infrastructure Data',
    desc: 'Statewide road network, bridge inventory, transit feeds and live traffic data integrated into the twin.',
    monogram: 'FD',
    accent: '#7ed56f',
  },
  {
    name: 'City of Jacksonville',
    type: 'Municipal',
    contribution: 'Pilot City',
    desc: 'First operational pilot — Southbank, Downtown, Acosta and Main Street bridges modelled and tested in production.',
    monogram: 'JX',
    accent: '#c9a84c',
  },
  {
    name: 'National Science Foundation',
    type: 'Funding',
    contribution: 'Research Grant',
    desc: 'Multi-year research grant funding the underlying scientific work, open data publication, and curriculum integration.',
    monogram: 'NSF',
    accent: '#a78bfa',
  },
  {
    name: 'Esri Industry Partner',
    type: 'Industry',
    contribution: 'Geospatial Tooling',
    desc: 'ArcGIS Pro pipelines, base map layers, and GIS standards interoperability across the platform.',
    monogram: 'ES',
    accent: '#e85d8e',
  },
]

function PartnerLogo({ monogram, accent }: { monogram: string; accent: string }) {
  // Pure-procedural mark: hexagonal frame + monogram on a subtle gradient disc.
  // No external assets — works as a visually-strong placeholder until real logos
  // are dropped in.
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden>
      <defs>
        <radialGradient id={`g-${monogram}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.95" />
          <stop offset="55%" stopColor={accent} stopOpacity="0.55" />
          <stop offset="100%" stopColor="#0a0e1a" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      {/* Hex outline */}
      <polygon
        points="32,3 58,17 58,47 32,61 6,47 6,17"
        fill={`url(#g-${monogram})`}
        stroke={accent}
        strokeWidth="1.3"
        strokeOpacity="0.85"
      />
      {/* Inner hex frame */}
      <polygon
        points="32,11 50,21 50,43 32,53 14,43 14,21"
        fill="none"
        stroke={accent}
        strokeWidth="0.6"
        strokeOpacity="0.45"
      />
      <text
        x="50%"
        y="56%"
        textAnchor="middle"
        fontFamily="'Playfair Display', serif"
        fontSize={monogram.length > 2 ? '15' : '20'}
        fontWeight="900"
        fill="#fff"
        style={{ textShadow: `0 1px 4px rgba(0,0,0,0.6)` }}
      >
        {monogram}
      </text>
    </svg>
  )
}

function PartnerCard({ partner, index }: { partner: Partner; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.15 })
    if (cardRef.current) obs.observe(cardRef.current)
    return () => obs.disconnect()
  }, [])

  const onMove = (e: React.MouseEvent) => {
    const rect = cardRef.current!.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: px, y: py })
  }
  const onLeave = () => {
    setTilt({ x: 0, y: 0 })
    setHovered(false)
  }

  const ar = parseInt(partner.accent.slice(1, 3), 16)
  const ag = parseInt(partner.accent.slice(3, 5), 16)
  const ab = parseInt(partner.accent.slice(5, 7), 16)
  const accentRgb = `${ar},${ag},${ab}`

  return (
    <div
      ref={cardRef}
      onMouseMove={onMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={onLeave}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? `perspective(1000px) rotateY(${tilt.x * 10}deg) rotateX(${-tilt.y * 10}deg) translateY(0)`
          : 'perspective(1000px) translateY(40px)',
        transformStyle: 'preserve-3d',
        transition: `opacity 0.7s ease ${index * 0.08}s, transform ${visible && !hovered ? '0.6s ease' : '0.18s ease'}`,
        position: 'relative',
        padding: '32px 28px 28px 28px',
        background: hovered
          ? `linear-gradient(135deg, rgba(${accentRgb},0.10) 0%, rgba(255,255,255,0.04) 100%)`
          : 'rgba(255,255,255,0.025)',
        border: `1px solid ${hovered ? `rgba(${accentRgb},0.45)` : 'rgba(255,255,255,0.07)'}`,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '4px',
        boxShadow: hovered
          ? `0 30px 80px -20px rgba(${accentRgb},0.3), 0 0 0 1px rgba(${accentRgb},0.08)`
          : '0 12px 30px -10px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        cursor: 'default',
      }}
    >
      {/* Floating corner glow */}
      <div
        style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '160px',
          height: '160px',
          background: `radial-gradient(circle, rgba(${accentRgb},${hovered ? 0.22 : 0.08}) 0%, transparent 70%)`,
          transition: 'all 0.5s ease',
          pointerEvents: 'none',
          transform: `translateZ(40px)`,
        }}
      />

      {/* Logo + type tag row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', marginBottom: '22px', transform: 'translateZ(20px)' }}>
        <div
          style={{
            transform: hovered ? 'translateZ(28px) scale(1.05)' : 'translateZ(8px) scale(1)',
            transition: 'transform 0.35s cubic-bezier(0.16,1,0.3,1)',
            filter: hovered ? `drop-shadow(0 8px 18px rgba(${accentRgb},0.4))` : 'drop-shadow(0 4px 10px rgba(0,0,0,0.3))',
          }}
        >
          <PartnerLogo monogram={partner.monogram} accent={partner.accent} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '6px' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9.5px',
              letterSpacing: '0.22em',
              color: partner.accent,
              textTransform: 'uppercase',
              padding: '4px 9px',
              border: `1px solid rgba(${accentRgb},0.35)`,
              background: `rgba(${accentRgb},0.08)`,
              borderRadius: '2px',
              alignSelf: 'flex-start',
            }}
          >
            {partner.type}
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.18em',
              color: 'rgba(255,255,255,0.5)',
              textTransform: 'uppercase',
            }}
          >
            {partner.contribution}
          </span>
        </div>
      </div>

      {/* Name */}
      <h3
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '21px',
          fontWeight: 700,
          color: '#fff',
          lineHeight: 1.2,
          letterSpacing: '-0.01em',
          marginBottom: '12px',
          transform: 'translateZ(15px)',
        }}
      >
        {partner.name}
      </h3>

      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '13.5px',
          color: 'rgba(255,255,255,0.62)',
          lineHeight: 1.7,
          fontWeight: 300,
          transform: 'translateZ(10px)',
        }}
      >
        {partner.desc}
      </p>
    </div>
  )
}

export default function PartnersSection() {
  const titleRef = useRef<HTMLDivElement>(null)
  const [titleVisible, setTitleVisible] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTitleVisible(true) }, { threshold: 0.3 })
    if (titleRef.current) obs.observe(titleRef.current)
    return () => obs.disconnect()
  }, [])

  // Track scroll position for nav button states + progress bar
  useEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth
      setCanScrollLeft(el.scrollLeft > 4)
      setCanScrollRight(el.scrollLeft < max - 4)
      setScrollProgress(max > 0 ? el.scrollLeft / max : 0)
    }
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current
    if (!el) return
    const cardW = 360 + 20 // card width + gap
    el.scrollBy({ left: dir * cardW * 1.5, behavior: 'smooth' })
  }

  return (
    <section id="partners" style={{ background: 'var(--color-void)', position: 'relative', overflow: 'hidden', paddingTop: '140px', paddingBottom: '140px' }}>
      {/* Background grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(201,168,76,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(95,176,255,0.025) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(circle at 50% 40%, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 40%, black 30%, transparent 80%)',
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'absolute', top: '8%', left: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '8%', right: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(95,176,255,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px', position: 'relative' }}>
        {/* Header */}
        <div ref={titleRef} style={{ marginBottom: '72px' }}>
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
            07 — Collaborators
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
              Built in{' '}
              <em style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>Florida</em>,<br />
              mirrored <em style={{ color: 'var(--color-river)', fontStyle: 'italic' }}>everywhere</em>.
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
              The FLDT is the product of a coalition — university researchers, government agencies, computational partners and the cities themselves.
            </p>
          </div>
        </div>

        {/* Hide-scrollbar styles for the carousel + arrow button effects */}
        <style>{`
          .partners-scroller::-webkit-scrollbar { display: none; }
          .partners-scroller { scrollbar-width: none; -ms-overflow-style: none; }
          .partners-nav-btn {
            background: rgba(2,4,12,0.85);
            border: 1px solid rgba(255,255,255,0.12);
            color: rgba(255,255,255,0.85);
            width: 48px;
            height: 48px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-family: var(--font-mono);
            font-size: 18px;
            transition: all 0.25s ease;
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
          }
          .partners-nav-btn:hover:not(:disabled) {
            background: rgba(201,168,76,0.18);
            border-color: rgba(201,168,76,0.6);
            color: var(--color-gold);
            transform: scale(1.06);
          }
          .partners-nav-btn:disabled {
            opacity: 0.25;
            cursor: not-allowed;
          }
          .partners-edge-mask-l, .partners-edge-mask-r {
            position: absolute;
            top: 0;
            bottom: 24px;
            width: 60px;
            pointer-events: none;
            z-index: 2;
            transition: opacity 0.3s ease;
          }
          .partners-edge-mask-l {
            left: 0;
            background: linear-gradient(to right, var(--color-void) 0%, transparent 100%);
          }
          .partners-edge-mask-r {
            right: 0;
            background: linear-gradient(to left, var(--color-void) 0%, transparent 100%);
          }
        `}</style>

        {/* Carousel header strip — hint + nav arrows */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', gap: '20px' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.22em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase' }}>
            {PARTNERS.length} partners · scroll horizontally to explore
          </span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="partners-nav-btn"
              onClick={() => scrollBy(-1)}
              disabled={!canScrollLeft}
              aria-label="Scroll partners left"
            >
              ←
            </button>
            <button
              className="partners-nav-btn"
              onClick={() => scrollBy(1)}
              disabled={!canScrollRight}
              aria-label="Scroll partners right"
            >
              →
            </button>
          </div>
        </div>

        {/* Scrollable carousel */}
        <div style={{ position: 'relative' }}>
          <div className="partners-edge-mask-l" style={{ opacity: canScrollLeft ? 1 : 0 }} />
          <div className="partners-edge-mask-r" style={{ opacity: canScrollRight ? 1 : 0 }} />

          <div
            ref={scrollerRef}
            className="partners-scroller"
            style={{
              display: 'flex',
              gap: '20px',
              overflowX: 'auto',
              scrollSnapType: 'x mandatory',
              paddingBottom: '24px',
              scrollPaddingLeft: '0px',
              perspective: '1000px',
            }}
          >
            {PARTNERS.map((p, i) => (
              <div
                key={p.name}
                style={{
                  flex: '0 0 360px',
                  scrollSnapAlign: 'start',
                  // Reserve room for the 3D tilt so the hover transform isn't clipped
                  padding: '4px',
                }}
              >
                <PartnerCard partner={p} index={i} />
              </div>
            ))}
          </div>

          {/* Scroll progress bar (track + thumb) */}
          {(() => {
            const el = scrollerRef.current
            const visFrac = el && el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 0.4
            const thumbWidth = Math.max(15, visFrac * 100)
            const thumbLeft = scrollProgress * (100 - thumbWidth)
            return (
              <div
                style={{
                  position: 'relative',
                  height: '2px',
                  background: 'rgba(255,255,255,0.06)',
                  borderRadius: '2px',
                  marginTop: '4px',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${thumbLeft}%`,
                    width: `${thumbWidth}%`,
                    background: 'linear-gradient(to right, var(--color-gold), var(--color-river))',
                    borderRadius: '2px',
                    transition: 'left 0.1s linear',
                    boxShadow: '0 0 12px rgba(201,168,76,0.35)',
                  }}
                />
              </div>
            )
          })()}
        </div>

        {/* Acknowledgement strip */}
        <div
          style={{
            marginTop: '64px',
            padding: '28px 32px',
            border: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.22em', color: 'rgba(255,255,255,0.45)', textTransform: 'uppercase', marginBottom: '6px' }}>
              Open partnership
            </p>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'rgba(255,255,255,0.78)', fontWeight: 400, lineHeight: 1.6, maxWidth: '720px' }}>
              We&apos;re actively onboarding new municipalities, research labs and industry partners. If your organization holds spatial data Florida should be using, we want to hear from you.
            </p>
          </div>
          <a
            href="#contact"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.18em',
              color: 'var(--color-void)',
              background: 'var(--color-gold)',
              textTransform: 'uppercase',
              textDecoration: 'none',
              padding: '14px 22px',
              borderRadius: '2px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'background 0.2s ease, transform 0.2s ease',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-amber)'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--color-gold)'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            Become a partner →
          </a>
        </div>
      </div>
    </section>
  )
}
