import { useCallback, useEffect, useState } from 'react'

// Theme manager. Two themes:
//   'default' — the original navy / gold / blue identity
//   'dark'    — deep purple variant (purple shadows, violet accents, purple beams)
// Persists to localStorage and reflects onto <html data-theme="…"> so CSS,
// the WebGL background and the liquid beams can all react to it.
const KEY = 'om-theme'

export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'default'
    // ?theme=dark|default in the URL wins (shareable theme links), then the
    // persisted choice, then the default.
    const q = new URLSearchParams(window.location.search).get('theme')
    if (q === 'dark' || q === 'default') return q
    return localStorage.getItem(KEY) || 'default'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try { localStorage.setItem(KEY, theme) } catch { /* ignore */ }
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'default' : 'dark'))
  }, [])

  return [theme, toggle]
}
