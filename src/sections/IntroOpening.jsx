import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { readOpeningTrail } from './openingTrail.js'
import './intro-opening.css'

const letterMotion = [
  ['P', 0.025, -7],
  ['O', 0.086, -5],
  ['R', 0.049, -7],
  ['T', 0.109, 8],
  ['F', 0.039, -2],
  ['O', 0.125, 4],
  ['L', 0.09, -7],
  ['I', 0.15, 3],
  ['O', 0.105, 8],
]

export function IntroOpening({ onFinish }) {
  const openingRef = useRef(null)

  useLayoutEffect(() => {
    const opening = openingRef.current
    const intro = opening.parentElement
    const curtain = opening.querySelector('.intro-opening__curtain')
    const letters = [...opening.querySelectorAll('.intro-opening__letter')]
    const roller = opening.querySelector('.intro-opening__roller')
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
    const seconds = fraction => fraction * 2.6
    const roll = { progress: 0 }
    const moveX = gsap.quickSetter(roller, 'x', 'px')
    const moveY = gsap.quickSetter(roller, 'y', 'px')
    const rotate = gsap.quickSetter(roller, 'rotation', 'deg')
    let width, size, trail

    function updateRoll() {
      const center = (width + size * 1.1) * roll.progress - size * 0.55
      const edge = Math.max(0, Math.min(center, width))
      moveX(center - size / 2)
      moveY(trail(edge) - size * 0.86)
      rotate(10 + (center + size * 0.55) / (size * 0.36) * 180 / Math.PI)
      curtain.style.setProperty('--opening-edge', `${edge / width * 100}%`)
    }

    function measureRoll() {
      width = intro.clientWidth
      size = roller.offsetWidth
      trail = readOpeningTrail(intro)
      updateRoll()
    }

    const animation = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: onFinish })
      letters.forEach((letter, index) => {
        const [, start, tilt] = letterMotion[index]
        timeline.fromTo(letter, {
          y: () => -intro.clientHeight - letter.offsetHeight,
          rotation: tilt * 1.35,
        }, {
          y: 0, rotation: tilt, duration: seconds(0.174), ease: 'power1.in', immediateRender: true,
        }, seconds(start))
      })

      timeline
        .to(letters.at(-1), {
          x: () => intro.clientWidth * 0.18 + roller.offsetWidth / 2,
          rotation: '+=155', duration: seconds(0.115), ease: 'power1.in',
        }, seconds(0.4))
        .to(letters.slice(0, -1), { opacity: 0, duration: seconds(0.038) }, seconds(0.482))
        .set(roller, { opacity: 1 }, seconds(0.518))
        .to(roll, {
          progress: 1,
          duration: seconds(0.408),
          ease: 'none',
          onStart: measureRoll,
          onUpdate: updateRoll,
        }, seconds(0.518))
        .to(intro, {
          '--opening-reveal': 1, duration: seconds(0.162), ease: 'sine.inOut',
        }, seconds(0.838))
    }, opening)

    const resize = new ResizeObserver(() => {
      if (trail) measureRoll()
    })
    resize.observe(intro)

    function handleScroll() {
      if (window.scrollY !== 0) onFinish()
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
    motionPreference.addEventListener('change', onFinish)
    intro.addEventListener('focusin', onFinish)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('pageshow', handlePageShow)
      motionPreference.removeEventListener('change', onFinish)
      intro.removeEventListener('focusin', onFinish)
      resize.disconnect()
      animation.revert()
    }
  }, [onFinish])

  return (
    <div className="intro-opening" ref={openingRef} aria-hidden="true">
      <div className="intro-opening__curtain" />
      <div className="intro-opening__word">
        {letterMotion.map(([letter], index) => (
          <span className="intro-opening__letter" key={`${letter}-${index}`}>{letter}</span>
        ))}
      </div>
      <span className="intro-opening__roller">O</span>
    </div>
  )
}
