// ──────────────────────────────────────────────
// All site content in one place — edit here.
// ──────────────────────────────────────────────

export const profile = {
  name: 'Om',
  eyebrow: 'Portfolio',
  tagline:
    'Developer & designer crafting purposeful digital experiences with precision and style.',
  email: 'omvardhan81@gmail.com',
  github: 'https://github.com/omvardhan81-hub',
  linkedin: 'https://www.linkedin.com/in/om-vardhan-0b228',
  footerTagline: 'Developer · Designer · Creator',
}

export const about = {
  number: '01',
  eyebrow: 'About Me',
  title: 'Who I Am',
  body: [
    `I'm Om, a passionate developer based in India who loves building clean, impactful products. I blend technical skill with design sensibility — whether crafting backend systems or pixel-perfect UIs.`,
    `When I'm not writing code, you'll find me exploring new frameworks, mentoring peers, or perfecting my personal style.`,
  ],
}

export const education = {
  number: '02',
  eyebrow: 'Education',
  title: 'Academic Journey',
  entries: [
    { year: '2022 – Present', degree: 'B.Tech in Computer Science', school: 'University · India' },
    { year: '2020 – 2022', degree: 'Higher Secondary (12th)', school: 'School · Bihar' },
    { year: '2018 – 2020', degree: 'Secondary (10th)', school: 'School · Bihar' },
  ],
}

export const internships = {
  number: '03',
  eyebrow: 'Experience',
  title: 'Internships',
  entries: [
    {
      role: 'Frontend Developer Intern',
      company: 'Tech Company',
      period: 'Jun 2024 – Aug 2024 · 3 months',
    },
    {
      role: 'Full-Stack Dev Intern',
      company: 'Startup',
      period: 'Dec 2023 – Feb 2024 · 3 months',
    },
  ],
}

export const skills = {
  number: '04',
  eyebrow: 'Skills',
  title: 'Tech Stack',
  categories: [
    { label: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'Java'] },
    { label: 'Frameworks', items: ['React', 'Next.js', 'Node.js', 'Express'] },
    { label: 'Tools & Databases', items: ['MongoDB', 'PostgreSQL', 'Git', 'Docker', 'Figma'] },
  ],
}

export const projects = {
  number: '05',
  eyebrow: 'Projects',
  title: "What I've Built",
  entries: [
    {
      name: 'Portfolio Website',
      desc: 'A scroll-driven portfolio with parallax image panning and glassmorphism cards.',
      tech: ['React', 'Framer Motion', 'WebGL'],
      link: '#',
    },
    {
      name: 'Project Two',
      desc: 'A full-stack application built with modern technologies.',
      tech: ['React', 'Node.js', 'MongoDB'],
      link: '#',
    },
    {
      name: 'Project Three',
      desc: 'An innovative solution showcasing design and development skills.',
      tech: ['Next.js', 'TypeScript', 'PostgreSQL'],
      link: '#',
    },
  ],
}

// Body-part navigation map (kept from the original concept)
export const navItems = [
  { target: 's-hero', label: 'Head' },
  { target: 's-about', label: 'Chest' },
  { target: 's-education', label: 'Waist' },
  { target: 's-internships', label: 'Legs' },
  { target: 's-skills', label: 'Knees' },
  { target: 's-projects', label: 'Shins' },
  { target: 's-footer', label: 'Shoes' },
]
