import { useLayoutEffect, useRef, useState } from 'react'
import { credentialCategories, credentials } from '../data/credentials.js'
import { animatePaperLift, animatePaperReturn, paperPose, prefersReducedMotion } from './paperDialogMotion.js'

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

function CredentialDate({ date }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

function CredentialPreview({ credential, source, tone, onClose }) {
  const dialog = useRef(null)
  const lift = useRef(null)
  const returning = useRef(null)

  useLayoutEffect(() => {
    const preview = dialog.current
    if (!preview.open) preview.showModal()
    if (prefersReducedMotion()) return

    const animation = animatePaperLift(preview, source)
    lift.current = animation
    return () => {
      animation.cancel()
      returning.current?.cancel()
    }
  }, [source])

  async function dismissPreview() {
    const preview = dialog.current
    if (!preview.open || returning.current) return
    if (prefersReducedMotion()) {
      preview.close()
      return
    }

    preview.dataset.returning = ''
    const animation = animatePaperReturn(preview, paperPose(preview, source), lift.current)
    returning.current = animation
    try {
      await animation.finished
    } catch {
      return
    }
    preview.close()
  }

  return (
    <dialog
      className="credential-preview"
      data-tone={tone}
      ref={dialog}
      onClose={onClose}
      onCancel={event => {
        event.preventDefault()
        dismissPreview()
      }}
      aria-labelledby="credential-preview-title"
    >
      <button className="credential-preview__close" type="button" aria-label="Close certificate preview" onClick={dismissPreview}>×</button>
      <header className="credential-preview__heading">
        <p>{credential.issuer}</p>
        <h2 id="credential-preview-title">{credential.title}</h2>
        <p>Completed <CredentialDate date={credential.completed} /></p>
      </header>
      <div className="credential-preview__document">
        <img className="credential-preview__image" src={credential.image} alt={`${credential.title} certificate`} decoding="async" />
      </div>
      {credential.courseHref && (
        <a className="credential-preview__action" href={credential.courseHref}>
          View course <span aria-hidden="true">↗</span>
        </a>
      )}
    </dialog>
  )
}

export function Credentials() {
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState(null)
  const visible = category === 'All' ? credentials : credentials.filter(credential => credential.category === category)

  function closePreview() {
    setSelected(null)
    selected?.trigger.focus({ preventScroll: true })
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
          {visible.map((credential, index) => (
            <li key={credential.id}>
              <button
                type="button"
                className="credential-card"
                data-tone={index % 2 === 0 ? 'teal' : 'burgundy'}
                aria-haspopup="dialog"
                onClick={event => {
                  const trigger = event.currentTarget
                  const source = trigger.querySelector('.credential-card__image')
                  setSelected({ credential, trigger, source, tone: trigger.dataset.tone })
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
      {selected && <CredentialPreview credential={selected.credential} source={selected.source} tone={selected.tone} onClose={closePreview} />}
    </section>
  )
}
