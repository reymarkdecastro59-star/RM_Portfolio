import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import './intro-opening.css'

export function IntroOpening({ onFinish }) {
  const openingRef = useRef(null)

  useLayoutEffect(() => {
    const opening = openingRef.current
    const intro = opening.parentElement
    const upper = opening.querySelector('.intro-opening__upper > span')
    const lower = opening.querySelector('.intro-opening__lower > span')
    const upperField = opening.querySelector('.intro-opening__field--upper')
    const lowerField = opening.querySelector('.intro-opening__field--lower')
    const preference = matchMedia('(prefers-reduced-motion: reduce)')

    let animation
    function start() {
      animation = gsap.context(() => {
        // Keep the split word and the curved reveal on separate transform layers.
        gsap.timeline({ onComplete: onFinish })
          .fromTo(upper, { x: 0, y: 0, xPercent: -7, yPercent: 51 }, {
            xPercent: 0, yPercent: 0, duration: 0.52, ease: 'power3.out',
          }, 0)
          .fromTo(lower, { x: 0, y: 0, xPercent: 7, yPercent: -51 }, {
            xPercent: 0, yPercent: 0, duration: 0.54, ease: 'power3.out',
          }, 0.09)
          .to([upper, lower], { opacity: 0, duration: 0.17, ease: 'power1.in' }, 0.8)
          .to(upperField, { yPercent: -50, duration: 0.75, ease: 'power2.inOut' }, 0.79)
          .to(lowerField, { yPercent: 78, duration: 0.8, ease: 'power2.inOut' }, 0.85)
      }, opening)
    }
    // Give the starting pose a paint after the pinned layout has been measured.
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(start) })

    function handleScroll() {
      if (window.scrollY !== 0) onFinish()
    }

    function handlePointer(event) {
      if (event.target.closest('.intro__nav a, .intro__explore')) onFinish()
    }

    function handleKey(event) {
      if (event.key === 'Escape') onFinish()
    }

    function handlePageShow(event) {
      if (event.persisted) onFinish()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('keydown', handleKey)
    window.addEventListener('pageshow', handlePageShow)
    preference.addEventListener('change', onFinish)
    intro.addEventListener('focusin', onFinish)
    intro.addEventListener('pointerdown', handlePointer)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('pageshow', handlePageShow)
      preference.removeEventListener('change', onFinish)
      intro.removeEventListener('focusin', onFinish)
      intro.removeEventListener('pointerdown', handlePointer)
      animation?.revert()
    }
  }, [onFinish])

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
