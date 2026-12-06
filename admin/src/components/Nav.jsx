import { NavLink } from 'react-router-dom'

const ITEMS = [
  { to: '/', label: 'Profile', end: true },
  { to: '/photos', label: 'Photos' },
  { to: '/stats', label: 'Stats' },
  { to: '/skills', label: 'Skills' },
  { to: '/career', label: 'Career' },
  { to: '/projects', label: 'Projects' },
  { to: '/messages', label: 'Messages' },
  { to: '/resume', label: 'Resume' },
]

// Public site's own URL — set VITE_PUBLIC_SITE_URL at build time if it
// differs from the dev default. This is a plain link, not an
// integration: the admin app never imports or routes into the public
// site's own code, it just points at wherever that site is hosted.
const PUBLIC_SITE_URL = import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:5173'

export default function Nav({ onSignOut }) {
  return (
    <nav className="app-nav">
      <h1>Portfolio Admin</h1>
      {ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : '')}>
          {item.label}
        </NavLink>
      ))}
      <div className="spacer" />
      <a className="site-link" href={PUBLIC_SITE_URL} target="_blank" rel="noopener noreferrer">
        View live site ↗
      </a>
      <button type="button" onClick={onSignOut}>Sign out</button>
    </nav>
  )
}
