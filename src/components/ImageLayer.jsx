import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import { getTheme } from '../data/themes'

// Full-bleed portrait that pans head -> shoes as you scroll.
// The image is shown at full viewport WIDTH (no horizontal crop, so the whole
// body is visible), and we pan vertically across its REAL measured height so
// the bottom of the picture lines up with the bottom of the page.
export default function ImageLayer({ theme = 'default', onLoad }) {
  const imgRef = useRef(null)
  const { scrollYProgress } = useScroll()

  // Per-theme hero. The dark image may not exist yet — onError falls back to
  // the default hero so nothing breaks until it's uploaded.
  const wantedSrc = getTheme(theme).hero
  const [src, setSrc] = useState(wantedSrc)
  useEffect(() => { setSrc(getTheme(theme).hero) }, [theme])
  const handleError = () => {
    if (src !== '/hero.jpeg') setSrc('/hero.jpeg')
  }

  // pan = how far we can travel before the image bottom reaches the viewport
  // bottom. start = vertical offset when the image is shorter than the viewport
  // (centres it instead of leaving a gap at the top).
  const [{ pan, start }, setGeom] = useState({ pan: 0, start: 0 })

  const measure = () => {
    const img = imgRef.current
    if (!img || !img.naturalWidth) return
    const displayH = window.innerWidth * (img.naturalHeight / img.naturalWidth)
    const vh = window.innerHeight
    if (displayH > vh) setGeom({ pan: displayH - vh, start: 0 })
    else setGeom({ pan: 0, start: (vh - displayH) / 2 })
  }

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLoad = () => {
    measure()
    onLoad && onLoad()
  }

  // Map full-page scroll progress -> vertical pan across the picture.
  const rawY = useTransform(scrollYProgress, [0, 1], [start, start - pan])
  const y = useSpring(rawY, { stiffness: 90, damping: 30, mass: 0.5 })

  return (
    <div id="image-layer">
      <div className="image-fade-top" />
      <motion.img
        id="hero-img"
        key={src}
        ref={imgRef}
        src={src}
        alt="Om — full body portrait"
        onLoad={handleLoad}
        onError={handleError}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{ y, x: '-50%' }}
      />
      <div className="image-fade-bottom" />
    </div>
  )
}
