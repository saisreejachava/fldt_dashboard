import { useEffect, useRef, useState } from 'react'

// =====================================================================================
// BlogSection — "Project Updates & Research Notes" — four cards with category,
// date, summary and a hover-lifted "Read article" link.
// =====================================================================================

interface Post {
  category: string
  categoryColor: string
  date: string
  readMin: string
  title: string
  summary: string
  author: string
}

const POSTS: Post[] = [
  {
    category: 'Architecture',
    categoryColor: '#c9a84c',
    date: 'Mar 14, 2026',
    readMin: '8 min read',
    title: 'Designing a Scalable Digital Twin Architecture',
    summary:
      'How we built a tile-streamed, time-aware geospatial backend that handles 12,000 concurrent web sessions across the state of Florida — without sacrificing 60 fps in the browser.',
    author: 'Dr. Maya Patel',
  },
  {
    category: 'Engineering',
    categoryColor: '#5fb0ff',
    date: 'Feb 27, 2026',
    readMin: '11 min read',
    title: 'Using React and Three.js for 3D Geospatial Interfaces',
    summary:
      'Lessons from shipping the FLDT web client: when to reach for React-Three-Fiber, when to drop into raw WebGL, and how we keep the React tree out of the render loop.',
    author: 'Jordan Liu',
  },
  {
    category: 'Data Science',
    categoryColor: '#7ed56f',
    date: 'Jan 18, 2026',
    readMin: '6 min read',
    title: 'Integrating Real-Time Data Layers into Urban Models',
    summary:
      'A walkthrough of our IoT, traffic, and weather-radar fusion pipeline — including how we handle late-arriving sensor data and reconcile conflicting feeds in the live twin.',
    author: 'Dr. Andre Reyes',
  },
  {
    category: 'Policy',
    categoryColor: '#e85d8e',
    date: 'Dec 02, 2025',
    readMin: '9 min read',
    title: 'How Digital Twins Support Smarter Infrastructure Decisions',
    summary:
      'Findings from our pilot with three Florida municipalities — what city engineers actually used, where the twin changed minds, and where it failed to convince stakeholders.',
    author: 'Sasha Kim, MPA',
  },
]

function PostCard({ post, index }: { post: Post; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.15 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const ar = parseInt(post.categoryColor.slice(1, 3), 16)
  const ag = parseInt(post.categoryColor.slice(3, 5), 16)
  const ab = parseInt(post.categoryColor.slice(5, 7), 16)
  const accentRgb = `${ar},${ag},${ab}`

  return (
    <article
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? `translateY(${hovered ? '-6px' : '0'})` : 'translateY(40px)',
        transition: `opacity 0.7s ease ${index * 0.1}s, transform 0.4s cubic-bezier(0.16,1,0.3,1) ${visible ? 0 : index * 0.1}s, border-color 0.3s ease, background 0.3s ease, box-shadow 0.4s ease`,
        background: hovered ? `linear-gradient(180deg, rgba(${accentRgb},0.06) 0%, rgba(255,255,255,0.025) 100%)` : 'rgba(255,255,255,0.025)',
        border: `1px solid ${hovered ? `rgba(${accentRgb},0.4)` : 'rgba(255,255,255,0.07)'}`,
        borderRadius: '4px',
        padding: '32px 30px 28px 30px',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: hovered
          ? `0 30px 60px -15px rgba(${accentRgb},0.22), 0 0 0 1px rgba(${accentRgb},0.06)`
          : '0 12px 30px -8px rgba(0,0,0,0.35)',
      }}
    >
      {/* Top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(to right, ${post.categoryColor}, transparent)`,
          opacity: hovered ? 1 : 0.5,
          transition: 'opacity 0.4s ease',
        }}
      />

      {/* Category + date */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '20px' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.22em',
            color: post.categoryColor,
            textTransform: 'uppercase',
            padding: '5px 10px',
            border: `1px solid rgba(${accentRgb},0.3)`,
            background: `rgba(${accentRgb},0.06)`,
            borderRadius: '2px',
          }}
        >
          {post.category}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            letterSpacing: '0.18em',
            color: 'rgba(255,255,255,0.45)',
            textTransform: 'uppercase',
          }}
        >
          {post.date} · {post.readMin}
        </span>
      </div>

      {/* Title */}
      <h3
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '24px',
          fontWeight: 700,
          color: hovered ? '#fff' : 'rgba(255,255,255,0.94)',
          lineHeight: 1.25,
          letterSpacing: '-0.01em',
          marginBottom: '14px',
          transition: 'color 0.25s ease',
        }}
      >
        {post.title}
      </h3>

      {/* Summary */}
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '14px',
          color: 'rgba(255,255,255,0.66)',
          lineHeight: 1.7,
          fontWeight: 300,
          marginBottom: '24px',
        }}
      >
        {post.summary}
      </p>

      {/* Footer: author + read link */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '18px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '12px',
            color: 'rgba(255,255,255,0.55)',
            fontWeight: 500,
          }}
        >
          {post.author}
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.15em',
            color: post.categoryColor,
            textTransform: 'uppercase',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            transform: hovered ? 'translateX(4px)' : 'translateX(0)',
            transition: 'transform 0.3s cubic-bezier(0.16,1,0.3,1)',
          }}
        >
          Read article
          <span style={{ display: 'inline-block', transform: hovered ? 'translateX(2px)' : 'translateX(0)', transition: 'transform 0.3s ease' }}>→</span>
        </span>
      </div>
    </article>
  )
}

export default function BlogSection() {
  const titleRef = useRef<HTMLDivElement>(null)
  const [titleVisible, setTitleVisible] = useState(false)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setTitleVisible(true) }, { threshold: 0.3 })
    if (titleRef.current) obs.observe(titleRef.current)
    return () => obs.disconnect()
  }, [])

  return (
    <section id="updates" style={{ background: 'var(--color-deep)', position: 'relative', overflow: 'hidden', paddingTop: '140px', paddingBottom: '140px' }}>
      {/* Subtle grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(74,144,217,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.025) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 75%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '0 48px', position: 'relative' }}>
        {/* Header */}
        <div
          ref={titleRef}
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '48px',
            marginBottom: '64px',
            flexWrap: 'wrap',
          }}
        >
          <div>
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
              06 — From the Lab
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(38px, 4.6vw, 64px)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                opacity: titleVisible ? 1 : 0,
                transform: titleVisible ? 'translateY(0)' : 'translateY(30px)',
                transition: 'all 0.7s ease 0.15s',
              }}
            >
              Project Updates &amp;<br />
              <em style={{ color: 'var(--color-river)', fontStyle: 'italic' }}>Research Notes</em>.
            </h2>
          </div>

          <a
            href="#updates"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.18em',
              color: 'rgba(255,255,255,0.85)',
              textTransform: 'uppercase',
              textDecoration: 'none',
              padding: '14px 22px',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '2px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              opacity: titleVisible ? 1 : 0,
              transition: 'all 0.7s ease 0.3s, background 0.25s ease, border-color 0.25s ease',
              background: 'rgba(255,255,255,0.02)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(95,176,255,0.08)'
              e.currentTarget.style.borderColor = 'rgba(95,176,255,0.45)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'
            }}
          >
            View all articles <span>→</span>
          </a>
        </div>

        {/* Posts grid (2x2) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '24px',
          }}
        >
          {POSTS.map((p, i) => (
            <PostCard key={p.title} post={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
