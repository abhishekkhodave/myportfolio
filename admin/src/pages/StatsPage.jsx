import { useEffect, useState } from 'react'
import { createStat, deleteStat, listStats, updateStat } from '../api'

const blank = { value: '', label: '', position: 100 }

export default function StatsPage() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState(blank)
  const [busyId, setBusyId] = useState(null)

  function load() {
    listStats().then(setItems).catch((err) => setError(err.message))
  }
  useEffect(load, [])

  async function add(event) {
    event.preventDefault()
    setError('')
    try {
      await createStat({ ...draft, position: Number(draft.position) || 100 })
      setDraft(blank)
      load()
    } catch (err) { setError(err.message) }
  }

  async function save(item) {
    setBusyId(item.id)
    setError('')
    try {
      await updateStat(item.id, { value: item.value, label: item.label, position: Number(item.position) || 100 })
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function remove(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteStat(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  function edit(id, key, value) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, [key]: value } : item)))
  }

  if (items === null) return <p className="muted">Loading…</p>

  return (
    <>
      <h2>Stats</h2>
      <p className="page-note">The highlight numbers shown on the hero/about sections (e.g. "3 years", "4.99 / 5").</p>
      {error && <p className="error-text">{error}</p>}

      {items.length === 0 && <p className="empty">No stats yet — add one below.</p>}
      {items.map((item) => (
        <div className="card" key={item.id}>
          <div className="row">
            <input value={item.value} onChange={(e) => edit(item.id, 'value', e.target.value)} placeholder="Value" style={{ maxWidth: 160 }} />
            <input value={item.label} onChange={(e) => edit(item.id, 'label', e.target.value)} placeholder="Label" style={{ flex: 1 }} />
            <input
              type="number"
              value={item.position}
              onChange={(e) => edit(item.id, 'position', e.target.value)}
              placeholder="Order"
              style={{ maxWidth: 90 }}
            />
          </div>
          <div className="row">
            <button className="btn btn-primary" disabled={busyId === item.id} onClick={() => save(item)}>Save</button>
            <button className="btn btn-danger" disabled={busyId === item.id} onClick={() => remove(item.id)}>Delete</button>
          </div>
        </div>
      ))}

      <form className="card" onSubmit={add}>
        <div className="list-item-head"><strong>Add stat</strong></div>
        <div className="row">
          <input value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} placeholder="Value (e.g. 3 years)" required style={{ maxWidth: 160 }} />
          <input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Label" required style={{ flex: 1 }} />
          <input
            type="number"
            value={draft.position}
            onChange={(e) => setDraft({ ...draft, position: e.target.value })}
            placeholder="Order"
            style={{ maxWidth: 90 }}
          />
        </div>
        <button className="btn btn-primary">+ Add stat</button>
      </form>
    </>
  )
}
