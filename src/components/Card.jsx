import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useInView,
} from 'framer-motion'
import LiquidBeam from './LiquidBeam'

// Glass card with: scroll-linked entrance from the side, vertical parallax,
// spring-physics 3D tilt on mouse-move, and a spotlight glow that follows the
// cursor. `side` = 'left' | 'right' controls entrance direction + alignment.
export default function Card({ side = 'right', id, theme = 'default', children }) {
  const wrapRef = useRef(null)
  const glowRef = useRef(null)

  // Scroll-linked entrance + parallax for this specific card.
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  })

  const fromX = side === 'right' ? 90 : -90
  const rawX = useTransform(scrollYProgress, [0, 0.28], [fromX, 0])
  const x = useSpring(rawX, { stiffness: 80, damping: 22 })

  const rawOpacity = useTransform(scrollYProgress, [0, 0.22], [0, 1])
  const opacity = useSpring(rawOpacity, { stiffness: 120, damping: 30 })

  // Gentle parallax drift as the card travels through the viewport.
  const yParallax = useTransform(scrollYProgress, [0, 1], [40, -40])

  // Ignite the beam only AFTER the card has settled in place and its staggered
  // content has finished revealing — never during the entrance.
  const settled = useInView(wrapRef, { amount: 0.6, once: true })
  const [beamOn, setBeamOn] = useState(false)
  useEffect(() => {
    if (!settled) return
    // ~entrance settle + longest stagger delay (.66s) + a touch of breathing room
    const t = setTimeout(() => setBeamOn(true), 1000)
    return () => clearTimeout(t)
  }, [settled])

  // 3D tilt — spring-smoothed for that premium feel.
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const rotateX = useSpring(tiltX, { stiffness: 200, damping: 18 })
  const rotateY = useSpring(tiltY, { stiffness: 200, damping: 18 })

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    tiltX.set(((py - rect.height / 2) / (rect.height / 2)) * -5)
    tiltY.set(((px - rect.width / 2) / (rect.width / 2)) * 5)
    if (glowRef.current) {
      glowRef.current.style.left = px + 'px'
      glowRef.current.style.top = py + 'px'
    }
  }
  const onLeave = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  return (
    <section className={`section ${side === 'right' ? 'right-side' : 'left-side'}`} id={id} ref={wrapRef}>
      <div className="card-wrapper">
        <LiquidBeam active={beamOn} theme={theme} />
        <motion.div
          className="card"
          style={{ x, opacity, y: yParallax, rotateX, rotateY, transformPerspective: 900 }}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
        >
          <div className="card-glow" ref={glowRef} />
          <div className="card-shine" />
          <div className="card-content">{children}</div>
        </motion.div>
      </div>
    </section>
  )
}

// Staggered child reveal helper used inside cards.
export function Stagger({ children, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: 0.1 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
