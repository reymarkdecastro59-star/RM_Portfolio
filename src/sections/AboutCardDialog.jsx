import { useLayoutEffect, useRef } from 'react'
import './about-card-dialog.css'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function paperPose(dialog, source) {
  const card = source.getBoundingClientRect()
  const panel = dialog.getBoundingClientRect()
  const x = card.left + card.width / 2 - panel.left - panel.width / 2
  const y = card.top + card.height / 2 - panel.top - panel.height / 2
  const tilt = getComputedStyle(source).getPropertyValue('--piece-angle').trim() || '0deg'
  return `translate(${x}px, ${y}px) rotate(${tilt}) scale(${source.offsetWidth / panel.width}, ${source.offsetHeight / panel.height})`
}

export function AboutCardDialog({ piece, index, count, source, onClose, onNavigate }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const paperRef = useRef(null)
  const previousButtonRef = useRef(null)
  const nextButtonRef = useRef(null)
  const liftRef = useRef(null)
  const returnRef = useRef(null)

  useLayoutEffect(() => () => {
    returnRef.current?.cancel()
  }, [])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    returnRef.current?.cancel()
    returnRef.current = null

    if (!dialog.open) {
      dialog.showModal()
      closeRef.current.focus({ preventScroll: true })
    } else {
      if (index === 0) nextButtonRef.current.focus({ preventScroll: true })
      if (index === count - 1) previousButtonRef.current.focus({ preventScroll: true })
    }

    if (prefersReducedMotion()) return

    const animation = dialog.animate([
      { transform: paperPose(dialog, source) },
      { transform: 'none' },
    ], { duration: 460, easing: 'cubic-bezier(0.22, 0.72, 0.26, 1)' })

    liftRef.current = animation
    const copy = [...paperRef.current.children].map(child => child.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 220, delay: 140, fill: 'backwards' },
    ))

    return () => {
      animation.cancel()
      copy.forEach(effect => effect.cancel())
    }
  }, [source, index, count])

  async function exchangePaper(step) {
    if (returnRef.current) return
    if (prefersReducedMotion()) {
      onNavigate(step)
      return
    }

    const dialog = dialogRef.current
    liftRef.current?.cancel()
    const returning = dialog.animate([
      { transform: 'none' },
      { transform: paperPose(dialog, source) },
    ], { duration: 280, easing: 'ease-in-out', fill: 'forwards' })

    returnRef.current = returning
    const copy = [...paperRef.current.children].map(child => child.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 100, fill: 'forwards' },
    ))
    await returning.finished.catch(() => {})
    copy.forEach(effect => effect.cancel())
    if (dialog.open && returnRef.current === returning) onNavigate(step)
  }

  return (
    <dialog
      className="about-card-dialog"
      data-tone={piece.tone}
      ref={dialogRef}
      aria-labelledby="about-card-title"
      onClose={onClose}
    >
      <div className="about-card-dialog__paper" ref={paperRef}>
        <button
          className="about-card-dialog__close"
          ref={closeRef}
          type="button"
          aria-label="Close About card"
          onClick={() => dialogRef.current.close()}
        >
          ×
        </button>
        <div aria-live="polite">
          <p className="about-card-dialog__label">0{index + 1} — About Me</p>
          <h3 id="about-card-title">{piece.label}.</h3>
          <p className="about-card-dialog__text">{piece.text}</p>
        </div>
        <div className="about-card-dialog__navigation">
          {index > 0 && (
            <button ref={previousButtonRef} type="button" onClick={() => exchangePaper(-1)}>
              <span aria-hidden="true">←</span> Previous
            </button>
          )}
          {index < count - 1 && (
            <button
              className="about-card-dialog__next"
              ref={nextButtonRef}
              type="button"
              onClick={() => exchangePaper(1)}
            >
              Next <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
