import { useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { getProfile, getProjects } from './api'
import { formatRelativeDate } from './utils/formatRelativeDate'
import PillNav from './components/PillNav'
import Hero from './components/Hero'
import AboutPage from './components/AboutPage'
import Pipeline from './components/Pipeline'
import Toolbox from './components/Toolbox'
import Projects from './components/Projects'
import Contact from './components/Contact'

/** Intro page (/) — the template's network-graphic hero, followed by
 *  the existing career pipeline / toolbox / projects / contact sections
 *  anchor-linked from the pill nav's Writing/Projects/Speaking/
 *  Newsletter items (see PillNav's doc on why those aren't separate
 *  routes). */
function IntroPage({ profile, projects }) {
  const updated = formatRelativeDate(profile.updated_at)
  return (
    <>
      <PillNav />
      <main>
        <Hero profile={profile} />
        <Pipeline stages={profile.stages} />
        <Toolbox profile={profile} />
        <Projects projects={projects} />
        <Contact email={profile.email} />
      </main>
      <footer className="footer wrap">
        <p>
          © {new Date().getFullYear()} {profile.name}.
          {updated && <> Updated {updated}</>}
        </p>
      </footer>
    </>
  )
}

/** Jump to the top of the new page on every route change, or to the
 *  hashed section when the pill nav links to one (e.g. /#projects from
 *  /about). Without this, the browser keeps whatever scroll position the
 *  previous page was at since client-side routing never reloads the
 *  document — and a plain hash link does not work either, because
 *  Intro's sections do not exist in the DOM yet on the render where the
 *  route switches away from /about. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = hash.slice(1)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView()
  }, [pathname, hash])
  return null
}

export default function App() {
  const [profile, setProfile] = useState(null)
  const [projects, setProjects] = useState([])
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    getProfile().then(setProfile).catch(() => setFailed(true))
    getProjects().then(setProjects).catch(() => setProjects([]))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (failed) {
    return (
      <div className="status-screen">
        <p>The portfolio data could not be loaded.</p>
        <button className="btn btn-primary" onClick={load}>Try again</button>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="status-screen" aria-busy="true">
        <p>Loading…</p>
      </div>
    )
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<IntroPage profile={profile} projects={projects} />} />
        <Route path="/about" element={<AboutPage profile={profile} />} />
      </Routes>
    </>
  )
}
