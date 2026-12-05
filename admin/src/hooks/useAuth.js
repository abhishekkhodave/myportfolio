import { useCallback, useState } from 'react'
import { checkToken, getToken, setToken } from '../api'

/** Gate for the whole admin app: 'checking' | 'in' | 'out'. The admin API
 *  already does the real auth (X-Admin-Token header, checked server-side
 *  in security.py) — this hook just verifies a saved token still works on
 *  load, and exposes signIn/signOut for the login screen and nav. */
export default function useAuth() {
  const [status, setStatus] = useState(() => (getToken() ? 'checking' : 'out'))
  const [error, setError] = useState('')

  const verify = useCallback(async () => {
    try {
      await checkToken()
      setStatus('in')
      return true
    } catch {
      setToken('')
      setStatus('out')
      return false
    }
  }, [])

  const signIn = useCallback(async (token) => {
    setError('')
    setToken(token)
    setStatus('checking')
    const ok = await verify()
    if (!ok) setError('That token was not accepted. Check it and try again.')
    return ok
  }, [verify])

  const signOut = useCallback(() => {
    setToken('')
    setStatus('out')
  }, [])

  return { status, error, verify, signIn, signOut }
}
