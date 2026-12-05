import { useEffect, useRef, useState } from 'react'
import { activatePhoto, deletePhoto, listPhotos, photoThumbUrl, uploadPhoto } from '../api'

const SLOTS = [
  { slot: 'hero', label: 'Hero photo', note: 'Shown on the intro page.' },
  { slot: 'about', label: 'About photo', note: 'Shown on the About page.' },
]

function Thumb({ photo }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    let objectUrl = null
    let cancelled = false
    photoThumbUrl(photo.id).then((u) => {
      if (cancelled) return
      objectUrl = u
      setUrl(u)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [photo.id])

  if (!url) return <div className="photo-thumb muted">Loading…</div>
  return <img className="photo-thumb" src={url} alt={photo.filename} />
}

function SlotPanel({ slot, label, note }) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [uploading, setUploading] = useState(false)
  const fileInput = useRef(null)

  function load() {
    listPhotos(slot).then(setItems).catch((err) => setError(err.message))
  }
  useEffect(load, [slot])

  async function onFileChosen(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      await uploadPhoto(slot, file)
      load()
    } catch (err) { setError(err.message) } finally { setUploading(false) }
  }

  async function activate(id) {
    setBusyId(id)
    setError('')
    try {
      await activatePhoto(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function remove(id) {
    setBusyId(id)
    setError('')
    try {
      await deletePhoto(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <strong>{label}</strong>
          <p className="hint" style={{ marginTop: 2 }}>{note}</p>
        </div>
        <button className="btn btn-primary" disabled={uploading} onClick={() => fileInput.current?.click()}>
          {uploading ? 'Uploading…' : '+ Upload new photo'}
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          style={{ display: 'none' }}
          onChange={onFileChosen}
        />
      </div>

      {error && <p className="error-text">{error}</p>}

      {items === null && <p className="muted">Loading…</p>}
      {items && items.length === 0 && <p className="empty">No uploads yet for this slot — the site shows a fallback.</p>}

      {items && items.length > 0 && (
        <div className="photo-grid">
          {items.map((photo) => (
            <div className={`photo-card${photo.is_active ? ' photo-card-active' : ''}`} key={photo.id}>
              <Thumb photo={photo} />
              {photo.is_active && <span className="photo-badge">Live</span>}
              <div className="row" style={{ marginTop: 8 }}>
                {!photo.is_active && (
                  <button className="btn" disabled={busyId === photo.id} onClick={() => activate(photo.id)}>
                    Use this
                  </button>
                )}
                <button className="btn btn-danger" disabled={busyId === photo.id} onClick={() => remove(photo.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function PhotosPage() {
  return (
    <>
      <h2>Photos</h2>
      <p className="page-note">
        Hero and About each have their own picture. Uploading a new one makes it live immediately;
        older uploads are kept below so you can switch back to one, or delete the ones you don't want anymore.
      </p>
      {SLOTS.map(({ slot, label, note }) => (
        <SlotPanel key={slot} slot={slot} label={label} note={note} />
      ))}
    </>
  )
}
