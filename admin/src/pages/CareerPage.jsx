import { useEffect, useState } from 'react'
import {
  createJob, createStage, deleteJob, deleteStage,
  listJobs, listStages, updateJob, updateStage,
} from '../api'

const blankStage = { name: '', when: '', position: 100 }
const blankJob = (stageId) => ({
  stage_id: stageId, label: '', status: 'passed', title: '', meta: '', tags: [], bullets: [], position: 100,
})

export default function CareerPage() {
  const [stages, setStages] = useState(null)
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  const [stageDraft, setStageDraft] = useState(blankStage)
  const [busy, setBusy] = useState(null)

  function load() {
    Promise.all([listStages(), listJobs()])
      .then(([s, j]) => { setStages(s); setJobs(j) })
      .catch((err) => setError(err.message))
  }
  useEffect(load, [])

  async function addStage(event) {
    event.preventDefault()
    setError('')
    try {
      await createStage({ ...stageDraft, position: Number(stageDraft.position) || 100 })
      setStageDraft(blankStage)
      load()
    } catch (err) { setError(err.message) }
  }

  function editStage(id, key, value) {
    setStages((prev) => prev.map((s) => (s.id === id ? { ...s, [key]: value } : s)))
  }

  async function saveStage(stage) {
    setBusy(`stage-${stage.id}`)
    setError('')
    try {
      await updateStage(stage.id, { name: stage.name, when: stage.when, position: Number(stage.position) || 100 })
      load()
    } catch (err) { setError(err.message) } finally { setBusy(null) }
  }

  async function removeStage(id) {
    setBusy(`stage-${id}`)
    setError('')
    try {
      await deleteStage(id)
      load()
    } catch (err) { setError(err.message) } finally { setBusy(null) }
  }

  if (stages === null) return <p className="muted">Loading…</p>

  return (
    <>
      <h2>Career timeline</h2>
      <p className="page-note">Stages (Education, KPIT Technologies, Recognition, …) and the jobs/entries inside each one.</p>
      {error && <p className="error-text">{error}</p>}

      {stages.length === 0 && <p className="empty">No stages yet — add one below.</p>}
      {stages.map((stage) => (
        <div className="card" key={stage.id}>
          <div className="row">
            <input value={stage.name} onChange={(e) => editStage(stage.id, 'name', e.target.value)} placeholder="Stage name" style={{ flex: 1 }} />
            <input value={stage.when} onChange={(e) => editStage(stage.id, 'when', e.target.value)} placeholder="When (e.g. 2019 – 2023)" style={{ maxWidth: 200 }} />
            <input
              type="number"
              value={stage.position}
              onChange={(e) => editStage(stage.id, 'position', e.target.value)}
              placeholder="Order"
              style={{ maxWidth: 90 }}
            />
          </div>
          <div className="row" style={{ marginBottom: 16 }}>
            <button className="btn btn-primary" disabled={busy === `stage-${stage.id}`} onClick={() => saveStage(stage)}>Save stage</button>
            <button className="btn btn-danger" disabled={busy === `stage-${stage.id}`} onClick={() => removeStage(stage.id)}>Delete stage (and its jobs)</button>
          </div>

          <JobList
            stageId={stage.id}
            jobs={jobs.filter((j) => j.stage_id === stage.id)}
            onChanged={load}
            setError={setError}
          />
        </div>
      ))}

      <form className="card" onSubmit={addStage}>
        <div className="list-item-head"><strong>Add stage</strong></div>
        <div className="row">
          <input value={stageDraft.name} onChange={(e) => setStageDraft({ ...stageDraft, name: e.target.value })} placeholder="Stage name" required style={{ flex: 1 }} />
          <input value={stageDraft.when} onChange={(e) => setStageDraft({ ...stageDraft, when: e.target.value })} placeholder="When" required style={{ maxWidth: 200 }} />
          <input
            type="number"
            value={stageDraft.position}
            onChange={(e) => setStageDraft({ ...stageDraft, position: e.target.value })}
            placeholder="Order"
            style={{ maxWidth: 90 }}
          />
        </div>
        <button className="btn btn-primary">+ Add stage</button>
      </form>
    </>
  )
}

function JobList({ stageId, jobs, onChanged, setError }) {
  const [draft, setDraft] = useState(blankJob(stageId))
  const [busyId, setBusyId] = useState(null)
  const [localJobs, setLocalJobs] = useState(jobs)

  useEffect(() => setLocalJobs(jobs), [jobs])

  function edit(id, key, value) {
    setLocalJobs((prev) => prev.map((j) => (j.id === id ? { ...j, [key]: value } : j)))
  }

  function editListField(id, key, raw) {
    edit(id, key, raw.split(',').map((s) => s.trim()).filter(Boolean))
  }

  async function save(job) {
    setBusyId(job.id)
    setError('')
    try {
      await updateJob(job.id, {
        stage_id: stageId,
        label: job.label,
        status: job.status,
        title: job.title,
        meta: job.meta,
        tags: job.tags,
        bullets: job.bullets,
        position: Number(job.position) || 100,
      })
      onChanged()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function remove(id) {
    setBusyId(id)
    setError('')
    try {
      await deleteJob(id)
      onChanged()
    } catch (err) { setError(err.message) } finally { setBusyId(null) }
  }

  async function add(event) {
    event.preventDefault()
    setError('')
    try {
      await createJob({ ...draft, position: Number(draft.position) || 100 })
      setDraft(blankJob(stageId))
      onChanged()
    } catch (err) { setError(err.message) }
  }

  return (
    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
      <strong style={{ fontSize: '0.875rem' }}>Jobs in this stage</strong>
      {localJobs.length === 0 && <p className="empty" style={{ padding: '8px 0' }}>None yet.</p>}
      {localJobs.map((job) => (
        <div className="card" key={job.id} style={{ background: 'var(--surface-2)' }}>
          <div className="row">
            <input value={job.label} onChange={(e) => edit(job.id, 'label', e.target.value)} placeholder="Short label" style={{ flex: 1 }} />
            <select value={job.status} onChange={(e) => edit(job.id, 'status', e.target.value)} style={{ maxWidth: 130 }}>
              <option value="passed">passed</option>
              <option value="running">running</option>
              <option value="pending">pending</option>
            </select>
          </div>
          <input value={job.title} onChange={(e) => edit(job.id, 'title', e.target.value)} placeholder="Full title" style={{ marginBottom: 12 }} />
          <input value={job.meta} onChange={(e) => edit(job.id, 'meta', e.target.value)} placeholder="Meta line (org · place · dates)" style={{ marginBottom: 12 }} />
          <label>
            Tags (comma separated)
            <input value={job.tags.join(', ')} onChange={(e) => editListField(job.id, 'tags', e.target.value)} />
          </label>
          <label>
            Bullets (one per line)
            <textarea
              value={job.bullets.join('\n')}
              onChange={(e) => edit(job.id, 'bullets', e.target.value.split('\n').map((s) => s.trim()).filter(Boolean))}
            />
          </label>
          <input
            type="number"
            value={job.position}
            onChange={(e) => edit(job.id, 'position', e.target.value)}
            placeholder="Order"
            style={{ maxWidth: 90, marginBottom: 12 }}
          />
          <div className="row">
            <button className="btn btn-primary" disabled={busyId === job.id} onClick={() => save(job)}>Save</button>
            <button className="btn btn-danger" disabled={busyId === job.id} onClick={() => remove(job.id)}>Delete</button>
          </div>
        </div>
      ))}

      <form className="card" style={{ background: 'var(--surface-2)' }} onSubmit={add}>
        <div className="list-item-head"><strong>Add job</strong></div>
        <div className="row">
          <input value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} placeholder="Short label" required style={{ flex: 1 }} />
          <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} style={{ maxWidth: 130 }}>
            <option value="passed">passed</option>
            <option value="running">running</option>
            <option value="pending">pending</option>
          </select>
        </div>
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Full title" required style={{ marginBottom: 12 }} />
        <input value={draft.meta} onChange={(e) => setDraft({ ...draft, meta: e.target.value })} placeholder="Meta line" required style={{ marginBottom: 12 }} />
        <label>
          Tags (comma separated)
          <input
            value={draft.tags.join(', ')}
            onChange={(e) => setDraft({ ...draft, tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })}
          />
        </label>
        <label>
          Bullets (one per line)
          <textarea
            value={draft.bullets.join('\n')}
            onChange={(e) => setDraft({ ...draft, bullets: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean) })}
          />
        </label>
        <input
          type="number"
          value={draft.position}
          onChange={(e) => setDraft({ ...draft, position: e.target.value })}
          placeholder="Order"
          style={{ maxWidth: 90, marginBottom: 12 }}
        />
        <button className="btn btn-primary">+ Add job</button>
      </form>
    </div>
  )
}
