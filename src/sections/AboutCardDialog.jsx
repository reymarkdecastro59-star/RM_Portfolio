import { useLayoutEffect, useRef } from 'react'
import './about-card-dialog.css'

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function paperPose(dialog, source) {
  const card = source.getBoundingClientRect()
  const x = card.left + card.width / 2 - dialog.offsetLeft - dialog.offsetWidth / 2
  const y = card.top + card.height / 2 - dialog.offsetTop - dialog.offsetHeight / 2
  const tilt = getComputedStyle(source).getPropertyValue('--piece-angle').trim() || '0deg'
  return `translate(${x}px, ${y}px) rotate(${tilt}) scale(${source.offsetWidth / dialog.offsetWidth}, ${source.offsetHeight / dialog.offsetHeight})`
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
    returnRef.current?.animation.cancel()
  }, [])

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    returnRef.current?.animation.cancel()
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
    ], { duration: 310, easing: 'cubic-bezier(0.22, 0.72, 0.26, 1)' })

    liftRef.current = animation
    const copy = [...paperRef.current.children].map(child => child.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 155, delay: 70, fill: 'backwards' },
    ))

    return () => {
      animation.cancel()
      copy.forEach(effect => effect.cancel())
    }
  }, [source, index, count])

  async function returnPaper(action) {
    const dialog = dialogRef.current
    const request = returnRef.current
    if (request?.target === 'close') return
    const target = action === 'close'
      ? 'close'
      : Math.min(count - 1, Math.max(0, (request?.target ?? index) + action))

    if (prefersReducedMotion()) {
      request?.animation.cancel()
      returnRef.current = null
      if (target === 'close') dialog.close()
      else if (target !== index) onNavigate(target - index)
      return
    }

    if (request) {
      request.target = target
      return
    }

    const from = getComputedStyle(dialog).transform
    const destination = paperPose(dialog, source)
    liftRef.current?.cancel()
    const returning = dialog.animate([
      { transform: from },
      { transform: destination },
    ], { duration: 165, easing: 'ease-in-out', fill: 'forwards' })

    const pending = { animation: returning, target }
    returnRef.current = pending
    const copy = [...paperRef.current.children].map(child => child.animate(
      [{ opacity: getComputedStyle(child).opacity }, { opacity: 0 }],
      { duration: 75, fill: 'forwards' },
    ))
    try {
      await returning.finished
    } catch {
      return
    } finally {
      copy.forEach(effect => effect.cancel())
    }
    if (!dialog.open || returnRef.current !== pending) return
    if (pending.target === 'close') {
      dialog.close()
    } else if (pending.target !== index) {
      onNavigate(pending.target - index)
    } else {
      returnRef.current = null
      returning.cancel()
      liftRef.current = dialog.animate(
        [{ transform: destination }, { transform: 'none' }],
        { duration: 235, easing: 'ease-out' },
      )
    }
  }

  return (
    <dialog
      className="about-card-dialog"
      data-tone={piece.tone}
      ref={dialogRef}
      aria-labelledby="about-card-title"
      onClose={onClose}
      onCancel={event => {
        event.preventDefault()
        returnPaper('close')
      }}
    >
      <div className="about-card-dialog__paper" ref={paperRef}>
        <button
          className="about-card-dialog__close"
          ref={closeRef}
          type="button"
          aria-label="Close About card"
          onClick={() => returnPaper('close')}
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
            <button ref={previousButtonRef} type="button" onClick={() => returnPaper(-1)}>
              <span aria-hidden="true">←</span> Previous
            </button>
          )}
          {index < count - 1 && (
            <button
              className="about-card-dialog__next"
              ref={nextButtonRef}
              type="button"
              onClick={() => returnPaper(1)}
            >
              Next <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
