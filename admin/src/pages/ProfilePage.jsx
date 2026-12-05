import { useEffect, useState } from 'react'
import { getProfile, updateProfile } from '../api'

const emptyLink = () => ({ label: '', url: '' })

export default function ProfilePage() {
  const [form, setForm] = useState(null)
  const [status, setStatus] = useState('loading')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedAt, setSavedAt] = useState(null)

  useEffect(() => {
    getProfile()
      .then((data) => {
        setForm({ ...data, bio_long: data.bio_long.join('\n\n') })
        setStatus('ready')
      })
      .catch((err) => { setError(err.message); setStatus('error') })
  }, [])

  function set(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function setLink(index, key, value) {
    setForm((prev) => {
      const links = [...prev.links]
      links[index] = { ...links[index], [key]: value }
      return { ...prev, links }
    })
  }

  function addLink() {
    setForm((prev) => ({ ...prev, links: [...prev.links, emptyLink()] }))
  }

  function removeLink(index) {
    setForm((prev) => ({ ...prev, links: prev.links.filter((_, i) => i !== index) }))
  }

  async function save(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        bio_long: form.bio_long.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
      }
      delete payload.id
      const updated = await updateProfile(payload)
      setForm({ ...updated, bio_long: updated.bio_long.join('\n\n') })
      setSavedAt(new Date())
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (status === 'loading') return <p className="muted">Loading…</p>
  if (status === 'error') return <p className="error-text">{error}</p>

  return (
    <>
      <h2>Profile</h2>
      <p className="page-note">Name, headline, summary text and contact links shown across the site.</p>
      <form className="card" onSubmit={save}>
        <label>Name<input value={form.name} onChange={(e) => set('name', e.target.value)} required /></label>
        <label>Title<input value={form.title} onChange={(e) => set('title', e.target.value)} required /></label>
        <label>Location<input value={form.location} onChange={(e) => set('location', e.target.value)} required /></label>
        <label>Email<input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required /></label>
        <label>
          Summary (hero section)
          <textarea value={form.summary} onChange={(e) => set('summary', e.target.value)} required />
        </label>
        <label>
          About (short intro, top of About page)
          <textarea value={form.about} onChange={(e) => set('about', e.target.value)} required />
        </label>
        <label>
          Long bio (About page body)
          <textarea
            rows={8}
            value={form.bio_long}
            onChange={(e) => set('bio_long', e.target.value)}
          />
          <span className="hint">Separate paragraphs with a blank line.</span>
        </label>

        <label style={{ marginBottom: 6 }}>Links</label>
        <div className="row" style={{ flexDirection: 'column', marginBottom: 12 }}>
          {form.links.map((link, index) => (
            <div className="row" key={index}>
              <input
                placeholder="Label"
                value={link.label}
                onChange={(e) => setLink(index, 'label', e.target.value)}
                style={{ maxWidth: 140 }}
              />
              <input
                placeholder="URL"
                value={link.url}
                onChange={(e) => setLink(index, 'url', e.target.value)}
                style={{ flex: 1 }}
              />
              <button type="button" className="btn btn-danger" onClick={() => removeLink(index)}>Remove</button>
            </div>
          ))}
          <button type="button" className="btn" onClick={addLink}>+ Add link</button>
        </div>

        {error && <p className="error-text">{error}</p>}
        <div className="row" style={{ alignItems: 'center' }}>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
          {savedAt && <span className="status-text">Saved {savedAt.toLocaleTimeString()}</span>}
        </div>
      </form>
    </>
  )
}
