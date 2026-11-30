import { useCallback, useEffect, useState } from 'react'
import { getProfile, getProjects } from './api'
import Header from './components/Header'
import Hero from './components/Hero'
import Pipeline from './components/Pipeline'
import Toolbox from './components/Toolbox'
import Projects from './components/Projects'
import Contact from './components/Contact'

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
      <Header name={profile.name} links={profile.links} />
      <main>
        <Hero profile={profile} />
        <Pipeline stages={profile.stages} />
        <Toolbox profile={profile} />
        <Projects projects={projects} />
        <Contact email={profile.email} />
      </main>
      <footer className="footer wrap">
        <p>© {new Date().getFullYear()} {profile.name}. Built with FastAPI and React.</p>
      </footer>
    </>
  )
}
