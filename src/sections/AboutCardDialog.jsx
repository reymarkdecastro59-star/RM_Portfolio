import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { animatePaperLift, animatePaperReturn, paperPose, prefersReducedMotion } from './paperDialogMotion.js'
import './about-card-dialog.css'

export function AboutCardDialog({ piece, index, count, source, onClose, onNavigate }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const paperRef = useRef(null)
  const previousButtonRef = useRef(null)
  const nextButtonRef = useRef(null)
  const liftRef = useRef(null)
  const returnRef = useRef(/** @type {{animation: Animation, target: number | 'close'} | null} */ (null))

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

    const animation = animatePaperLift(dialog, source)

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

  /** @param {number | 'close'} action */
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
      // Coalesce rapid presses into one destination while the paper is already returning.
      request.target = target
      return
    }

    const destination = paperPose(dialog, source)
    const returning = animatePaperReturn(dialog, destination, liftRef.current)

    /** @type {{animation: Animation, target: number | 'close'}} */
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

  // The scroll pin reparents the About scene when motion preferences change.
  return createPortal(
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
    </dialog>,
    document.body,
  )
}
