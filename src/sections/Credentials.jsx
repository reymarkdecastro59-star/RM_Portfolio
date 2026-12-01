import { useLayoutEffect, useRef, useState } from 'react'
import { credentialCategories, credentials } from '../data/credentials.js'

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

function CredentialDate({ date }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

function CredentialPreview({ credential, onClose }) {
  const dialog = useRef(null)
  const [enlarged, setEnlarged] = useState(false)

  useLayoutEffect(() => {
    if (!dialog.current.open) dialog.current.showModal()
  }, [])

  return (
    <dialog className="credential-preview" ref={dialog} onClose={onClose} aria-labelledby="credential-preview-title">
      <form method="dialog">
        <button className="credential-preview__close" aria-label="Close certificate preview">×</button>
      </form>
      <header className="credential-preview__heading">
        <p>{credential.issuer}</p>
        <h2 id="credential-preview-title">{credential.title}</h2>
        <p>Completed <CredentialDate date={credential.completed} /></p>
      </header>
      <div
        className="credential-preview__document"
        id="credential-preview-document"
        data-enlarged={enlarged}
        tabIndex={enlarged ? 0 : undefined}
        role={enlarged ? 'region' : undefined}
        aria-label={enlarged ? 'Enlarged certificate, scroll to inspect' : undefined}
      >
        <img className="credential-preview__image" src={credential.image} alt={`${credential.title} certificate`} />
      </div>
      <div className="credential-preview__actions">
        <button className="credential-preview__action" type="button" aria-controls="credential-preview-document" onClick={() => setEnlarged(value => !value)}>
          {enlarged ? 'Fit to window' : 'Enlarge certificate'}
        </button>
        {credential.courseHref && (
          <a className="credential-preview__action credential-preview__action--secondary" href={credential.courseHref}>
            View course <span aria-hidden="true">↗</span>
          </a>
        )}
      </div>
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
    <section className="credential-gallery achievement__rail" aria-label="Course and track completions">
      <div className="credential-gallery__toolbar">
        <div className="credential-gallery__filters" role="group" aria-label="Filter completions by category">
          {credentialCategories.map(option => (
            <button key={option} type="button" aria-pressed={option === category} onClick={() => setCategory(option)}>
              {option}
            </button>
          ))}
        </div>
        <p className="credential-gallery__count" role="status">
          {visible.length} {visible.length === 1 ? 'completion' : 'completions'}
        </p>
      </div>
      {visible.length ? (
        <ul className="credential-gallery__grid">
          {visible.map(credential => (
            <li key={credential.id}>
              <button
                type="button"
                className="credential-card"
                aria-haspopup="dialog"
                onClick={event => {
                  opener.current = event.currentTarget
                  setSelected(credential)
                }}
              >
                <span className="credential-card__image" aria-hidden="true">
                  <img src={credential.thumbnail} alt="" loading="lazy" decoding="async" />
                  <span className="credential-card__open">↗</span>
                </span>
                <strong>{credential.title}</strong>
                <span>{credential.issuer}</span>
                <CredentialDate date={credential.completed} />
              </button>
            </li>
          ))}
        </ul>
      ) : <p>No completions in this category.</p>}
      {selected && <CredentialPreview credential={selected} onClose={closePreview} />}
    </section>
  )
}
