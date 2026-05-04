import { useEffect, useRef, useState } from 'react'

const NEIGHBORHOODS = [
  {
    name: 'Downtown',
    tagline: 'The Financial Core',
    color: '#c9a84c',
    desc: 'Glass towers meet historic facades along the St. Johns riverfront. The EverBank Stadium dominates the south bank. Skybridge connects it all.',
    coords: '30.3322° N, 81.6557° W',
    pop: '~25,000',
    vibe: 'Ambitious',
  },
  {
    name: 'Riverside',
    tagline: 'Arts & Soul',
    color: '#4a90d9',
    desc: 'Victorian homes and live oaks shade Five Points, where galleries, coffee shops, and music venues create the city\'s bohemian heartbeat.',
    coords: '30.3236° N, 81.6710° W',
    pop: '~18,000',
    vibe: 'Creative',
  },
  {
    name: 'San Marco',
    tagline: 'Mediterranean Elegance',
    color: '#e8b84b',
    desc: 'Spanish revival architecture surrounds the iconic San Marco Square. Top-rated dining, the Florida Theatre, and a community that values craft.',
    coords: '30.3094° N, 81.6494° W',
    pop: '~12,000',
    vibe: 'Refined',
  },
  {
    name: 'Jacksonville Beach',
    tagline: 'Surf & Sand',
    color: '#87ceeb',
    desc: 'The main beach strip pulses with activity year-round. Pier fishing, surfing at dawn, and a boardwalk scene that defines coastal Florida living.',
    coords: '30.2938° N, 81.3934° W',
    pop: '~23,000',
    vibe: 'Laid-back',
  },
  {
    name: 'Springfield',
    tagline: 'Historic Revival',
    color: '#ff8c42',
    desc: 'Florida\'s largest historic district. Bungalows and Craftsman homes being lovingly restored by a new generation reclaiming JAX\'s oldest neighborhood.',
    coords: '30.3402° N, 81.6493° W',
    pop: '~8,500',
    vibe: 'Pioneering',
  },
]

const TIMELINE = [
  { year: '1821', event: 'Incorporation', detail: 'Named after General Andrew Jackson, the city is formally established following Florida\'s acquisition from Spain.' },
  { year: '1901', event: 'Great Fire', detail: 'A catastrophic fire destroys most of downtown. The rebuilding effort creates Jacksonville\'s distinctive Gilded Age architecture.' },
  { year: '1968', event: 'Consolidation', detail: 'City and county governments merge, creating the nation\'s largest municipality by land area — a model studied worldwide.' },
  { year: '1995', event: 'NFL Jaguars', detail: 'The Jacksonville Jaguars bring NFL football to the First Coast, cementing the city\'s major-league status.' },
  { year: '2015', event: 'Super Bowl Host', detail: 'Jacksonville hosts Super Bowl XXXIX, showcasing the city to a global audience and spurring downtown development.' },
  { year: '2024', event: 'New Skyline', detail: 'A $3B development wave reshapes the waterfront with new stadiums, parks, and residential towers along the St. Johns.' },
]

export default function InteractiveSection() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeNeighborhood, setActiveNeighborhood] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const parallaxRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLDivElement>(null)
  const [timelineVisible, setTimelineVisible] = useState(false)
  const timelineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMouse = (e: MouseEvent) => {
      if (!parallaxRef.current) return
      const rect = parallaxRef.current.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      setMousePos({ x, y })
    }
    window.addEventListener('mousemove', onMouse)
    return () => window.removeEventListener('mousemove', onMouse)
  }, [])

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setTimelineVisible(true) },
      { threshold: 0.1 }
    )
    if (timelineRef.current) obs.observe(timelineRef.current)
    return () => obs.disconnect()
  }, [])

  const scrollNeighborhoods = (dir: number) => {
    const next = (activeNeighborhood + dir + NEIGHBORHOODS.length) % NEIGHBORHOODS.length
    setActiveNeighborhood(next)
  }

  const active = NEIGHBORHOODS[activeNeighborhood]

  return (
    <section
      id="stories"
      ref={sectionRef}
      style={{
        background: 'var(--color-void)',
        position: 'relative',
        overflow: 'hidden',
        paddingTop: '120px',
        paddingBottom: '0',
      }}
    >
      {/* ── Neighborhood Explorer ──────────────────────── */}
      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px', marginBottom: '140px' }}>
        <div style={{ marginBottom: '64px' }}>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.3em',
            color: 'var(--color-gold)',
            textTransform: 'uppercase',
            marginBottom: '20px',
          }}>03 — Neighborhoods</p>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(36px, 4.5vw, 64px)',
            fontWeight: 900,
            color: '#fff',
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
          }}>
            Every corner<br />
            tells a <em style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>different</em><br />
            story.
          </h2>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2px',
          background: 'rgba(201,168,76,0.1)',
          minHeight: '520px',
        }}>
          {/* Left: Abstract Map Visualization */}
          <div
            ref={parallaxRef}
            style={{
              background: 'rgba(5,13,26,0.95)',
              position: 'relative',
              overflow: 'hidden',
              minHeight: '520px',
            }}
          >
            {/* Grid lines */}
            {[...Array(8)].map((_, i) => (
              <div key={`h${i}`} style={{
                position: 'absolute',
                left: 0, right: 0,
                top: `${i * 12.5}%`,
                height: '1px',
                background: 'rgba(255,255,255,0.03)',
              }} />
            ))}
            {[...Array(8)].map((_, i) => (
              <div key={`v${i}`} style={{
                position: 'absolute',
                top: 0, bottom: 0,
                left: `${i * 12.5}%`,
                width: '1px',
                background: 'rgba(255,255,255,0.03)',
              }} />
            ))}

            {/* Parallax neighborhood dots */}
            {NEIGHBORHOODS.map((n, i) => {
              const positions = [
                { cx: 45, cy: 40 },
                { cx: 30, cy: 55 },
                { cx: 48, cy: 62 },
                { cx: 75, cy: 55 },
                { cx: 43, cy: 32 },
              ]
              const p = positions[i]
              const isActive = i === activeNeighborhood
              return (
                <button
                  key={n.name}
                  onClick={() => setActiveNeighborhood(i)}
                  style={{
                    position: 'absolute',
                    left: `${p.cx + mousePos.x * (4 - i)}%`,
                    top: `${p.cy + mousePos.y * (3 - i * 0.5)}%`,
                    transform: 'translate(-50%, -50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'none',
                    padding: 0,
                    transition: 'left 0.4s ease, top 0.4s ease',
                  }}
                >
                  <div style={{
                    width: isActive ? '20px' : '10px',
                    height: isActive ? '20px' : '10px',
                    borderRadius: '50%',
                    background: isActive ? n.color : 'rgba(255,255,255,0.3)',
                    border: isActive ? `3px solid ${n.color}` : '2px solid rgba(255,255,255,0.2)',
                    transition: 'all 0.4s ease',
                    boxShadow: isActive ? `0 0 24px ${n.color}80` : 'none',
                    position: 'relative',
                  }}>
                    {isActive && (
                      <div style={{
                        position: 'absolute',
                        inset: '-8px',
                        borderRadius: '50%',
                        border: `1px solid ${n.color}40`,
                        animation: 'pulse-gold 2s ease infinite',
                      }} />
                    )}
                  </div>
                  <span style={{
                    position: 'absolute',
                    left: '24px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    color: isActive ? '#fff' : 'rgba(255,255,255,0.4)',
                    whiteSpace: 'nowrap',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    transition: 'color 0.3s',
                  }}>{n.name}</span>
                </button>
              )
            })}

            {/* River line */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.3 }}>
              <path
                d="M 0 320 Q 150 290 250 310 Q 350 330 500 300 Q 600 280 700 295"
                fill="none"
                stroke="#4a90d9"
                strokeWidth="3"
                strokeDasharray="8 4"
              />
              <text x="100" y="305" fill="#4a90d9" fontSize="9" fontFamily="Space Mono" letterSpacing="2">ST JOHNS RIVER</text>
            </svg>

            {/* Coordinates display */}
            <div style={{
              position: 'absolute',
              bottom: '20px',
              left: '20px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'rgba(255,255,255,0.3)',
              letterSpacing: '0.1em',
            }}>
              {active.coords}
            </div>
          </div>

          {/* Right: Neighborhood Info */}
          <div style={{
            background: 'rgba(5,13,26,0.95)',
            padding: '52px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: `linear-gradient(to right, ${active.color}, transparent)`,
              transition: 'background 0.5s ease',
            }} />

            <div>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.25em',
                color: active.color,
                textTransform: 'uppercase',
                marginBottom: '8px',
                transition: 'color 0.3s ease',
              }}>{active.tagline}</div>

              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '52px',
                fontWeight: 900,
                color: '#fff',
                letterSpacing: '-0.03em',
                lineHeight: 1,
                marginBottom: '28px',
                transition: 'all 0.3s ease',
              }}>{active.name}</h3>

              <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: '15px',
                color: 'rgba(255,255,255,0.6)',
                lineHeight: 1.8,
                fontWeight: 300,
                marginBottom: '40px',
                maxWidth: '400px',
              }}>{active.desc}</p>
            </div>

            <div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '20px',
                marginBottom: '40px',
              }}>
                {[
                  { label: 'Population', value: active.pop },
                  { label: 'Vibe', value: active.vibe },
                ].map(item => (
                  <div key={item.label} style={{
                    padding: '16px',
                    border: `1px solid ${active.color}25`,
                    background: `${active.color}06`,
                  }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '6px' }}>{item.label}</div>
                    <div style={{ fontFamily: 'var(--font-body)', fontSize: '18px', fontWeight: 600, color: '#fff' }}>{item.value}</div>
                  </div>
                ))}
              </div>

              {/* Navigation */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <button
                  onClick={() => scrollNeighborhoods(-1)}
                  style={{
                    width: '44px', height: '44px',
                    border: '1px solid rgba(255,255,255,0.15)',
                    background: 'transparent',
                    color: '#fff',
                    cursor: 'none',
                    fontSize: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'border-color 0.2s, background 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = active.color
                    e.currentTarget.style.background = `${active.color}20`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >←</button>

                <div style={{ display: 'flex', gap: '6px' }}>
                  {NEIGHBORHOODS.map((_, i) => (
                    <div
                      key={i}
                      onClick={() => setActiveNeighborhood(i)}
                      style={{
                        width: i === activeNeighborhood ? '24px' : '6px',
                        height: '6px',
                        borderRadius: '3px',
                        background: i === activeNeighborhood ? active.color : 'rgba(255,255,255,0.2)',
                        transition: 'all 0.3s ease',
                        cursor: 'none',
                      }}
                    />
                  ))}
                </div>

                <button
                  onClick={() => scrollNeighborhoods(1)}
                  style={{
                    width: '44px', height: '44px',
                    border: '1px solid rgba(255,255,255,0.15)',
                    background: 'transparent',
                    color: '#fff',
                    cursor: 'none',
                    fontSize: '18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'border-color 0.2s, background 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = active.color
                    e.currentTarget.style.background = `${active.color}20`
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >→</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Timeline ──────────────────────────────────────── */}
      <div
        ref={timelineRef}
        style={{
          background: 'rgba(5,10,20,0.8)',
          borderTop: '1px solid rgba(201,168,76,0.12)',
          padding: '100px 0',
        }}
      >
        <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px' }}>
          <div style={{ marginBottom: '60px' }}>
            <p style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.3em',
              color: 'var(--color-gold)',
              textTransform: 'uppercase',
              marginBottom: '16px',
            }}>04 — History</p>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(36px, 4vw, 56px)',
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '-0.03em',
            }}>
              Two centuries<br />of <em style={{ color: 'var(--color-gold)', fontStyle: 'italic' }}>becoming.</em>
            </h2>
          </div>

          {/* Horizontal scroll timeline */}
          <div ref={scrollRef} style={{ position: 'relative' }}>
            {/* Connecting line */}
            <div style={{
              position: 'absolute',
              top: '28px',
              left: '28px',
              right: '28px',
              height: '1px',
              background: 'linear-gradient(to right, var(--color-gold), rgba(201,168,76,0.1))',
              pointerEvents: 'none',
            }} />

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: '0',
            }}>
              {TIMELINE.map((item, i) => (
                <div
                  key={item.year}
                  style={{
                    padding: '0 20px 0 0',
                    opacity: timelineVisible ? 1 : 0,
                    transform: timelineVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: `all 0.7s ease ${i * 0.12}s`,
                  }}
                >
                  <div style={{
                    width: '56px',
                    height: '56px',
                    border: '1px solid var(--color-gold)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '20px',
                    background: 'rgba(201,168,76,0.08)',
                    position: 'relative',
                    zIndex: 1,
                  }}>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '9px',
                      fontWeight: 700,
                      color: 'var(--color-gold)',
                      letterSpacing: '0.05em',
                    }}>{item.year}</span>
                  </div>

                  <div style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '14px',
                    fontWeight: 700,
                    color: '#fff',
                    marginBottom: '8px',
                    letterSpacing: '-0.01em',
                  }}>{item.event}</div>

                  <p style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    color: 'rgba(255,255,255,0.45)',
                    lineHeight: 1.65,
                    fontWeight: 300,
                  }}>{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── CTA Banner ──────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(201,168,76,0.12) 0%, rgba(74,144,217,0.08) 100%)',
        borderTop: '1px solid rgba(201,168,76,0.15)',
        padding: '100px 48px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.3em',
          color: 'var(--color-gold)',
          textTransform: 'uppercase',
          marginBottom: '24px',
          position: 'relative',
        }}>Plan Your Visit</p>

        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(40px, 6vw, 80px)',
          fontWeight: 900,
          color: '#fff',
          lineHeight: 1,
          letterSpacing: '-0.04em',
          marginBottom: '32px',
          position: 'relative',
        }}>
          Jacksonville<br />
          awaits you.
        </h2>

        <p style={{
          fontFamily: 'var(--font-body)',
          fontSize: '17px',
          color: 'rgba(255,255,255,0.5)',
          maxWidth: '480px',
          margin: '0 auto 48px',
          lineHeight: 1.7,
          fontWeight: 300,
          position: 'relative',
        }}>
          From sunrise surf sessions to rooftop sundowners over the St. Johns,
          discover what makes this city unlike any other in America.
        </p>

        <div style={{
          display: 'flex',
          gap: '16px',
          justifyContent: 'center',
          position: 'relative',
        }}>
          <a
            href="#hero"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: 'var(--color-void)',
              background: 'var(--color-gold)',
              textDecoration: 'none',
              padding: '18px 48px',
              borderRadius: '2px',
              transition: 'all 0.3s ease',
              display: 'inline-block',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 20px 50px rgba(201,168,76,0.4)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            Start Your Journey
          </a>
        </div>
      </div>
    </section>
  )
}
