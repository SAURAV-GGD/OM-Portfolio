import Card, { Stagger } from './Card'
import { about, education, internships, skills, projects } from '../data/content'

// Shared card header (number / eyebrow / title / divider) with staggered reveal.
function CardHead({ data, startIndex = 0 }) {
  return (
    <>
      <Stagger index={startIndex}><div className="card-number">{data.number}</div></Stagger>
      <Stagger index={startIndex + 1}><p className="card-eyebrow">{data.eyebrow}</p></Stagger>
      <Stagger index={startIndex + 2}><h2 className="card-title">{data.title}</h2></Stagger>
      <Stagger index={startIndex + 3}><div className="card-divider" /></Stagger>
    </>
  )
}

export function About({ theme }) {
  return (
    <Card id="s-about" side="right" theme={theme}>
      <CardHead data={about} />
      <Stagger index={4}>
        <div className="card-body">
          {about.body.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </Stagger>
    </Card>
  )
}

export function Education({ theme }) {
  return (
    <Card id="s-education" side="left" theme={theme}>
      <CardHead data={education} />
      {education.entries.map((e, i) => (
        <Stagger key={i} index={4 + i}>
          <div className="edu-entry">
            <div className="edu-year">{e.year}</div>
            <div className="edu-degree">{e.degree}</div>
            <div className="edu-school">{e.school}</div>
          </div>
        </Stagger>
      ))}
    </Card>
  )
}

export function Internships({ theme }) {
  return (
    <Card id="s-internships" side="right" theme={theme}>
      <CardHead data={internships} />
      {internships.entries.map((e, i) => (
        <Stagger key={i} index={4 + i}>
          <div className="intern-entry">
            <div className="intern-dot-wrap">
              <div className="intern-dot" />
              {i < internships.entries.length - 1 && <div className="intern-line" />}
            </div>
            <div>
              <div className="intern-role">{e.role}</div>
              <div className="intern-company">{e.company}</div>
              <div className="intern-period">{e.period}</div>
            </div>
          </div>
        </Stagger>
      ))}
    </Card>
  )
}

export function Skills({ theme }) {
  return (
    <Card id="s-skills" side="left" theme={theme}>
      <CardHead data={skills} />
      {skills.categories.map((cat, i) => (
        <Stagger key={i} index={4 + i}>
          <div className="skill-category">
            <div className="skill-category-label">{cat.label}</div>
            <div className="skill-grid">
              {cat.items.map((s) => <span key={s} className="skill-tag">{s}</span>)}
            </div>
          </div>
        </Stagger>
      ))}
    </Card>
  )
}

export function Projects({ theme }) {
  return (
    <Card id="s-projects" side="right" theme={theme}>
      <CardHead data={projects} />
      {projects.entries.map((p, i) => (
        <Stagger key={i} index={4 + i}>
          <a className="project-entry" href={p.link} target={p.link.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
            <div className="project-name">
              {p.name}
              <span className="project-arrow">→</span>
            </div>
            <div className="project-desc">{p.desc}</div>
            <div className="project-tech">
              {p.tech.map((t) => <span key={t} className="project-tech-tag">{t}</span>)}
            </div>
          </a>
        </Stagger>
      ))}
    </Card>
  )
}
