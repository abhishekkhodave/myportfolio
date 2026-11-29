import { useState } from 'react'

export default function Hero({ profile }) {
  const [photoOk, setPhotoOk] = useState(profile.has_photo)
  const initials = profile.name.split(' ').map((part) => part[0]).join('')

  return (
    <section className="hero wrap" id="top">
      <div className="hero-text">
        <h1>{profile.name}</h1>
        <p className="hero-title">{profile.title}</p>
        <p className="hero-summary">{profile.summary}</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="/api/resume">Download resume</a>
          <a className="btn" href="#contact">Send a message</a>
        </div>
        <a className="hero-scroll" href="#journey"><span>Scroll to explore</span><span aria-hidden="true">↓</span></a>
      </div>
      <figure className="hero-photo">
        {photoOk ? (
          <img
            src="/api/profile/photo"
            alt={`Portrait of ${profile.name}`}
            onError={() => setPhotoOk(false)}
          />
        ) : (
          <div className="photo-fallback" aria-hidden="true">{initials}</div>
        )}
      </figure>
    </section>
  )
}
