import { useLayoutEffect, useRef } from 'react'
import './intro-opening.css'

export function IntroOpening({ onPrepare, onFinish }) {
  const openingRef = useRef(null)

  useLayoutEffect(() => {
    const opening = openingRef.current
    const intro = opening.parentElement
    const upper = opening.querySelector('.intro-opening__upper > span')
    const lower = opening.querySelector('.intro-opening__lower > span')
    const upperField = opening.querySelector('.intro-opening__field--upper')
    const lowerField = opening.querySelector('.intro-opening__field--lower')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')

    const animations = []
    let cancelled = false
    function animate(element, keyframes, duration, delay, easing) {
      const animation = element.animate(keyframes, { duration, delay, easing, fill: 'both' })
      animations.push(animation)
      return animation
    }

    async function play() {
      const join = [
        { transform: 'translate(var(--opening-word-x), var(--opening-word-y))' },
        { transform: 'translate(0, 0)' },
      ]
      const joinEase = 'cubic-bezier(0.16, 1, 0.3, 1)'
      const revealEase = 'cubic-bezier(0.65, 0, 0.35, 1)'

      try {
        animate(upper, join, 520, 0, joinEase)
        await animate(lower, join, 540, 90, joinEase).finished
        if (cancelled) return

        // Measure the scroll scene while the complete word is visible and the curtains are still.
        const revealAt = performance.now() + 160
        onPrepare()
        const hold = Math.max(0, revealAt - performance.now())
        for (const word of [upper, lower]) {
          animate(word, [{ opacity: 1 }, { opacity: 0 }], 170, hold + 10, 'ease-in')
        }
        animate(upperField, [{ transform: 'none' }, { transform: 'translateY(-50%)' }], 750, hold, revealEase)
        await animate(lowerField, [{ transform: 'none' }, { transform: 'translateY(78%)' }], 800, hold + 60, revealEase).finished
      } finally {
        if (!cancelled) onFinish()
      }
    }

    const frame = requestAnimationFrame(() => {
      play().catch(() => {
        // An interrupted native animation rejects its finished promise.
      })
    })

    function handleScroll() {
      if (window.scrollY !== 0) onFinish()
    }

    function handleClick(event) {
      if (event.target.closest('.intro__nav a, .intro__explore')) onFinish()
    }

    function handleKey(event) {
      if (event.key === 'Escape' || event.key === 'Tab') onFinish()
    }

    function handlePageShow(event) {
      if (event.persisted) onFinish()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('keydown', handleKey)
    window.addEventListener('pageshow', handlePageShow)
    preference.addEventListener('change', onFinish)
    // Preparing the pin moves the stage, so wait for the click to finish pairing pointer events.
    intro.addEventListener('click', handleClick, true)

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('pageshow', handlePageShow)
      preference.removeEventListener('change', onFinish)
      intro.removeEventListener('click', handleClick, true)
      animations.forEach(animation => animation.cancel())
    }
  }, [onPrepare, onFinish])

  return (
    <div className="intro-opening" ref={openingRef} aria-hidden="true">
      <div className="intro-opening__field intro-opening__field--upper">
        <div className="intro-opening__word intro-opening__upper"><span>PORTFOLIO</span></div>
      </div>
      <div className="intro-opening__lower-window">
        <div className="intro-opening__field intro-opening__field--lower">
          <div className="intro-opening__word intro-opening__lower"><span>PORTFOLIO</span></div>
        </div>
      </div>
    </div>
  )
}
