import { useState } from 'react'

export default function LoginScreen({ onSignIn, error }) {
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    await onSignIn(token.trim())
    setBusy(false)
  }

  return (
    <div className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <div>
          <h1>Portfolio Admin</h1>
          <p className="muted" style={{ marginTop: 4 }}>Paste the admin token to continue.</p>
        </div>
        <label>
          Admin token
          <input
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoFocus
            required
          />
        </label>
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-primary" disabled={busy || !token.trim()}>
          {busy ? 'Checking…' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
