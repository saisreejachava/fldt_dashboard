const FOOTER_COLS = [
  {
    title: 'Explore',
    links: ['Downtown', 'Riverside & Avondale', 'San Marco', 'Springfield', 'Jacksonville Beach', 'Ponte Vedra', 'Mandarin'],
  },
  {
    title: 'Experience',
    links: ['Arts & Culture', 'Dining Scene', 'Outdoor Adventures', 'Sports & Entertainment', 'Live Music', 'Historical Sites', 'Day Trips'],
  },
  {
    title: 'Resources',
    links: ['Visitor Guide', 'Maps & Directions', 'Local Events', 'Transportation', 'Hotels & Stays', 'Getting Here', 'City Services'],
  },
  {
    title: 'City',
    links: ['About Jacksonville', 'Economic Development', 'City Government', 'Education', 'Healthcare', 'Demographics', 'Press & Media'],
  },
  {
    title: 'Connect',
    links: ['Contact Tourism', 'Newsletter', 'Social Media', 'Press Inquiries', 'Partnership', 'Feedback', 'Sitemap'],
  },
]

export default function Footer() {
  return (
    <footer style={{
      background: '#020408',
      borderTop: '1px solid rgba(201,168,76,0.12)',
      paddingTop: '80px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle background texture */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(201,168,76,0.02) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(74,144,217,0.02) 0%, transparent 50%)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px', position: 'relative' }}>
        {/* Top: Brand + tagline */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          paddingBottom: '60px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          marginBottom: '60px',
        }}>
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '48px',
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '-0.04em',
              lineHeight: 1,
              marginBottom: '8px',
            }}>JAX</div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.3em',
              color: 'var(--color-gold)',
              textTransform: 'uppercase',
            }}>Jacksonville, Florida</div>
          </div>

          <div style={{ textAlign: 'right', maxWidth: '320px' }}>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              color: 'rgba(255,255,255,0.4)',
              lineHeight: 1.7,
              fontWeight: 300,
              marginBottom: '16px',
            }}>
              Where Florida begins and the possibilities are endless.
              The First Coast welcomes you home.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              {['Instagram', 'Twitter', 'YouTube'].map(s => (
                <a
                  key={s}
                  href="#"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.15em',
                    color: 'rgba(255,255,255,0.35)',
                    textDecoration: 'none',
                    textTransform: 'uppercase',
                    padding: '8px 14px',
                    border: '1px solid rgba(255,255,255,0.08)',
                    transition: 'color 0.2s, border-color 0.2s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = 'var(--color-gold)'
                    e.currentTarget.style.borderColor = 'rgba(201,168,76,0.4)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = 'rgba(255,255,255,0.35)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                  }}
                >{s}</a>
              ))}
            </div>
          </div>
        </div>

        {/* Column links */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '40px',
          paddingBottom: '60px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          {FOOTER_COLS.map(col => (
            <div key={col.title}>
              <h4 style={{
                fontFamily: 'var(--font-body)',
                fontSize: '12px',
                fontWeight: 700,
                color: '#fff',
                marginBottom: '20px',
                letterSpacing: '0.05em',
              }}>{col.title}</h4>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {col.links.map(link => (
                  <li key={link}>
                    <a
                      href="#"
                      style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '12px',
                        color: 'rgba(255,255,255,0.35)',
                        textDecoration: 'none',
                        fontWeight: 300,
                        transition: 'color 0.2s',
                        display: 'block',
                        lineHeight: 1.4,
                      }}
                      onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.8)')}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.35)')}
                    >{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '28px 0',
          gap: '24px',
        }}>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '11px',
            color: 'rgba(255,255,255,0.25)',
            fontWeight: 300,
          }}>
            Copyright © 2025 Jacksonville Tourism & Visit Florida. All rights reserved.
          </p>

          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {['Privacy Policy', 'Terms of Use', 'Accessibility', 'Cookie Preferences'].map(item => (
              <a
                key={item}
                href="#"
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '11px',
                  color: 'rgba(255,255,255,0.25)',
                  textDecoration: 'none',
                  fontWeight: 300,
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.25)')}
              >{item}</a>
            ))}
          </div>

          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            letterSpacing: '0.15em',
            color: 'rgba(201,168,76,0.4)',
            textTransform: 'uppercase',
          }}>
            30.3322° N, 81.6557° W
          </div>
        </div>
      </div>
    </footer>
  )
}
