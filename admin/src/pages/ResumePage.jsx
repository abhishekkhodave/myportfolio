import { useState } from 'react'
import { uploadResume } from '../api'

export default function ResumePage() {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  function chooseFile(event) {
    const selected = event.target.files?.[0] || null
    event.target.value = ''
    setFile(selected)
    setError('')
    setMessage('')
  }

  async function submit(event) {
    event.preventDefault()
    if (!file) return

    setUploading(true)
    setError('')
    setMessage('')
    try {
      await uploadResume(file)
      setFile(null)
      setMessage('Resume replaced. The public download now serves the new PDF.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <h2>Resume</h2>
      <p className="page-note">
        Upload a PDF to replace the current resume. The public site's Download resume buttons will
        serve the latest successful upload.
      </p>
      <form className="card" onSubmit={submit}>
        <label>
          Choose a PDF (10 MB maximum)
          <input type="file" accept=".pdf,application/pdf" onChange={chooseFile} />
        </label>
        {file && <p className="hint">Selected: {file.name}</p>}
        {error && <p className="error-text">{error}</p>}
        {message && <p className="status-text" role="status">{message}</p>}
        <button className="btn btn-primary" disabled={uploading || !file}>
          {uploading ? 'Uploading…' : 'Replace resume'}
        </button>
      </form>
    </>
  )
}
