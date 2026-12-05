import { useEffect, useState } from 'react'

/** Reads the theme index.html's pre-paint script already set on
 *  <html data-theme>, exposes it as state, and keeps <html> + localStorage
 *  in sync with any later change — so every page shares one source of
 *  truth instead of each component tracking its own copy. The pre-paint
 *  script (index.html) is what avoids a light/dark flash on first load;
 *  this hook only takes over for in-session toggling. */
export default function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* ignore */ }
  }, [theme])

  const toggle = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  return [theme, toggle]
}
