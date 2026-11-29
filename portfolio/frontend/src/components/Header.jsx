import { useState } from 'react'

const LINKS = [
  ['Career', '#journey'],
  ['Toolbox', '#toolbox'],
  ['Projects', '#projects'],
  ['Contact', '#contact'],
]

export default function Header({ name }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light')
  const initials = name.split(' ').map((part) => part[0]).join('')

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
        <a className="brand" href="#top" aria-label={`${name}, back to top`}>{initials}</a>
        <nav aria-label="Main">
          <ul className="nav">
            {LINKS.map(([label, href]) => (
              <li key={href}><a href={href}>{label}</a></li>
            ))}
          </ul>
        </nav>
        <button className="theme-toggle" onClick={toggleTheme} aria-pressed={theme === 'dark'}>
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </header>
  )
}
