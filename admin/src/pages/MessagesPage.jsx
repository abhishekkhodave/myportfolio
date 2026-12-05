import { useEffect, useState } from 'react'
import { deleteMessage, listMessages } from '../api'

export default function MessagesPage() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  function load() {
    listMessages().then(setItems).catch((err) => setError(err.message))
  }
  useEffect(load, [])

  async function remove(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteMessage(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  if (items === null) return <p className="muted">Loading…</p>

  return (
    <>
      <h2>Messages</h2>
      <p className="page-note">Contact form submissions. View-and-delete only — there is nothing to edit here.</p>
      {error && <p className="error-text">{error}</p>}

      {items.length === 0 && <p className="empty">No messages yet.</p>}
      {items.map((item) => (
        <div className="card" key={item.id}>
          <div className="list-item-head">
            <strong>{item.name} &lt;{item.email}&gt;</strong>
            <span className="muted">{new Date(item.created_at).toLocaleString()}</span>
          </div>
          <p style={{ whiteSpace: 'pre-wrap', marginTop: 10 }}>{item.body}</p>
          <button className="btn btn-danger" disabled={busyId === item.id} onClick={() => remove(item.id)}>Delete</button>
        </div>
      ))}
    </>
  )
}
