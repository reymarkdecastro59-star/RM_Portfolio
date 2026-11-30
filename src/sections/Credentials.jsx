import { useLayoutEffect, useRef, useState } from 'react'
import { credentialCategories, credentials } from '../data/credentials.js'

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

function CredentialDate({ date }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

function CredentialPreview({ credential, onClose }) {
  const dialog = useRef(null)

  useLayoutEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog className="credential-preview" ref={dialog} onClose={onClose} aria-labelledby="credential-preview-title">
      <form method="dialog">
        <button className="credential-preview__close" aria-label="Close certificate preview">×</button>
      </form>
      <p className="achievement__eyebrow">Certificate overview</p>
      <div className="credential-preview__paper">
        <p>{credential.issuer}</p>
        <h2 id="credential-preview-title">{credential.title}</h2>
        <p>Completed <CredentialDate date={credential.completed} /></p>
      </div>
      <a className="credential-preview__course" href={credential.courseHref}>
        View course <span aria-hidden="true">↗</span>
      </a>
    </dialog>
  )
}

export function Credentials() {
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const opener = useRef(null)
  const visible = category === 'All' ? credentials : credentials.filter(credential => credential.category === category)

  function closePreview() {
    setSelected(null)
    opener.current?.focus({ preventScroll: true })
  }

  return (
    <section className="credential-gallery achievement__rail" aria-label="Certificates and courses">
      <div className="credential-gallery__toolbar">
        <div className="credential-gallery__filters" role="group" aria-label="Filter courses by category">
          {credentialCategories.map(option => (
            <button key={option} type="button" aria-pressed={option === category} onClick={() => setCategory(option)}>
              {option}
            </button>
          ))}
        </div>
        <p className="credential-gallery__count" role="status">
          {visible.length} {visible.length === 1 ? 'course' : 'courses'}
        </p>
      </div>
      {visible.length ? (
        <ul className="credential-gallery__grid">
          {visible.map(credential => (
            <li key={credential.courseHref}>
              <button
                type="button"
                className="credential-card"
                onClick={event => {
                  opener.current = event.currentTarget
                  setSelected(credential)
                }}
              >
                <span className="credential-card__image" aria-hidden="true">
                  <span>{credential.issuer}</span>
                  <span className="credential-card__open">↗</span>
                </span>
                <strong>{credential.title}</strong>
                <span>{credential.issuer}</span>
                <CredentialDate date={credential.completed} />
              </button>
            </li>
          ))}
        </ul>
      ) : <p>No courses in this category.</p>}
      {selected && <CredentialPreview credential={selected} onClose={closePreview} />}
    </section>
  )
}
