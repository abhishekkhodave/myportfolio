import { useState } from 'react'
import { apiUrl } from '../api'
import NetworkGraphic from './NetworkGraphic'
import { SOCIAL_ICONS, SOCIAL_LABELS } from './SocialIcons'

/** Intro page — ported from the template's network-graphic hero. Keeps
 *  the real profile content (name/title/summary) rather than the
 *  template's own copy, per product decision. */
export default function Hero({ profile }) {
  const socialLinks = (profile.links || []).filter((link) => SOCIAL_LABELS.includes(link.label) && link.url)
  const [photoOk, setPhotoOk] = useState(profile.has_hero_photo)
  const initials = profile.name.split(' ').map((part) => part[0]).join('')

  return (
    <section className="intro" id="top">
      <NetworkGraphic />
      <div className="intro-content wrap">
        <div className="intro-grid">
          <div className="intro-text">
            <p className="intro-eyebrow">{profile.location}</p>
            <h1 className="intro-headline">
              Hi, I am <span className="intro-name">{profile.name}</span> <span aria-hidden="true">👋</span>
            </h1>
            <p className="intro-title">{profile.title}</p>
            <p className="intro-summary">{profile.summary}</p>
            <div className="intro-actions">
              <a className="btn btn-primary" href={apiUrl('/resume')}>Download resume</a>
              <a className="btn btn-ghost" href="#contact">Send a message</a>
            </div>
            {socialLinks.length > 0 && (
              <nav className="intro-socials" aria-label="Contact and social profiles">
                {socialLinks.map((link) => (
                  <a
                    className={`intro-social-link social-${link.label.toLowerCase()}`}
                    href={link.url}
                    key={link.label}
                    aria-label={link.label}
                    title={link.label}
                    target={link.url.startsWith('http') ? '_blank' : undefined}
                    rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  >
                    {SOCIAL_ICONS[link.label]}
                  </a>
                ))}
              </nav>
            )}
          </div>

          <figure className="intro-photo">
            {photoOk ? (
              <img
                src={apiUrl('/profile/photo/hero')}
                alt={`Portrait of ${profile.name}`}
                onError={() => setPhotoOk(false)}
              />
            ) : (
              <div className="photo-fallback" aria-hidden="true">{initials}</div>
            )}
          </figure>
        </div>
      </div>
    </section>
  )
}
