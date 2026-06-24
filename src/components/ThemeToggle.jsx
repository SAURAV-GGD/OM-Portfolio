import { motion } from 'framer-motion'
import useMagnetic from '../hooks/useMagnetic'

// Sun / moon toggle, fixed top-left. Magnetic + animated icon swap.
export default function ThemeToggle({ theme, onToggle }) {
  const ref = useMagnetic(0.3)
  const isDark = theme === 'dark'

  return (
    <button
      ref={ref}
      className="theme-toggle"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to default theme' : 'Switch to dark purple theme'}
      title={isDark ? 'Default theme' : 'Dark theme'}
    >
      <motion.span
        className="theme-toggle-icon"
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.34, 1.56, 0.64, 1] }}
      >
        {isDark ? (
          // moon
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        ) : (
          // sun
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        )}
      </motion.span>
    </button>
  )
}
