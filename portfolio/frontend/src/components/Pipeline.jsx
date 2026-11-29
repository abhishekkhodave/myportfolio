import { useEffect, useRef, useState } from 'react'

export default function Pipeline({ stages }) {
  const jobs = stages.flatMap((stage) => stage.jobs)
  const [selectedId, setSelectedId] = useState(jobs[0]?.id)
  const [running, setRunning] = useState(false)
  const ref = useRef(null)
  const selected = jobs.find((job) => job.id === selectedId)

  // Start the run animation once, when the pipeline scrolls into view.
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) {
      setRunning(true)
      return undefined
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRunning(true)
        observer.disconnect()
      }
    }, { threshold: 0.3 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="section wrap" id="journey">
      <h2>Career pipeline</h2>
      <p className="section-note">
        My path so far, laid out as pipeline stages. Select a job to see what it involved.
      </p>

      <div className={`pipeline${running ? ' is-running' : ''}`} ref={ref}>
        {stages.map((stage, index) => (
          <div className="stage" style={{ '--i': index }} key={stage.id}>
            <h3 className="stage-name">
              {stage.name}
              <span className="stage-when">{stage.when}</span>
            </h3>
            <ul className="jobs">
              {stage.jobs.map((job) => (
                <li key={job.id}>
                  <button
                    className={`job status-${job.status}${job.id === selectedId ? ' is-selected' : ''}`}
                    aria-pressed={job.id === selectedId}
                    onClick={() => setSelectedId(job.id)}
                  >
                    <span className="job-dot" aria-hidden="true" />
                    <span className="job-label">{job.label}</span>
                    <span className="job-status">{job.status}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {selected && (
        <article className="job-detail" key={selected.id} aria-live="polite">
          <h3>{selected.title}</h3>
          <p className="job-meta">{selected.meta}</p>
          {selected.tags?.length > 0 && (
            <ul className="chips">
              {selected.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
          <ul className="job-bullets">
            {selected.bullets.map((line) => <li key={line}>{line}</li>)}
          </ul>
        </article>
      )}
    </section>
  )
}
