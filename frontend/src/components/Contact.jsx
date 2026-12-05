import { useState } from 'react'
import { sendContact } from '../api'
import useRevealOnScroll from '../hooks/useRevealOnScroll'

const EMPTY = { name: '', email: '', message: '', website: '' }

function errorText(error) {
  if (error.status === 429) return 'You have sent several messages recently. Try again in an hour, or email me directly.'
  if (error.status === 422) return 'Check that your email address is valid and your message has at least 10 characters.'
  return 'The message could not be sent. Try again, or email me directly.'
}

export default function Contact({ email }) {
  const [form, setForm] = useState(EMPTY)
  const [state, setState] = useState({ status: 'idle', error: '' })
  const [revealRef, revealed] = useRevealOnScroll()

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))

  async function submit(event) {
    event.preventDefault()
    setState({ status: 'sending', error: '' })
    try {
      await sendContact(form)
      setForm(EMPTY)
      setState({ status: 'sent', error: '' })
    } catch (error) {
      setState({ status: 'error', error: errorText(error) })
    }
  }

  return (
    <section className="section wrap contact" id="contact">
      <div>
        <h2>Contact</h2>
        <p className="section-note">
          Have a role, a project or a question? Send a message and I will reply by email.
          You can also write to <a href={`mailto:${email}`}>{email}</a>.
        </p>
      </div>

      <div className={`contact-content${revealed ? ' is-revealed' : ''}`} ref={revealRef}>
        <form onSubmit={submit} noValidate={false}>
          <label>
            Your name
            <input value={form.name} onChange={update('name')} required minLength={2} maxLength={80} autoComplete="name" />
          </label>
          <label>
            Your email
            <input type="email" value={form.email} onChange={update('email')} required autoComplete="email" />
          </label>
          <label>
            Message
            <textarea value={form.message} onChange={update('message')} required minLength={10} maxLength={2000} rows={6} />
          </label>

          {/* Honeypot field: hidden from people, filled in by bots. */}
          <label className="hp" aria-hidden="true">
            Website
            <input value={form.website} onChange={update('website')} tabIndex={-1} autoComplete="off" />
          </label>

          <button className="btn btn-primary" disabled={state.status === 'sending'}>
            {state.status === 'sending' ? 'Sending…' : 'Send message'}
          </button>

          <p className={`form-status ${state.status}`} role="status">
            {state.status === 'sent' && 'Message sent. I will get back to you soon.'}
            {state.status === 'error' && state.error}
          </p>
        </form>
      </div>
    </section>
  )
}
