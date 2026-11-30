import { useState } from 'react'

const LINKS = [
  ['Career', '#journey'],
  ['Toolbox', '#toolbox'],
  ['Projects', '#projects'],
  ['Contact', '#contact'],
]

const SOCIAL_LABELS = ['Email', 'LinkedIn', 'Instagram']

const SOCIAL_ICONS = {
  Email: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.56 9h3.56v11.452H3.56z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z" />
    </svg>
  ),
}

export default function Header({ name, links = [] }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const socialLinks = links.filter((link) => SOCIAL_LABELS.includes(link.label) && link.url)

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* storage can be unavailable (private mode); the theme still applies for this visit */
    }
  }

  return (
    <header className="header">
      <div className="header-inner wrap">
        <a className="brand" href="#top" aria-label={`${name}, back to top`}>{name}</a>
        <div className="header-right">
          <nav aria-label="Main">
            <ul className="nav">
              {LINKS.map(([label, href]) => (
                <li key={href}><a href={href}>{label}</a></li>
              ))}
            </ul>
          </nav>
          <nav className="header-socials" aria-label="Contact and social profiles">
            {socialLinks.map((link) => (
              <a
                className={`header-social-link social-${link.label.toLowerCase()}`}
                href={link.url}
                key={link.label}
                aria-label={link.label}
                title={link.label}
                target={link.url.startsWith('http') ? '_blank' : undefined}
                rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
              >
                {SOCIAL_ICONS[link.label]}
              </a>
            ))}
          </nav>
          <button className="theme-toggle" onClick={toggleTheme} aria-pressed={theme === 'dark'}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </div>
    </header>
  )
}
