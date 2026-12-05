import { useEffect, useState } from 'react'
import { createSkillGroup, deleteSkillGroup, listSkillGroups, updateSkillGroup } from '../api'

const blank = { group: '', items: [], position: 100 }

export default function SkillsPage() {
  const [groups, setGroups] = useState(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState(blank)
  const [draftItem, setDraftItem] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [newItemByGroup, setNewItemByGroup] = useState({})

  function load() {
    listSkillGroups().then(setGroups).catch((err) => setError(err.message))
  }
  useEffect(load, [])

  function edit(id, key, value) {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, [key]: value } : g)))
  }

  function addItemTo(id) {
    const value = (newItemByGroup[id] || '').trim()
    if (!value) return
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, items: [...g.items, value] } : g)))
    setNewItemByGroup((prev) => ({ ...prev, [id]: '' }))
  }

  function removeItemFrom(id, index) {
    setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, items: g.items.filter((_, i) => i !== index) } : g)))
  }

  async function save(group) {
    setBusyId(group.id)
    setError('')
    try {
      await updateSkillGroup(group.id, { group: group.group, items: group.items, position: Number(group.position) || 100 })
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function remove(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteSkillGroup(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  function addDraftItem() {
    const value = draftItem.trim()
    if (!value) return
    setDraft((prev) => ({ ...prev, items: [...prev.items, value] }))
    setDraftItem('')
  }

  async function addGroup(event) {
    event.preventDefault()
    setError('')
    try {
      await createSkillGroup({ ...draft, position: Number(draft.position) || 100 })
      setDraft(blank)
      load()
    } catch (err) { setError(err.message) }
  }

  if (groups === null) return <p className="muted">Loading…</p>

  return (
    <>
      <h2>Skills</h2>
      <p className="page-note">Skill groups and the chips inside them, shown on the Toolbox section and About page.</p>
      {error && <p className="error-text">{error}</p>}

      {groups.length === 0 && <p className="empty">No skill groups yet — add one below.</p>}
      {groups.map((g) => (
        <div className="card" key={g.id}>
          <div className="row">
            <input value={g.group} onChange={(e) => edit(g.id, 'group', e.target.value)} placeholder="Group name" style={{ flex: 1 }} />
            <input
              type="number"
              value={g.position}
              onChange={(e) => edit(g.id, 'position', e.target.value)}
              placeholder="Order"
              style={{ maxWidth: 90 }}
            />
          </div>

          <ul className="chip-list">
            {g.items.map((item, index) => (
              <li key={index}>
                {item}
                <button type="button" onClick={() => removeItemFrom(g.id, index)}>×</button>
              </li>
            ))}
          </ul>
          <div className="row" style={{ marginTop: 8 }}>
            <input
              value={newItemByGroup[g.id] || ''}
              onChange={(e) => setNewItemByGroup((prev) => ({ ...prev, [g.id]: e.target.value }))}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addItemTo(g.id) } }}
              placeholder="Add skill, press Enter"
              style={{ flex: 1 }}
            />
            <button type="button" className="btn" onClick={() => addItemTo(g.id)}>+ Add</button>
          </div>

          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" disabled={busyId === g.id} onClick={() => save(g)}>Save</button>
            <button className="btn btn-danger" disabled={busyId === g.id} onClick={() => remove(g.id)}>Delete group</button>
          </div>
        </div>
      ))}

      <form className="card" onSubmit={addGroup}>
        <div className="list-item-head"><strong>Add skill group</strong></div>
        <div className="row">
          <input value={draft.group} onChange={(e) => setDraft({ ...draft, group: e.target.value })} placeholder="Group name" required style={{ flex: 1 }} />
          <input
            type="number"
            value={draft.position}
            onChange={(e) => setDraft({ ...draft, position: e.target.value })}
            placeholder="Order"
            style={{ maxWidth: 90 }}
          />
        </div>
        <ul className="chip-list">
          {draft.items.map((item, index) => (
            <li key={index}>
              {item}
              <button type="button" onClick={() => setDraft((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }))}>×</button>
            </li>
          ))}
        </ul>
        <div className="row" style={{ marginTop: 8 }}>
          <input
            value={draftItem}
            onChange={(e) => setDraftItem(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addDraftItem() } }}
            placeholder="Add skill, press Enter"
            style={{ flex: 1 }}
          />
          <button type="button" className="btn" onClick={addDraftItem}>+ Add</button>
        </div>
        <button className="btn btn-primary" style={{ marginTop: 12 }}>+ Add group</button>
      </form>
    </>
  )
}
