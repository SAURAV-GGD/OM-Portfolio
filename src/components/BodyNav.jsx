import { navItems } from '../data/content'

export default function BodyNav({ activeIndex }) {
  const go = (target) => {
    const el = document.getElementById(target)
    if (!el) return
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: 0 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav id="body-nav" aria-label="Page sections">
      <div className="bnav-group">
        {navItems.map((item, i) => (
          <div key={item.target} style={{ display: 'contents' }}>
            <button
              className={`bnav-item${i === activeIndex ? ' active' : ''}`}
              data-target={item.target}
              onClick={() => go(item.target)}
              aria-label={item.label}
            >
              <div className="bnav-dot" />
              <span className="bnav-label">{item.label}</span>
            </button>
            {i < navItems.length - 1 && <div className="bnav-connector" />}
          </div>
        ))}
      </div>
    </nav>
  )
}
