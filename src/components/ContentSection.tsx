import { Fragment, useEffect, useRef, useState } from 'react'

const FLDT_STATS = [
  { value: '5', unit: 'outputs', label: 'Platform Products', desc: 'Platforms, Tools, Interfaces, Communities, Digital Twins' },
  { value: '3', unit: 'pillars', label: 'Institutional Pillars', desc: 'Technology & Research, Project Development, Education & Impact' },
  { value: '1', unit: 'gen.', label: 'Generation Horizon', desc: 'Transforming Florida within one generation — by 2050' },
  { value: '∞', unit: 'reach', label: 'Community Scale', desc: 'From civic leaders to students, residents to engineers' },
]

const FLDT_PILLARS = [
  {
    icon: '⬡',
    title: 'Technology & Research',
    subtitle: 'HiPerGator Powered',
    body: 'FLDT supports, builds, and leverages UF\'s computational capacities — becoming a central hub for geospatial digital twin technologies. AI-enabled platforms perform hazard scenarios across social, environmental, and infrastructural models.',
    tag: 'Pillar 01',
    color: '#c9a84c',
  },
  {
    icon: '◈',
    title: 'Project & Product Development',
    subtitle: 'Private Sector Partnership',
    body: 'Rapidly prototyping solutions through patents and tech transfer, enabling architects, urban designers, ecologists and engineers to better assemble, model, compare, and visualize urban information in service of project-defined needs.',
    tag: 'Pillar 02',
    color: '#4a90d9',
  },
  {
    icon: '◎',
    title: 'Impact, Training & Education',
    subtitle: 'University-Wide Curriculum',
    body: 'Incorporating digital twin technologies into university pedagogy to transform design practice, inform community-engaged decision making, and reshape development processes through data-enriched, human-centered applications.',
    tag: 'Pillar 03',
    color: '#e85d5d',
  },
]

const FLDT_PRODUCTS = [
  { icon: '⬡', title: 'Platforms', desc: 'Reusable, extensible foundation — the Technical Core. Enables many tools and products to be built, deployed, and sustained.', color: '#c9a84c' },
  { icon: '+', title: 'Tools', desc: 'Packaged software modules performing specific tasks with real-world use cases and problems. Individual analytical components.', color: '#4a90d9' },
  { icon: '+', title: 'Interfaces', desc: 'Applications for specific usage modes — desktop, web-based, phone-based, VR, and AR — enabling broad community access.', color: '#7ed56f' },
  { icon: '+', title: 'Communities', desc: 'Groups of end-users providing two-way feedback through development and utilization. Professional, educational, or advocacy.', color: '#a78bfa' },
  { icon: '=', title: 'Digital Twins', desc: 'Production-level deployable applications integrating multiple tools with defined user base, use cases, and interface.', color: '#e85d5d' },
]

function StatCard({ value, unit, label, desc, index }: typeof FLDT_STATS[0] & { index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.2 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(30px)', transition: `opacity 0.7s ease ${index * 0.12}s, transform 0.7s ease ${index * 0.12}s`, padding: '36px 32px', border: '1px solid rgba(201,168,76,0.15)', background: 'rgba(201,168,76,0.03)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '2px', background: 'linear-gradient(to right, var(--color-gold), transparent)' }} />
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '56px', fontWeight: 900, color: 'var(--color-gold)', lineHeight: 1, letterSpacing: '-0.03em' }}>
        {value}<span style={{ fontSize: '18px', fontWeight: 400, marginLeft: '4px', opacity: 0.6 }}>{unit}</span>
      </div>
      <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#fff', marginTop: '12px', marginBottom: '8px' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-body)', fontSize: '13px', color: 'rgba(255,255,255,0.42)', lineHeight: 1.6, fontWeight: 300 }}>{desc}</div>
    </div>
  )
}

function PillarCard({ icon, title, subtitle, body, tag, color, index }: typeof FLDT_PILLARS[0] & { index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.15 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(40px)', transition: `opacity 0.8s ease ${index * 0.15}s, transform 0.8s ease ${index * 0.15}s, border-color 0.3s ease, background 0.3s ease`, padding: '40px 36px', border: `1px solid ${hovered ? color + '50' : 'rgba(255,255,255,0.06)'}`, background: hovered ? `${color}08` : 'rgba(255,255,255,0.02)', cursor: 'default', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: hovered ? '100%' : '0%', height: '2px', background: `linear-gradient(to right, ${color}, transparent)`, transition: 'width 0.5s ease' }} />
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '22px', color: color, marginBottom: '20px', transition: 'transform 0.3s ease', transform: hovered ? 'scale(1.1)' : 'scale(1)', display: 'inline-block' }}>{icon}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.25em', color: color, textTransform: 'uppercase', marginBottom: '10px' }}>{tag}</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: '#fff', letterSpacing: '-0.01em', marginBottom: '6px' }}>{title}</h3>
      <div style={{ fontFamily: 'var(--font-body)', fontSize: '12px', color: 'rgba(255,255,255,0.38)', marginBottom: '18px', fontWeight: 300 }}>{subtitle}</div>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: 'rgba(255,255,255,0.58)', lineHeight: 1.78, fontWeight: 300 }}>{body}</p>
    </div>
  )
}

// =====================================================================================
// OperatorIcon — animated SVG for the leftmost equation operator on each row.
// Hex (foundation) for Platforms, rotating + for the middle three, pulsing =
// with energy bursts for Digital Twins.
// =====================================================================================
function OperatorIcon({ kind, color, size = 28 }: { kind: 'hex' | 'plus' | 'eq'; color: string; size?: number }) {
  if (kind === 'hex') {
    return (
      <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
        <g style={{ transformOrigin: '16px 16px', animation: 'opHexSpin 18s linear infinite' }}>
          <polygon points="16,3 27,9 27,23 16,29 5,23 5,9" fill="none" stroke={color} strokeWidth="1.4" strokeOpacity="0.85" />
          <polygon points="16,9 22,12 22,20 16,23 10,20 10,12" fill="none" stroke={color} strokeWidth="0.9" strokeOpacity="0.5" />
        </g>
        <circle cx="16" cy="16" r="2.2" fill={color}>
          <animate attributeName="opacity" values="0.6;1;0.6" dur="2.2s" repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }
  if (kind === 'plus') {
    return (
      <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
        <circle cx="16" cy="16" r="13" fill="none" stroke={color} strokeOpacity="0.35" strokeWidth="1" />
        <g style={{ transformOrigin: '16px 16px', animation: 'opPlusSpin 8s linear infinite' }}>
          <line x1="16" y1="6" x2="16" y2="26" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <line x1="6" y1="16" x2="26" y2="16" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <circle cx="16" cy="16" r="2" fill={color}>
          <animate attributeName="r" values="1.6;3;1.6" dur="2.2s" repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }
  // eq
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <circle cx="16" cy="16" r="13" fill="none" stroke={color} strokeOpacity="0.4" strokeWidth="1">
        <animate attributeName="r" values="13;14.5;13" dur="2s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.4;0.85;0.4" dur="2s" repeatCount="indefinite" />
      </circle>
      <line x1="8" y1="13" x2="24" y2="13" stroke={color} strokeWidth="2.4" strokeLinecap="round">
        <animate attributeName="stroke-opacity" values="0.7;1;0.7" dur="1.8s" repeatCount="indefinite" />
      </line>
      <line x1="8" y1="19" x2="24" y2="19" stroke={color} strokeWidth="2.4" strokeLinecap="round">
        <animate attributeName="stroke-opacity" values="1;0.7;1" dur="1.8s" repeatCount="indefinite" />
      </line>
    </svg>
  )
}

// =====================================================================================
// ProductIcon — unique animated SVG visualization for each of the 5 products.
// Sits on the right side of the row (replaces the previous static hover arrow).
// =====================================================================================
function ProductIcon({ kind, color, hovered, size = 36 }: { kind: 'platforms' | 'tools' | 'interfaces' | 'communities' | 'twins'; color: string; hovered: boolean; size?: number }) {
  const fast = hovered

  if (kind === 'platforms') {
    // Stacked layers — the foundation. Layers shimmer & gently rise.
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
        <ellipse cx="20" cy="32" rx="14" ry="3" fill={color} opacity="0.85">
          <animate attributeName="opacity" values="0.7;1;0.7" dur={fast ? '1.4s' : '2.6s'} repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="20" cy="22" rx="12" ry="2.6" fill={color} opacity="0.55">
          <animate attributeName="opacity" values="0.4;0.75;0.4" dur={fast ? '1.4s' : '2.6s'} begin="0.2s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="20" cy="13" rx="10" ry="2.2" fill={color} opacity="0.4">
          <animate attributeName="opacity" values="0.25;0.6;0.25" dur={fast ? '1.4s' : '2.6s'} begin="0.4s" repeatCount="indefinite" />
        </ellipse>
        <circle cx="20" cy="6" r="1.8" fill={color}>
          <animate attributeName="cy" values="6;4;6" dur={fast ? '1.4s' : '2.6s'} repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }

  if (kind === 'tools') {
    // Two interlocking gears, opposite rotation directions.
    const Gear = ({ cx, cy, r, dir, dur }: { cx: number; cy: number; r: number; dir: 1 | -1; dur: string }) => (
      <g style={{ transformOrigin: `${cx}px ${cy}px`, animation: `gearSpin${dir > 0 ? 'CW' : 'CCW'} ${dur} linear infinite` }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="1.2" />
        {[0, 60, 120, 180, 240, 300].map((deg, i) => {
          const rad = (deg * Math.PI) / 180
          const x1 = cx + Math.cos(rad) * r
          const y1 = cy + Math.sin(rad) * r
          const x2 = cx + Math.cos(rad) * (r + 2.5)
          const y2 = cy + Math.sin(rad) * (r + 2.5)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        })}
        <circle cx={cx} cy={cy} r={r * 0.45} fill={color} opacity="0.85" />
      </g>
    )
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
        <Gear cx={14} cy={20} r={6} dir={1} dur={fast ? '2s' : '5s'} />
        <Gear cx={26} cy={14} r={4} dir={-1} dur={fast ? '1.4s' : '3.4s'} />
      </svg>
    )
  }

  if (kind === 'interfaces') {
    // Three device-frame icons that fade in/out cyclically (desktop → tablet → phone).
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
        {/* Desktop monitor */}
        <g>
          <animate attributeName="opacity" values="1;0;0;1" dur={fast ? '3s' : '6s'} repeatCount="indefinite" />
          <rect x="6" y="9" width="28" height="18" rx="1.5" fill="none" stroke={color} strokeWidth="1.4" />
          <rect x="9" y="12" width="22" height="12" fill={color} opacity="0.5" />
          <line x1="14" y1="30" x2="26" y2="30" stroke={color} strokeWidth="1.4" />
          <line x1="20" y1="27" x2="20" y2="30" stroke={color} strokeWidth="1.4" />
        </g>
        {/* Tablet */}
        <g>
          <animate attributeName="opacity" values="0;1;0;0" dur={fast ? '3s' : '6s'} repeatCount="indefinite" />
          <rect x="11" y="6" width="18" height="28" rx="2" fill="none" stroke={color} strokeWidth="1.4" />
          <rect x="13" y="9" width="14" height="20" fill={color} opacity="0.5" />
          <circle cx="20" cy="32" r="0.8" fill={color} />
        </g>
        {/* Phone */}
        <g>
          <animate attributeName="opacity" values="0;0;1;0" dur={fast ? '3s' : '6s'} repeatCount="indefinite" />
          <rect x="14" y="6" width="12" height="28" rx="2" fill="none" stroke={color} strokeWidth="1.4" />
          <rect x="15" y="10" width="10" height="18" fill={color} opacity="0.5" />
          <line x1="18" y1="32" x2="22" y2="32" stroke={color} strokeWidth="1.2" />
        </g>
      </svg>
    )
  }

  if (kind === 'communities') {
    // 5 small nodes around a central hub, with data packets flowing in and out.
    const angles = [0, 72, 144, 216, 288]
    return (
      <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
        {/* Connecting lines to center */}
        {angles.map((a, i) => {
          const rad = (a * Math.PI) / 180
          const x = 20 + Math.cos(rad) * 13
          const y = 20 + Math.sin(rad) * 13
          return <line key={i} x1="20" y1="20" x2={x} y2={y} stroke={color} strokeOpacity="0.45" strokeWidth="0.8" />
        })}
        {/* Outer nodes */}
        {angles.map((a, i) => {
          const rad = (a * Math.PI) / 180
          const x = 20 + Math.cos(rad) * 13
          const y = 20 + Math.sin(rad) * 13
          return (
            <circle key={i} cx={x} cy={y} r="2.5" fill={color}>
              <animate attributeName="r" values="2;3.4;2" dur={fast ? '1.4s' : '2.6s'} begin={`${i * 0.2}s`} repeatCount="indefinite" />
            </circle>
          )
        })}
        {/* Center hub */}
        <circle cx="20" cy="20" r="4" fill={color} opacity="0.85">
          <animate attributeName="opacity" values="0.7;1;0.7" dur={fast ? '1.2s' : '2.4s'} repeatCount="indefinite" />
        </circle>
        {/* Pulsing ring around center */}
        <circle cx="20" cy="20" r="4" fill="none" stroke={color} strokeWidth="0.8">
          <animate attributeName="r" values="4;10;4" dur={fast ? '1.6s' : '3s'} repeatCount="indefinite" />
          <animate attributeName="stroke-opacity" values="0.8;0;0.8" dur={fast ? '1.6s' : '3s'} repeatCount="indefinite" />
        </circle>
      </svg>
    )
  }

  // kind === 'twins' — globe with two orbiting rings (the synthesis of all four).
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <defs>
        <radialGradient id="twins-grad" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor={color} stopOpacity="0.55" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="9" fill="url(#twins-grad)" />
      <circle cx="20" cy="20" r="9" fill="none" stroke={color} strokeWidth="1.2" />
      <ellipse cx="20" cy="20" rx="9" ry="3" fill="none" stroke={color} strokeOpacity="0.5" strokeWidth="0.7" />
      {/* Two orbiting rings (rotated frames) */}
      <g style={{ transformOrigin: '20px 20px', animation: `twinsOrbit ${fast ? '4s' : '8s'} linear infinite` }}>
        <ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke={color} strokeOpacity="0.7" strokeWidth="1" transform="rotate(20 20 20)" />
      </g>
      <g style={{ transformOrigin: '20px 20px', animation: `twinsOrbitR ${fast ? '5s' : '10s'} linear infinite` }}>
        <ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke={color} strokeOpacity="0.55" strokeWidth="0.8" transform="rotate(-30 20 20)" />
      </g>
      {/* Satellite dots on the orbits */}
      <circle r="1.5" fill={color}>
        <animateMotion path="M 20 8 A 14 5 20 1 1 20 32 A 14 5 20 1 1 20 8 Z" dur={fast ? '4s' : '8s'} repeatCount="indefinite" />
      </circle>
    </svg>
  )
}

// =====================================================================================
// AnimatedEquation — the equation banner where each component term lights
// up sequentially, like the formula being read aloud.
// =====================================================================================
function AnimatedEquation() {
  const TERMS: { text: string; color: string; isOp?: boolean }[] = [
    { text: 'Platforms', color: '#c9a84c' },
    { text: '+', color: 'rgba(255,255,255,0.45)', isOp: true },
    { text: 'Tools', color: '#4a90d9' },
    { text: '+', color: 'rgba(255,255,255,0.45)', isOp: true },
    { text: 'Interfaces', color: '#7ed56f' },
    { text: '+', color: 'rgba(255,255,255,0.45)', isOp: true },
    { text: 'Communities', color: '#a78bfa' },
    { text: '=', color: 'rgba(255,255,255,0.45)', isOp: true },
    { text: 'Digital Twins', color: '#e85d5d' },
  ]
  return (
    <span
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        flexWrap: 'wrap',
      }}
    >
      {TERMS.map((term, i) => (
        <span
          key={i}
          style={{
            color: term.color,
            opacity: term.isOp ? 0.75 : 1,
            display: 'inline-block',
            animation: `termHighlight 9s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            textShadow: term.isOp ? 'none' : `0 0 0 ${term.color}`,
          }}
        >
          {term.text}
        </span>
      ))}
    </span>
  )
}

// =====================================================================================
// ProductBlock — single column in the horizontal equation layout. Stacks the
// large animated icon over a title and short description (matches the
// reference figure layout: icon → title → desc).
// =====================================================================================
function ProductBlock({ product, index }: { product: typeof FLDT_PRODUCTS[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.1 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const productKind = (
    product.title === 'Platforms' ? 'platforms' :
    product.title === 'Tools' ? 'tools' :
    product.title === 'Interfaces' ? 'interfaces' :
    product.title === 'Communities' ? 'communities' : 'twins'
  ) as 'platforms' | 'tools' | 'interfaces' | 'communities' | 'twins'

  const isFinal = product.title === 'Digital Twins'

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: '1 1 0',
        minWidth: '170px',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(28px)',
        transition: `opacity 0.7s ease ${index * 0.12}s, transform 0.7s ease ${index * 0.12}s`,
        padding: '32px 18px 28px',
        textAlign: 'center',
        position: 'relative',
        cursor: 'default',
      }}
    >
      {/* Subtle backdrop emphasis on the final term (Digital Twins = result). */}
      {isFinal && (
        <div
          style={{
            position: 'absolute',
            inset: '14px 6px',
            background: `linear-gradient(180deg, ${product.color}08 0%, transparent 100%)`,
            border: `1px solid ${product.color}22`,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Animated icon disc — the visual anchor of each block. */}
      <div
        style={{
          width: '92px',
          height: '92px',
          margin: '0 auto 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          background: hovered ? `${product.color}1c` : `${product.color}0a`,
          border: `1px solid ${hovered ? product.color + '60' : product.color + '28'}`,
          transition: 'all 0.35s ease',
          transform: hovered ? 'scale(1.08)' : 'scale(1)',
          filter: hovered
            ? `drop-shadow(0 10px 22px ${product.color}66)`
            : `drop-shadow(0 4px 10px ${product.color}22)`,
          position: 'relative',
          zIndex: 1,
        }}
      >
        <ProductIcon kind={productKind} color={product.color} hovered={hovered} size={62} />
      </div>

      {/* Title */}
      <h4
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 700,
          color: '#fff',
          letterSpacing: '-0.01em',
          marginBottom: '6px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {product.title}
      </h4>

      {/* Tag */}
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '9px',
          letterSpacing: '0.22em',
          color: product.color,
          textTransform: 'uppercase',
          marginBottom: '14px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {isFinal ? 'Result' : `Term ${index + 1}`}
      </div>

      {/* Description */}
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '13px',
          color: 'rgba(255,255,255,0.62)',
          lineHeight: 1.7,
          fontWeight: 300,
          position: 'relative',
          zIndex: 1,
        }}
      >
        {product.desc}
      </p>
    </div>
  )
}

// =====================================================================================
// OperatorSeparator — large, gently pulsing + or = character that sits
// between two ProductBlocks, vertically aligned with the icon discs above.
// =====================================================================================
function OperatorSeparator({ kind, color }: { kind: 'plus' | 'eq'; color: string }) {
  return (
    <div
      style={{
        flex: '0 0 auto',
        width: '46px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        // Align the operator vertically with the icon discs (32px top padding + ~46px center).
        paddingTop: '60px',
      }}
      aria-hidden
    >
      <div
        style={{
          animation: 'opPulse 2.6s ease-in-out infinite',
          filter: `drop-shadow(0 0 10px ${color}66)`,
        }}
      >
        <OperatorIcon kind={kind} color={color} size={42} />
      </div>
    </div>
  )
}

export default function ContentSection() {
  const titleRef = useRef<HTMLDivElement>(null)
  const [titleVisible, setTitleVisible] = useState(false)
  const productsRef = useRef<HTMLDivElement>(null)
  const [productsVisible, setProductsVisible] = useState(false)

  useEffect(() => {
    const obs1 = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTitleVisible(true) }, { threshold: 0.3 })
    const obs2 = new IntersectionObserver(([e]) => { if (e.isIntersecting) setProductsVisible(true) }, { threshold: 0.1 })
    if (titleRef.current) obs1.observe(titleRef.current)
    if (productsRef.current) obs2.observe(productsRef.current)
    return () => { obs1.disconnect(); obs2.disconnect() }
  }, [])

  return (
    <section id="pillars" style={{ background: 'var(--color-void)', position: 'relative', overflow: 'hidden', paddingTop: '120px', paddingBottom: '120px' }}>
      <div style={{ position: 'absolute', top: '8%', right: '-200px', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(201,168,76,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '15%', left: '-150px', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(74,144,217,0.04) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px' }}>

        {/* Header */}
        <div ref={titleRef} style={{ marginBottom: '88px' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.3em', color: 'var(--color-gold)', textTransform: 'uppercase', marginBottom: '22px', opacity: titleVisible ? 1 : 0, transform: titleVisible ? 'translateY(0)' : 'translateY(20px)', transition: 'all 0.7s ease' }}>
            02 — FLDT Platform
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '48px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(40px, 5vw, 72px)', fontWeight: 900, color: '#fff', lineHeight: 1.0, letterSpacing: '-0.03em', maxWidth: '560px', opacity: titleVisible ? 1 : 0, transform: titleVisible ? 'translateY(0)' : 'translateY(30px)', transition: 'all 0.7s ease 0.15s' }}>
              Built for<br />Florida's<br /><em style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>resilience.</em>
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '16px', color: 'rgba(255,255,255,0.48)', maxWidth: '360px', lineHeight: 1.82, fontWeight: 300, opacity: titleVisible ? 1 : 0, transition: 'all 0.7s ease 0.3s', paddingBottom: '8px' }}>
              The Florida Digital Twin advances the scientific, technical, commercial and educational potential of geospatial digital twins for understanding and managing complex social, urban and environmental systems.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: 'rgba(201,168,76,0.1)', marginBottom: '100px' }}>
          {FLDT_STATS.map((stat, i) => <StatCard key={stat.label} {...stat} index={i} />)}
        </div>

        {/* Pillars */}
        <div style={{ marginBottom: '100px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '56px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase' }}>Institutional Pillars</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1px', background: 'rgba(255,255,255,0.04)' }}>
            {FLDT_PILLARS.map((p, i) => <PillarCard key={p.title} {...p} index={i} />)}
          </div>
        </div>

        {/* Products */}
        <div ref={productsRef} style={{ marginBottom: '100px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '56px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.25em', color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase' }}>Platform Products</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.07)' }} />
          </div>

          <div
            style={{
              opacity: productsVisible ? 1 : 0,
              transition: 'opacity 0.8s ease',
              border: '1px solid rgba(255,255,255,0.07)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Animated equation banner — terms light up sequentially. */}
            <div
              style={{
                padding: '20px 32px',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                background: 'linear-gradient(90deg, rgba(201,168,76,0.06) 0%, rgba(74,144,217,0.04) 100%)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <AnimatedEquation />
              {/* Slow shimmer sweep across the banner */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
                  pointerEvents: 'none',
                  animation: 'eqBannerSweep 7s ease-in-out infinite',
                }}
              />
            </div>

            {/* Horizontal equation: ProductBlock + Op + ProductBlock + Op + ... = Result */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                padding: '20px 24px 32px',
                gap: '4px',
                flexWrap: 'wrap',
              }}
            >
              {FLDT_PRODUCTS.map((p, i) => {
                const isLast = i === FLDT_PRODUCTS.length - 1
                return (
                  <Fragment key={p.title}>
                    <ProductBlock product={p} index={i} />
                    {!isLast && (
                      <OperatorSeparator
                        kind={i === FLDT_PRODUCTS.length - 2 ? 'eq' : 'plus'}
                        color={i === FLDT_PRODUCTS.length - 2 ? '#c9a84c' : 'rgba(255,255,255,0.55)'}
                      />
                    )}
                  </Fragment>
                )
              })}
            </div>
          </div>

          {/* Keyframes for all the animations in this products subsection. */}
          <style>{`
            @keyframes opHexSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            @keyframes opPlusSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            @keyframes gearSpinCW  { from { transform: rotate(0deg); }   to { transform: rotate(360deg); } }
            @keyframes gearSpinCCW { from { transform: rotate(0deg); }   to { transform: rotate(-360deg); } }
            @keyframes twinsOrbit  { from { transform: rotate(0deg); }   to { transform: rotate(360deg); } }
            @keyframes twinsOrbitR { from { transform: rotate(0deg); }   to { transform: rotate(-360deg); } }
            @keyframes opPulse {
              0%, 100% { transform: scale(1);    opacity: 0.85; }
              50%      { transform: scale(1.18); opacity: 1;    }
            }
            @keyframes eqBannerSweep {
              0%   { transform: translateX(-100%); }
              100% { transform: translateX(100%); }
            }
            @keyframes termHighlight {
              0%, 100%   { transform: translateY(0);    text-shadow: none; }
              45%        { transform: translateY(-2px); text-shadow: 0 0 14px currentColor; filter: brightness(1.4); }
              55%        { transform: translateY(-2px); text-shadow: 0 0 14px currentColor; filter: brightness(1.4); }
            }
          `}</style>
        </div>

        {/* Mission quote */}
        <div style={{ textAlign: 'center', padding: '72px 60px', border: '1px solid rgba(201,168,76,0.12)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-50px', left: '50%', transform: 'translateX(-50%)', fontFamily: 'var(--font-display)', fontSize: '180px', color: 'rgba(201,168,76,0.05)', lineHeight: 1, pointerEvents: 'none', userSelect: 'none' }}>"</div>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.3em', color: 'var(--color-gold)', textTransform: 'uppercase', marginBottom: '28px' }}>FLDT Mission</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 2.4vw, 34px)', fontWeight: 400, fontStyle: 'italic', color: 'rgba(255,255,255,0.86)', lineHeight: 1.55, maxWidth: '820px', margin: '0 auto 28px', position: 'relative' }}>
            To build an interactive, data-rich digital twin of Florida that transforms complex geospatial data into actionable insights for smarter planning, resilient infrastructure, and sustainable development.
          </p>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.25em', color: 'rgba(201,168,76,0.7)', textTransform: 'uppercase' }}>— Florida Digital Twin · FLDT Leadership Workshop, 2026</span>
        </div>

      </div>
    </section>
  )
}
