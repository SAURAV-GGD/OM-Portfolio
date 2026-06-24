import { useEffect, useState } from 'react'
import useLenis from './hooks/useLenis'
import useTheme from './hooks/useTheme'
import Cursor from './components/Cursor'
import MeshBackground from './components/MeshBackground'
import Loader from './components/Loader'
import ProgressBar from './components/ProgressBar'
import BodyNav from './components/BodyNav'
import ImageLayer from './components/ImageLayer'
import Hero from './components/Hero'
import Footer from './components/Footer'
import ThemeToggle from './components/ThemeToggle'
import { About, Education, Internships, Skills, Projects } from './components/Sections'
import { navItems } from './data/content'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [imgLoaded, setImgLoaded] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [theme, toggleTheme] = useTheme()

  useLenis()

  // Dismiss the loader once the hero image is in (or after a hard timeout).
  useEffect(() => {
    if (imgLoaded) {
      const t = setTimeout(() => setLoading(false), 1600)
      return () => clearTimeout(t)
    }
    const fallback = setTimeout(() => setLoading(false), 4200)
    return () => clearTimeout(fallback)
  }, [imgLoaded])

  // Track which section is active for the body-nav.
  useEffect(() => {
    const ids = navItems.map((n) => n.target)
    const onScroll = () => {
      const mid = window.innerHeight * 0.5
      let idx = 0
      for (let i = ids.length - 1; i >= 0; i--) {
        const el = document.getElementById(ids[i])
        if (el && el.getBoundingClientRect().top <= mid) { idx = i; break }
      }
      setActiveIndex(idx)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <Cursor />
      <MeshBackground theme={theme} />
      <Loader show={loading} />
      <ProgressBar />
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
      <BodyNav activeIndex={activeIndex} />
      <ImageLayer theme={theme} onLoad={() => setImgLoaded(true)} />

      <main>
        <Hero />
        <About theme={theme} />
        <Education theme={theme} />
        <Internships theme={theme} />
        <Skills theme={theme} />
        <Projects theme={theme} />
        <Footer />
      </main>
    </>
  )
}
