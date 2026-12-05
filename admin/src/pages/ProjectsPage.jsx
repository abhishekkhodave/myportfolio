import { useEffect, useState } from 'react'
import { createProject, deleteProject, listProjects, updateProject } from '../api'

const blank = { title: '', summary: '', tags: [], repo_url: '', live_url: '', position: 100 }

function toPayload(item) {
  return {
    title: item.title,
    summary: item.summary,
    tags: item.tags,
    repo_url: item.repo_url || null,
    live_url: item.live_url || null,
    position: Number(item.position) || 100,
  }
}

export default function ProjectsPage() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState(blank)
  const [busyId, setBusyId] = useState(null)

  function load() {
    listProjects().then(setItems).catch((err) => setError(err.message))
  }
  useEffect(load, [])

  function edit(id, key, value) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)))
  }

  async function save(item) {
    setBusyId(item.id)
    setError('')
    try {
      await updateProject(item.id, toPayload(item))
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function remove(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteProject(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function add(event) {
    event.preventDefault()
    setError('')
    try {
      await createProject(toPayload(draft))
      setDraft(blank)
      load()
    } catch (err) { setError(err.message) }
  }

  if (items === null) return <p className="muted">Loading…</p>

  return (
    <>
      <h2>Projects</h2>
      <p className="page-note">The project cards shown in the Projects section.</p>
      {error && <p className="error-text">{error}</p>}

      {items.length === 0 && <p className="empty">No projects yet — add one below.</p>}
      {items.map((item) => (
        <div className="card" key={item.id}>
          <input value={item.title} onChange={(e) => edit(item.id, 'title', e.target.value)} placeholder="Title" style={{ marginBottom: 12 }} />
          <textarea value={item.summary} onChange={(e) => edit(item.id, 'summary', e.target.value)} placeholder="Summary" style={{ marginBottom: 12 }} />
          <label>
            Tags (comma separated)
            <input
              value={item.tags.join(', ')}
              onChange={(e) => edit(item.id, 'tags', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
            />
          </label>
          <div className="row">
            <input value={item.repo_url || ''} onChange={(e) => edit(item.id, 'repo_url', e.target.value)} placeholder="Repo URL (optional)" style={{ flex: 1 }} />
            <input value={item.live_url || ''} onChange={(e) => edit(item.id, 'live_url', e.target.value)} placeholder="Live URL (optional)" style={{ flex: 1 }} />
            <input
              type="number"
              value={item.position}
              onChange={(e) => edit(item.id, 'position', e.target.value)}
              placeholder="Order"
              style={{ maxWidth: 90 }}
            />
          </div>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" disabled={busyId === item.id} onClick={() => save(item)}>Save</button>
            <button className="btn btn-danger" disabled={busyId === item.id} onClick={() => remove(item.id)}>Delete</button>
          </div>
        </div>
      ))}

      <form className="card" onSubmit={add}>
        <div className="list-item-head"><strong>Add project</strong></div>
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Title" required style={{ marginBottom: 12 }} />
        <textarea value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} placeholder="Summary" required style={{ marginBottom: 12 }} />
        <label>
          Tags (comma separated)
          <input
            value={draft.tags.join(', ')}
            onChange={(e) => setDraft({ ...draft, tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
          />
        </label>
        <div className="row">
          <input value={draft.repo_url} onChange={(e) => setDraft({ ...draft, repo_url: e.target.value })} placeholder="Repo URL (optional)" style={{ flex: 1 }} />
          <input value={draft.live_url} onChange={(e) => setDraft({ ...draft, live_url: e.target.value })} placeholder="Live URL (optional)" style={{ flex: 1 }} />
          <input
            type="number"
            value={draft.position}
            onChange={(e) => setDraft({ ...draft, position: e.target.value })}
            placeholder="Order"
            style={{ maxWidth: 90 }}
          />
        </div>
        <button className="btn btn-primary" style={{ marginTop: 12 }}>+ Add project</button>
      </form>
    </>
  )
}
