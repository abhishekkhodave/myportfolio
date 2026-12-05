import useRevealOnScroll from '../hooks/useRevealOnScroll'

export default function Projects({ projects }) {
  const [revealRef, revealed] = useRevealOnScroll()

  return (
    <section className="section wrap" id="projects">
      <h2>Projects</h2>
      {projects.length === 0 ? (
        <p className="empty">Projects will appear here once they are added.</p>
      ) : (
        <ul className={`project-list${revealed ? ' is-revealed' : ''}`} ref={revealRef}>
          {projects.map((project) => (
            <li className="project" key={project.id}>
              <div>
                <h3>{project.title}</h3>
                <p>{project.summary}</p>
              </div>
              <div className="project-side">
                {project.tags.length > 0 && (
                  <ul className="chips">
                    {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                )}
                <p className="project-links">
                  {project.repo_url && <a href={project.repo_url} rel="noopener noreferrer">Source code</a>}
                  {project.live_url && <a href={project.live_url} rel="noopener noreferrer">Live site</a>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
