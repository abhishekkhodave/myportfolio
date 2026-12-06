import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import useAuth from './hooks/useAuth'
import LoginScreen from './components/LoginScreen'
import Nav from './components/Nav'
import ProfilePage from './pages/ProfilePage'
import PhotosPage from './pages/PhotosPage'
import StatsPage from './pages/StatsPage'
import SkillsPage from './pages/SkillsPage'
import CareerPage from './pages/CareerPage'
import ProjectsPage from './pages/ProjectsPage'
import MessagesPage from './pages/MessagesPage'
import ResumePage from './pages/ResumePage'

export default function App() {
  const { status, error, verify, signIn, signOut } = useAuth()

  useEffect(() => {
    if (status === 'checking') verify()
  }, [status, verify])

  if (status === 'checking') {
    return <div className="login-screen"><p className="muted">Checking token…</p></div>
  }

  if (status === 'out') {
    return <LoginScreen onSignIn={signIn} error={error} />
  }

  return (
    <div className="app-shell">
      <Nav onSignOut={signOut} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<ProfilePage />} />
          <Route path="/photos" element={<PhotosPage />} />
          <Route path="/stats" element={<StatsPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/career" element={<CareerPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/resume" element={<ResumePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
