import { motion } from 'framer-motion'
import { profile } from '../data/content'
import MagneticLink from './MagneticLink'

const MailIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
)

export default function Footer() {
  return (
    <section className="section" id="s-footer">
      <div className="footer-card-wrapper">
        <motion.div
          className="footer-card"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1] }}
        >
          <div className="footer-name">{profile.name}</div>
          <div className="footer-tagline">{profile.footerTagline}</div>
          <div className="contact-row">
            <MagneticLink className="contact-link primary" href={`mailto:${profile.email}`} strength={0.5}>
              <MailIcon /> Email Me
            </MagneticLink>
            <MagneticLink className="contact-link ghost" href={profile.github} target="_blank" rel="noopener noreferrer" strength={0.5}>
              GitHub
            </MagneticLink>
            <MagneticLink className="contact-link ghost" href={profile.linkedin} target="_blank" rel="noopener noreferrer" strength={0.5}>
              LinkedIn
            </MagneticLink>
          </div>
          <div className="footer-copy">© 2025 {profile.name} · Built with ♥, React & WebGL</div>
        </motion.div>
      </div>
    </section>
  )
}
