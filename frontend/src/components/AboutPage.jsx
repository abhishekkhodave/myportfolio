import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../api'
import NetworkGraphic from './NetworkGraphic'
import PillNav from './PillNav'

/** About page — ported from the template's photo + bio two-column
 *  layout. Deliberately the only place `profile.bio_long` is shown: the
 *  stats and one-line summary already live on Intro and Toolbox (see
 *  Hero.jsx/Toolbox.jsx), so repeating those here was a second rendering
 *  of the same content rather than new information. Skills ARE kept here
 *  though — this is the one page actually about the person, so the
 *  skill set belongs with the narrative that explains it, even though
 *  Toolbox's own skills dialog also lists them. */
export default function AboutPage({ profile }) {
  const [photoOk, setPhotoOk] = useState(profile.has_about_photo)
  const initials = profile.name.split(' ').map((part) => part[0]).join('')

  return (
    <div className="about-page">
      <NetworkGraphic className="network-graphic-about" />
      <PillNav />
      <section className="about wrap">
        <Link className="about-back" to="/">
          <span aria-hidden="true">←</span> Back to intro
        </Link>
        <h1 className="about-headline">About me</h1>

        <div className="about-grid">
          <figure className="about-photo">
            {photoOk ? (
              <img
                src={apiUrl('/profile/photo/about')}
                alt={`Portrait of ${profile.name}`}
                onError={() => setPhotoOk(false)}
              />
            ) : (
              <div className="photo-fallback" aria-hidden="true">{initials}</div>
            )}
          </figure>

          <div className="about-copy">
            {profile.bio_long.map((paragraph, index) => (
              <p className={index === 0 ? 'about-lede' : undefined} key={paragraph.slice(0, 40)}>
                {paragraph}
              </p>
            ))}

            <div className="about-skills">
              {profile.skills.map((group) => (
                <div className="about-skill-group" key={group.group}>
                  <h3>{group.group}</h3>
                  <ul className="chips">
                    {group.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            <div className="about-actions">
              <a className="btn btn-primary" href={apiUrl('/resume')}>Download resume</a>
              <a className="btn btn-ghost" href="/#contact">Send a message</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
