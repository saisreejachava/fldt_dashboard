import { useEffect, useRef, useState } from 'react'

// =====================================================================================
// ProjectOverview — what the FLDT digital-twin platform actually does.
// Four capability cards with mouse-tracked 3D tilt, glassmorphism, custom
// animated SVG icons per capability, staggered bullet reveal, and a
// section-wide floating particle/data field.
// =====================================================================================

type IconType = 'globe' | 'waveform' | 'bars' | 'network'

interface Capability {
  num: string
  iconType: IconType
  title: string
  subtitle: string
  body: string
  bullets: string[]
  color: string
}

const CAPABILITIES: Capability[] = [
  {
    num: '01',
    iconType: 'globe',
    title: '3D Geospatial Visualization',
    subtitle: 'Web-based, cinematic',
    body: 'High-fidelity 3D city models rendered in the browser via Three.js, streaming tiles, terrain, buildings and live overlays at 60 fps from any device.',
    bullets: ['WebGL streaming tiles', 'LOD building models', 'Cinematic camera systems'],
    color: '#c9a84c',
  },
  {
    num: '02',
    iconType: 'waveform',
    title: 'Real-Time Data Layers',
    subtitle: 'Sensors, weather, mobility',
    body: 'Pluggable data layers — traffic, air quality, hydrology, weather radar, IoT sensors — fused into a single time-aware geospatial model.',
    bullets: ['IoT & sensor fusion', 'Live weather + radar', 'Time-series scrubbing'],
    color: '#5fb0ff',
  },
  {
    num: '03',
    iconType: 'bars',
    title: 'Infrastructure Modeling',
    subtitle: 'Roads, utilities, hazards',
    body: 'Scenario-driven modeling for sea-level rise, storm surge, transit and utility load. Run "what-if" simulations against the live twin.',
    bullets: ['Storm surge & SLR', 'Transit + utility load', 'What-if simulations'],
    color: '#7ed56f',
  },
  {
    num: '04',
    iconType: 'network',
    title: 'Research Collaboration',
    subtitle: 'Open, reproducible, shared',
    body: 'A shared platform for UF researchers, city planners, and community partners to publish data layers, share scenes, and reproduce results.',
    bullets: ['Versioned scene snapshots', 'Open data publishing', 'Collaborative annotation'],
    color: '#e85d8e',
  },
]

// =====================================================================================
// CardIcon — animated SVG that visually represents the capability.
// =====================================================================================
function CardIcon({ type, color, hovered }: { type: IconType; color: string; hovered: boolean }) {
  const speed = hovered ? '6s' : '14s'
  const fastSpeed = hovered ? '1.4s' : '2.8s'

  if (type === 'globe') {
    // Rotating wireframe globe — longitude lines spin, equator pulses.
    return (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden>
        <defs>
          <radialGradient id="globe-grad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="26" fill="url(#globe-grad)" />
        <circle cx="32" cy="32" r="26" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.85" />
        {/* Equator (pulsing brightness) */}
        <ellipse cx="32" cy="32" rx="26" ry="6" fill="none" stroke={color} strokeWidth="1" strokeOpacity="0.6">
          <animate attributeName="stroke-opacity" values="0.4;0.95;0.4" dur="3.2s" repeatCount="indefinite" />
        </ellipse>
        {/* Tropic latitudes */}
        <ellipse cx="32" cy="22" rx="24" ry="3.5" fill="none" stroke={color} strokeWidth="0.8" strokeOpacity="0.45" />
        <ellipse cx="32" cy="42" rx="24" ry="3.5" fill="none" stroke={color} strokeWidth="0.8" strokeOpacity="0.45" />
        {/* Longitude lines — group rotates */}
        <g style={{ transformOrigin: '32px 32px', animation: `globeSpin ${speed} linear infinite` }}>
          <ellipse cx="32" cy="32" rx="6" ry="26" fill="none" stroke={color} strokeWidth="0.9" strokeOpacity="0.7" />
          <ellipse cx="32" cy="32" rx="14" ry="26" fill="none" stroke={color} strokeWidth="0.7" strokeOpacity="0.45" />
          <ellipse cx="32" cy="32" rx="22" ry="26" fill="none" stroke={color} strokeWidth="0.6" strokeOpacity="0.3" />
        </g>
        {/* Pin / location marker that drifts around */}
        <circle r="2.2" fill={color}>
          <animateMotion path="M 32 6 A 26 26 0 1 1 32 58 A 26 26 0 1 1 32 6 Z" dur={hovered ? '8s' : '18s'} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }

  if (type === 'waveform') {
    // Three pulsing horizontal data waveforms (like sensor signals).
    return (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden>
        <defs>
          <linearGradient id="wave-grad" x1="0" x2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0" />
            <stop offset="50%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Frame */}
        <rect x="3" y="6" width="58" height="52" rx="2" fill="none" stroke={color} strokeOpacity="0.35" strokeWidth="0.8" />
        {/* Wave 1 — fast */}
        <path
          d="M 4 18 Q 12 10 20 18 T 36 18 T 52 18 T 68 18"
          fill="none"
          stroke="url(#wave-grad)"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <animate attributeName="d"
            values="M 4 18 Q 12 10 20 18 T 36 18 T 52 18 T 68 18;
                    M 4 18 Q 12 26 20 18 T 36 18 T 52 18 T 68 18;
                    M 4 18 Q 12 10 20 18 T 36 18 T 52 18 T 68 18"
            dur={fastSpeed} repeatCount="indefinite" />
        </path>
        {/* Wave 2 — medium */}
        <path
          d="M 4 32 Q 14 26 24 32 T 44 32 T 64 32"
          fill="none"
          stroke={color}
          strokeOpacity="0.85"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <animate attributeName="d"
            values="M 4 32 Q 14 26 24 32 T 44 32 T 64 32;
                    M 4 32 Q 14 38 24 32 T 44 32 T 64 32;
                    M 4 32 Q 14 26 24 32 T 44 32 T 64 32"
            dur={hovered ? '2.2s' : '4s'} repeatCount="indefinite" />
        </path>
        {/* Wave 3 — slow / amplitude smaller */}
        <path
          d="M 4 46 Q 16 42 28 46 T 52 46 T 76 46"
          fill="none"
          stroke={color}
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeLinecap="round"
        >
          <animate attributeName="d"
            values="M 4 46 Q 16 42 28 46 T 52 46 T 76 46;
                    M 4 46 Q 16 50 28 46 T 52 46 T 76 46;
                    M 4 46 Q 16 42 28 46 T 52 46 T 76 46"
            dur={hovered ? '3s' : '5.5s'} repeatCount="indefinite" />
        </path>
        {/* Live data dot scrubbing across */}
        <circle r="2" fill={color}>
          <animateMotion path="M 4 18 L 60 18" dur={hovered ? '2.4s' : '4.5s'} repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }

  if (type === 'bars') {
    // Animated rising bars (infrastructure load / what-if simulations).
    return (
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden>
        <defs>
          <linearGradient id="bar-grad" x1="0" x2="0" y1="1" y2="0">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
        </defs>
        {/* Baseline */}
        <line x1="4" y1="56" x2="60" y2="56" stroke={color} strokeOpacity="0.4" strokeWidth="0.8" />
        {/* Bar 1 */}
        <rect x="8" y="32" width="8" height="24" fill="url(#bar-grad)" rx="1.5">
          <animate attributeName="height" values="24;38;18;24" dur={hovered ? '2.4s' : '4.6s'} repeatCount="indefinite" />
          <animate attributeName="y" values="32;18;38;32" dur={hovered ? '2.4s' : '4.6s'} repeatCount="indefinite" />
        </rect>
        {/* Bar 2 */}
        <rect x="20" y="20" width="8" height="36" fill="url(#bar-grad)" rx="1.5">
          <animate attributeName="height" values="36;28;44;36" dur={hovered ? '2s' : '3.8s'} repeatCount="indefinite" />
          <animate attributeName="y" values="20;28;12;20" dur={hovered ? '2s' : '3.8s'} repeatCount="indefinite" />
        </rect>
        {/* Bar 3 — pulsing accent (the active "what-if" scenario) */}
        <rect x="32" y="14" width="8" height="42" fill={color} rx="1.5">
          <animate attributeName="height" values="42;48;36;42" dur={hovered ? '1.6s' : '3.2s'} repeatCount="indefinite" />
          <animate attributeName="y" values="14;8;20;14" dur={hovered ? '1.6s' : '3.2s'} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.95;1;0.85;0.95" dur={hovered ? '1.6s' : '3.2s'} repeatCount="indefinite" />
        </rect>
        {/* Bar 4 */}
        <rect x="44" y="26" width="8" height="30" fill="url(#bar-grad)" rx="1.5">
          <animate attributeName="height" values="30;22;38;30" dur={hovered ? '2.8s' : '5s'} repeatCount="indefinite" />
          <animate attributeName="y" values="26;34;18;26" dur={hovered ? '2.8s' : '5s'} repeatCount="indefinite" />
        </rect>
      </svg>
    )
  }

  // type === 'network' — three nodes connected by lines that pulse with data flow.
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden>
      {/* Connecting lines */}
      <line x1="14" y1="46" x2="50" y2="46" stroke={color} strokeOpacity="0.5" strokeWidth="0.8" />
      <line x1="14" y1="46" x2="32" y2="14" stroke={color} strokeOpacity="0.5" strokeWidth="0.8" />
      <line x1="50" y1="46" x2="32" y2="14" stroke={color} strokeOpacity="0.5" strokeWidth="0.8" />
      {/* Data packets traveling along edges */}
      <circle r="2" fill={color}>
        <animateMotion path="M 14 46 L 50 46 L 32 14 L 14 46" dur={hovered ? '3s' : '5.5s'} repeatCount="indefinite" />
      </circle>
      <circle r="1.5" fill={color}>
        <animateMotion path="M 50 46 L 32 14 L 14 46 L 50 46" dur={hovered ? '4s' : '7s'} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.5;1;0.5" dur="1.6s" repeatCount="indefinite" />
      </circle>
      {/* Nodes — outer ring + inner dot, pulsing */}
      {[
        { cx: 14, cy: 46, delay: '0s' },
        { cx: 50, cy: 46, delay: '0.7s' },
        { cx: 32, cy: 14, delay: '1.4s' },
      ].map((n, i) => (
        <g key={i}>
          <circle cx={n.cx} cy={n.cy} r="6" fill="none" stroke={color} strokeOpacity="0.6" strokeWidth="0.8">
            <animate attributeName="r" values="6;9;6" dur={hovered ? '1.4s' : '2.8s'} begin={n.delay} repeatCount="indefinite" />
            <animate attributeName="stroke-opacity" values="0.7;0;0.7" dur={hovered ? '1.4s' : '2.8s'} begin={n.delay} repeatCount="indefinite" />
          </circle>
          <circle cx={n.cx} cy={n.cy} r="3.5" fill={color} opacity="0.9" />
        </g>
      ))}
    </svg>
  )
}

// =====================================================================================
// CapabilityCard
// =====================================================================================
function CapabilityCard({ cap, index }: { cap: Capability; index: number }) {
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

  const ar = parseInt(cap.color.slice(1, 3), 16)
  const ag = parseInt(cap.color.slice(3, 5), 16)
  const ab = parseInt(cap.color.slice(5, 7), 16)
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
          ? `perspective(1100px) rotateY(${tilt.x * 8}deg) rotateX(${-tilt.y * 8}deg) translateY(0) translateZ(0)`
          : 'perspective(1100px) translateY(40px)',
        transformStyle: 'preserve-3d',
        transition: `opacity 0.7s ease ${index * 0.1}s, transform ${visible && !hovered ? '0.6s ease' : '0.18s ease'}`,
        position: 'relative',
        padding: '40px 32px 36px 32px',
        background: hovered
          ? `linear-gradient(135deg, rgba(${accentRgb},0.10) 0%, rgba(255,255,255,0.04) 100%)`
          : 'rgba(255,255,255,0.025)',
        border: `1px solid ${hovered ? `rgba(${accentRgb},0.45)` : 'rgba(255,255,255,0.07)'}`,
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: hovered
          ? `0 30px 80px -20px rgba(${accentRgb},0.25), 0 0 0 1px rgba(${accentRgb},0.1)`
          : '0 12px 40px -10px rgba(0,0,0,0.4)',
        overflow: 'hidden',
        cursor: 'default',
      }}
    >
      {/* Accent corner glow — subtly breathing even when not hovered */}
      <div
        style={{
          position: 'absolute',
          top: '-60px',
          right: '-60px',
          width: '180px',
          height: '180px',
          background: `radial-gradient(circle, rgba(${accentRgb},${hovered ? 0.18 : 0.08}) 0%, transparent 70%)`,
          transition: 'all 0.5s ease',
          pointerEvents: 'none',
          transform: `translateZ(40px)`,
          animation: `cardGlowBreath 6s ease-in-out infinite`,
          animationDelay: `${index * 0.8}s`,
        }}
      />
      {/* Top accent bar — animated gradient sweep on hover */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(to right, ${cap.color}, transparent)`,
          opacity: hovered ? 1 : 0.5,
          transition: 'opacity 0.4s ease',
        }}
      />
      {/* Sweeping shimmer on the top bar (always running, faster on hover) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(to right, transparent 0%, rgba(255,255,255,0.9) 50%, transparent 100%)`,
          opacity: 0.5,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
          animation: `barSweep ${hovered ? '2.4s' : '5s'} ease-in-out infinite`,
        }}
      />

      {/* Number + icon row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px', transform: 'translateZ(20px)' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.25em',
            color: cap.color,
            textTransform: 'uppercase',
          }}
        >
          {cap.num} · Capability
        </span>
        <div
          style={{
            transition: 'transform 0.45s cubic-bezier(0.16,1,0.3,1)',
            transform: hovered ? 'translateY(-3px) scale(1.08)' : 'translateY(0) scale(1)',
            filter: hovered ? `drop-shadow(0 6px 14px rgba(${accentRgb},0.45))` : `drop-shadow(0 3px 8px rgba(${accentRgb},0.18))`,
          }}
        >
          <CardIcon type={cap.iconType} color={cap.color} hovered={hovered} />
        </div>
      </div>

      <h3
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '26px',
          fontWeight: 700,
          color: '#fff',
          lineHeight: 1.15,
          letterSpacing: '-0.01em',
          marginBottom: '6px',
          transform: 'translateZ(15px)',
        }}
      >
        {cap.title}
      </h3>
      <p
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          letterSpacing: '0.18em',
          color: 'rgba(255,255,255,0.42)',
          textTransform: 'uppercase',
          marginBottom: '20px',
          transform: 'translateZ(10px)',
        }}
      >
        {cap.subtitle}
      </p>

      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          color: 'rgba(255,255,255,0.66)',
          lineHeight: 1.7,
          fontWeight: 300,
          marginBottom: '24px',
          transform: 'translateZ(10px)',
        }}
      >
        {cap.body}
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', transform: 'translateZ(8px)' }}>
        {cap.bullets.map((b, i) => {
          // Stagger after the card itself fades in (0.7s) plus per-bullet delay.
          const delay = visible ? `${0.55 + index * 0.1 + i * 0.12}s` : '0s'
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateX(0)' : 'translateX(-12px)',
                transition: `opacity 0.5s ease ${delay}, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}`,
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  width: '5px',
                  height: '5px',
                  background: cap.color,
                  borderRadius: '50%',
                  boxShadow: `0 0 8px rgba(${accentRgb},0.8)`,
                  animation: `bulletPulse 2.4s ease-in-out infinite`,
                  animationDelay: `${i * 0.4}s`,
                }}
              />
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '12.5px', color: 'rgba(255,255,255,0.78)', fontWeight: 400 }}>
                {b}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// =====================================================================================
// FloatingParticles — drifting data points behind the cards.
// =====================================================================================
function FloatingParticles() {
  // Pre-computed positions / delays so they stay stable across renders.
  const particles = useRef(
    Array.from({ length: 28 }, (_, i) => ({
      left: `${(i * 37) % 100}%`,
      top: `${(i * 53) % 100}%`,
      size: 2 + (i % 3),
      duration: 14 + (i % 7) * 2,
      delay: -(i * 1.3) % 14,
      hue: i % 2 === 0 ? '201,168,76' : '95,176,255',
    })),
  ).current

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {particles.map((p, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: `rgba(${p.hue},0.55)`,
            borderRadius: '50%',
            boxShadow: `0 0 ${p.size * 4}px rgba(${p.hue},0.6)`,
            animation: `particleDrift ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
            opacity: 0.6,
          }}
        />
      ))}
    </div>
  )
}

// =====================================================================================
// Section
// =====================================================================================
export default function ProjectOverview() {
  const titleRef = useRef<HTMLDivElement>(null)
  const [titleVisible, setTitleVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTitleVisible(true) }, { threshold: 0.3 })
    if (titleRef.current) obs.observe(titleRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="platform" style={{ background: 'var(--color-void)', position: 'relative', overflow: 'hidden', paddingTop: '140px', paddingBottom: '140px' }}>
      {/* All section-level animation keyframes live here so they're isolated. */}
      <style>{`
        @keyframes globeSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes barSweep {
          0%   { transform: translateX(-100%); opacity: 0; }
          15%  { opacity: 0.9; }
          85%  { opacity: 0.9; }
          100% { transform: translateX(100%); opacity: 0; }
        }
        @keyframes cardGlowBreath {
          0%, 100% { transform: translateZ(40px) scale(1); opacity: 1; }
          50%      { transform: translateZ(40px) scale(1.15); opacity: 0.75; }
        }
        @keyframes bulletPulse {
          0%, 100% { transform: scale(1); opacity: 0.9; }
          50%      { transform: scale(1.4); opacity: 1; }
        }
        @keyframes particleDrift {
          0%   { transform: translate(0, 0); opacity: 0; }
          15%  { opacity: 0.7; }
          50%  { transform: translate(40px, -60px); opacity: 0.9; }
          85%  { opacity: 0.5; }
          100% { transform: translate(80px, -120px); opacity: 0; }
        }
        @keyframes titleShimmer {
          0%   { background-position: -100% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>

      {/* Background grid lines (subtle) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(201,168,76,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(74,144,217,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(circle at 50% 40%, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 40%, black 30%, transparent 80%)',
          pointerEvents: 'none',
        }}
      />
      {/* Soft radial accents */}
      <div style={{ position: 'absolute', top: '12%', left: '-200px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(74,144,217,0.06) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '-180px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(201,168,76,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />

      {/* Floating data particles drifting through the section */}
      <FloatingParticles />

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px', position: 'relative' }}>
        {/* Header */}
        <div ref={titleRef} style={{ marginBottom: '72px' }}>
          <p
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.3em',
              color: 'var(--color-river)',
              textTransform: 'uppercase',
              marginBottom: '22px',
              opacity: titleVisible ? 1 : 0,
              transform: titleVisible ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.7s ease',
            }}
          >
            03 — Platform Capabilities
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
              What the<br />
              <em
                style={{
                  fontStyle: 'italic',
                  // Animated shimmer sweep on the "twin" word — the hero feature.
                  background:
                    'linear-gradient(90deg, var(--color-river) 0%, var(--color-river) 35%, #ffffff 50%, var(--color-river) 65%, var(--color-river) 100%)',
                  backgroundSize: '200% 100%',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  color: 'transparent',
                  animation: 'titleShimmer 6s linear infinite',
                  display: 'inline-block',
                }}
              >
                twin
              </em>{' '}
              actually does.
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
              Four interlocking systems — visualization, data, modeling, and research — that turn a 3D map into a working decision tool for the state.
            </p>
          </div>
        </div>

        {/* Capability cards (2x2) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '24px',
          }}
        >
          {CAPABILITIES.map((c, i) => (
            <CapabilityCard key={c.num} cap={c} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
