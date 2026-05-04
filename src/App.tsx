import { useEffect, useRef } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import CinematicSection from './components/CinematicSection'
import ProjectOverview from './components/ProjectOverview'
import ContentSection from './components/ContentSection'
import TimelineSection from './components/TimelineSection'
import BlogSection from './components/BlogSection'
import PartnersSection from './components/PartnersSection'
import Footer from './components/Footer'

export default function App() {
  const mainRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Intersection observer for scroll animations
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    document.querySelectorAll('.section-fade').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={mainRef} className="relative bg-void">
      <Navbar />
      <main>
        <HeroSection />
        <ProjectOverview />
        <CinematicSection />
        <ContentSection />
        <TimelineSection />
        <BlogSection />
        <PartnersSection />
      </main>
      <Footer />
    </div>
  )
}
