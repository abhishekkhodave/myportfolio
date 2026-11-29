export default function Toolbox({ profile }) {
  const { about, stats, skills, links } = profile
  const visibleLinks = (links || []).filter((link) => link.url)

  return (
    <section className="section wrap" id="toolbox">
      <h2>Toolbox</h2>
      <div className="bento">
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

        {skills.map((group, index) => (
          <div className={`tile tile-skill${index < 2 ? ' wide' : ''}`} key={group.group}>
            <h3>{group.group}</h3>
            <ul className="chips">
              {group.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}

        {visibleLinks.length > 0 && (
          <div className="tile tile-links">
            <h3>Elsewhere</h3>
            <ul>
              {visibleLinks.map((link) => (
                <li key={link.label}><a href={link.url}>{link.label}</a></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
