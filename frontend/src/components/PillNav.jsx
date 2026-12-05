import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import useTheme from '../hooks/useTheme'

/** Floating pill nav, matching the template's top-right menu. Only
 *  Intro (/) and About (/about) are real routes (see App.jsx); the rest
 *  point at sections of the existing single-page content further down
 *  / — Writing has no dedicated content yet, so it falls back to About
 *  like Speaking does, rather than linking somewhere misleading.
 *
 *  This replaces Header.jsx as the ONLY nav on the site (the template
 *  has no separate brand-bar + pill-nav, just the pill). The light/dark
 *  toggle Header used to own lives here instead, next to the pill items,
 *  since this is the one nav shared by every page (Intro/About alike).
 *
 *  Item order mirrors the actual section order on Intro (top -> journey
 *  -> toolbox -> projects -> contact, see App.jsx's IntroPage) rather
 *  than an arbitrary label order, so Speaking (toolbox) sits before
 *  Projects like it does on the page. */
const ITEMS = [
  { label: 'Intro', to: '/', sectionId: 'top' },
  { label: 'Writing', to: '/#journey', sectionId: 'journey' },
  { label: 'Speaking', to: '/#toolbox', sectionId: 'toolbox' },
  { label: 'Projects', to: '/#projects', sectionId: 'projects' },
  { label: 'About', to: '/about' },
  { label: 'Newsletter', to: '/#contact', sectionId: 'contact' },
]

const SECTION_IDS = ITEMS.map((item) => item.sectionId).filter(Boolean)

export default function PillNav() {
  const location = useLocation()
  const onIntro = location.pathname === '/'
  const [theme, toggleTheme] = useTheme()
  // Scroll-spy: Intro's sections (journey/toolbox/projects/contact) live
  // on one page with hash links rather than routes, so NavLink's own
  // active-matching never lights them up — track which one is on screen
  // instead so every pill (not just Intro/About) can show as selected.
  const [activeSection, setActiveSection] = useState('top')

  useEffect(() => {
    if (!onIntro) return undefined
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(Boolean)
    if (elements.length === 0) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        if (visible.length > 0) {
          const top = visible.reduce((a, b) => (a.boundingClientRect.top <= b.boundingClientRect.top ? a : b))
          setActiveSection(top.target.id)
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
    )
    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [onIntro])

  return (
    <nav className="pill-nav" aria-label="Main">
      <ul>
        {ITEMS.map((item) => {
          const active = item.to === '/about'
            ? location.pathname === '/about'
            : onIntro && activeSection === item.sectionId
          return (
            <li key={item.label}>
              {/* Link (not a plain <a>) even for hash items: it keeps
                  navigation client-side, so clicking "Projects" while on
                  /about routes back to Intro and then scrolls to its
                  section (see App.jsx's ScrollToTop) instead of the
                  browser doing a hash-only jump that never leaves /about. */}
              <Link to={item.to} className={active ? 'is-active' : ''}>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
      <button
        className="theme-toggle"
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      >
        {/* Both icons share the button cell and cross-fade/rotate between
            each other (see .theme-toggle svg in styles.css) rather than
            swapping an emoji glyph, to match the site's own line-icon
            style (see SocialIcons.jsx) instead of an inconsistent font. */}
        <svg className="icon-sun" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.2 2.2M17.6 17.6l2.2 2.2M2.5 12h3M18.5 12h3M4.2 19.8l2.2-2.2M17.6 6.4l2.2-2.2" />
        </svg>
        <svg className="icon-moon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" />
        </svg>
      </button>
    </nav>
  )
}
