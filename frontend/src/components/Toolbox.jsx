import { useEffect, useRef, useState } from 'react'
import useRevealOnScroll from '../hooks/useRevealOnScroll'

export default function Toolbox({ profile }) {
  const { about, stats, skills } = profile
  const [skillsOpen, setSkillsOpen] = useState(false)
  const skillsDialog = useRef(null)
  const [revealRef, revealed] = useRevealOnScroll()

  useEffect(() => {
    const dialog = skillsDialog.current
    if (skillsOpen && dialog && !dialog.open) dialog.showModal()
  }, [skillsOpen])

  return (
    <section className="section wrap section-alt" id="toolbox">
      <h2>Toolbox</h2>
      <div className={`bento${revealed ? ' is-revealed' : ''}`} ref={revealRef}>
        <div className="tile tile-about">
          <h3>How I work</h3>
          <p>{about}</p>
        </div>

        <dl className="tile tile-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.value}</dt>
              <dd>{stat.label}</dd>
            </div>
          ))}
        </dl>

        <div className="tile tile-skills">
          <div>
            <h3>Skills</h3>
            <p>{skills.length} skill groups across backend, frontend, cloud and data.</p>
          </div>
          <button className="btn" type="button" onClick={() => setSkillsOpen(true)}>
            Explore skills
          </button>
        </div>

      </div>

      <dialog
        className="skills-dialog"
        ref={skillsDialog}
        aria-labelledby="skills-dialog-title"
        onClose={() => setSkillsOpen(false)}
      >
        <div className="skills-dialog-header">
          <h2 id="skills-dialog-title">Skills</h2>
          <button className="dialog-close" type="button" onClick={() => skillsDialog.current?.close()}>
            Close
          </button>
        </div>
        <div className="skills-dialog-content">
          {skills.map((group) => (
            <section className="skills-group" key={group.group}>
              <h3>{group.group}</h3>
              <ul className="chips">
                {group.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      </dialog>
    </section>
  )
}
