import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { About } from './About.jsx'
import { Intro } from './Intro.jsx'
import './intro-about-transition.css'

gsap.registerPlugin(ScrollTrigger)

const ABOUT_REVEAL = 0.25
const INTRO_FADE_LEAD_IN = 0.1
// Match the frame where the About label is in view and its heading is entering.
const INTRO_FADE_END = 0.215
const TEAL_AT_LEAD_IN_END = 39
const SCENE_DURATION = 1

function scrollToAboutFrame(trigger) {
  // Round up so pixel-based scrolling reaches the reveal keyframe.
  const progress = trigger.animation.labels['horizontal-about'] / trigger.animation.duration()
  trigger.scroll(Math.ceil(trigger.start + (trigger.end - trigger.start) * progress))
  ScrollTrigger.update()
}

export function IntroAboutTransition() {
  const stageRef = useRef(null)
  const triggerRef = useRef(null)

  function handleExplore(event) {
    const trigger = triggerRef.current
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    if (window.location.hash !== '#about') window.history.pushState(null, '', '#about')
    scrollToAboutFrame(trigger)
    stageRef.current.querySelector('#about-title').focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    const stage = stageRef.current
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = stage.querySelector('.intro')
      const foreground = stage.querySelector('.intro__foreground')
      const incoming = stage.querySelector('.intro-about__incoming')
      const about = stage.querySelector('.about')
      const label = stage.querySelector('.about__label')
      const heading = stage.querySelector('.about__title')
      const inside = stage.querySelector('.about__inside')
      const myHead = stage.querySelector('.about__my-head')
      const tagline = stage.querySelector('.about__tagline')
      const pieces = stage.querySelector('.about__pieces')
      const cards = pieces.querySelectorAll('.about__piece')
      const feedback = pieces.querySelector('.about__feedback')

      stage.classList.add('intro-about--active')
      foreground.inert = false
      about.inert = true
      pieces.inert = true

      // Layout offsets stay untransformed when ScrollTrigger refreshes.
      const headingCenter = (word, axis) => axis === 'x'
        ? heading.offsetLeft + word.offsetLeft + word.offsetWidth / 2
        : heading.offsetTop + word.offsetTop + word.offsetHeight / 2

      const turnWord = (word, side, rotation) => ({
        x: () => stage.clientWidth * side - headingCenter(word, 'x'),
        y: () => stage.clientHeight * 0.51 - headingCenter(word, 'y'),
        scale: () => Math.min(
          stage.clientWidth * 0.085 / word.offsetHeight,
          stage.clientHeight * 0.56 / word.offsetWidth,
        ),
        rotation,
        duration: 0.68,
        ease: 'power2.inOut',
      })

      function syncInteractivity(progress) {
        const sceneTime = progress * (SCENE_DURATION + INTRO_FADE_LEAD_IN) - INTRO_FADE_LEAD_IN
        foreground.inert = sceneTime >= 0
        about.inert = sceneTime < 0.12
        pieces.inert = sceneTime < 0.88
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => '+=' + Math.round(stage.clientHeight * 1.65 * (SCENE_DURATION + INTRO_FADE_LEAD_IN)),
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => syncInteractivity(progress),
          onRefresh: ({ progress }) => syncInteractivity(progress),
        },
      })

      timeline
        .addLabel('intro', 0)
        .addLabel('horizontal-about', ABOUT_REVEAL)
        .addLabel('interactive-about', SCENE_DURATION)
        .fromTo(incoming, { yPercent: TEAL_AT_LEAD_IN_END }, {
          yPercent: 0, duration: ABOUT_REVEAL, ease: 'power1.out', immediateRender: false,
        }, 'intro')
        .to(intro, { '--cream-progress': 1, duration: ABOUT_REVEAL }, 'intro')
        .to(incoming, { yPercent: -32, duration: 0.75 }, 'horizontal-about')
        // Phase 2 keeps the approved typography coordinates as the mask rises.
        .to(about, { yPercent: 64, duration: 0.75 }, 'horizontal-about')
        .to(label, { autoAlpha: 0, duration: 0.21 }, 0.29)
        .to(inside, turnWord(inside, 0.12, -90), 0.29)
        .to(myHead, turnWord(myHead, 0.88, 90), 0.29)
        .to(tagline, {
          x: () => stage.clientWidth / 2 - tagline.offsetLeft - tagline.offsetWidth / 2,
          y: () => stage.clientHeight * 0.085 - tagline.offsetTop,
          duration: 0.68,
          ease: 'power2.inOut',
        }, 0.29)
        .set(pieces, { visibility: 'visible' }, 0.43)
        .fromTo(cards, { autoAlpha: 0, y: 54 }, {
          autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.26, ease: 'power2.out',
        }, 0.48)
        .fromTo(feedback, { autoAlpha: 0, y: 20 }, {
          autoAlpha: 1, y: 0, duration: 0.19, ease: 'power2.out',
        }, 0.81)
        // Bring in the teal crest during the fade, then continue to the About frame.
        .shiftChildren(INTRO_FADE_LEAD_IN, true)
        .to(foreground, { autoAlpha: 0, duration: INTRO_FADE_END, ease: 'sine.inOut' }, 0)
        .fromTo(incoming, { yPercent: 51 }, {
          yPercent: TEAL_AT_LEAD_IN_END, duration: INTRO_FADE_LEAD_IN, ease: 'power1.in',
        }, 0)

      const trigger = timeline.scrollTrigger
      triggerRef.current = trigger
      ScrollTrigger.refresh()

      function restoreAboutHash() {
        if (window.location.hash === '#about') {
          scrollToAboutFrame(trigger)
        }
      }

      restoreAboutHash()
      window.addEventListener('hashchange', restoreAboutHash)

      return () => {
        window.removeEventListener('hashchange', restoreAboutHash)
        triggerRef.current = null
        stage.classList.remove('intro-about--active')
        foreground.inert = false
        about.inert = false
        pieces.inert = false
      }
    })

    return () => media.revert()
  }, [])

  return (
    <div className="intro-about" ref={stageRef}>
      <Intro onExplore={handleExplore} />
      <div className="intro-about__incoming">
        <About />
      </div>
    </div>
  )
}
