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
const ABOUT_HOLD = 0.32
const STAGE_DURATION = INTRO_FADE_LEAD_IN + SCENE_DURATION + ABOUT_HOLD

function scrollToFrame(trigger, label) {
  // Round up so pixel-based scrolling reaches the reveal keyframe.
  const progress = trigger.animation.labels[label] / trigger.animation.duration()
  trigger.scroll(Math.ceil(trigger.start + (trigger.end - trigger.start) * progress))
  ScrollTrigger.update()
}

export function IntroAboutTransition({ playOpening }) {
  const stageRef = useRef(null)
  const triggerRef = useRef(null)

  function followSceneLink(event, frame, heading) {
    const trigger = triggerRef.current
    if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    const hash = event.currentTarget.hash
    if (window.location.hash !== hash) window.history.pushState(null, '', hash)
    scrollToFrame(trigger, frame)
    stageRef.current.querySelector(heading).focus({ preventScroll: true })
  }

  function handleExplore(event) {
    const frame = event.detail === 0 ? 'interactive-about' : 'horizontal-about'
    followSceneLink(event, frame, '#about-title')
  }

  useLayoutEffect(() => {
    const stage = stageRef.current
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: reduce)', () => {
      function restoreSectionHash() {
        const section = document.getElementById(window.location.hash.slice(1))
        section?.scrollIntoView({ behavior: 'instant' })
      }

      // Restore the document anchor after the pinned layout has been reverted.
      const frame = window.requestAnimationFrame(restoreSectionHash)
      window.addEventListener('hashchange', restoreSectionHash)
      return () => {
        window.cancelAnimationFrame(frame)
        window.removeEventListener('hashchange', restoreSectionHash)
      }
    })

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = stage.querySelector('.intro')
      const foreground = stage.querySelector('.intro__foreground')
      const sheet = stage.querySelector('.intro-about__sheet')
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

      // CSS supplies the static layout when the motion preference changes.
      ScrollTrigger.saveStyles([
        foreground, sheet, incoming,
        about, label, inside, myHead, tagline, pieces, ...cards, feedback,
      ])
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
        duration: 0.56,
        ease: 'power2.inOut',
      })

      function syncInteractivity(progress) {
        const sceneTime = progress * STAGE_DURATION - INTRO_FADE_LEAD_IN
        foreground.inert = sceneTime >= 0
        about.inert = sceneTime < 0.12
        pieces.inert = sceneTime < 0.99
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => '+=' + Math.round(stage.clientHeight * 1.54 * STAGE_DURATION),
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
        .fromTo(tagline, { clipPath: 'inset(-14% -12% -14% -12%)' }, {
          clipPath: 'inset(-14% -12% -14% 114%)',
          duration: 0.11,
          ease: 'power1.inOut',
        }, 0.27)
        .to(inside, turnWord(inside, 0.12, -90), 0.38)
        .to(myHead, turnWord(myHead, 0.88, 90), 0.42)
        .set(tagline, {
          x: () => stage.clientWidth / 2 - tagline.offsetLeft - tagline.offsetWidth / 2,
          y: () => stage.clientHeight * 0.085 - tagline.offsetTop,
        }, 0.41)
        .to(tagline, {
          clipPath: 'inset(-14% -12% -14% -12%)',
          duration: 0.18,
          ease: 'power2.out',
        }, 0.79)
        .set(pieces, { visibility: 'visible' }, 0.58)
        .fromTo(cards, { clipPath: 'inset(-22% -22% 122% -22%)' }, {
          clipPath: 'inset(-22% -22% -22% -22%)',
          stagger: 0.065,
          duration: 0.22,
          ease: 'power2.out',
        }, 0.61)
        .fromTo(feedback, { clipPath: 'inset(-14% 112% -14% -12%)' }, {
          clipPath: 'inset(-14% -12% -14% -12%)',
          duration: 0.15,
          ease: 'power2.out',
        }, 0.83)
        .set([tagline, ...cards, feedback], { clipPath: 'none' }, 'interactive-about')
        // Bring in the teal crest during the fade, then continue to the About frame.
        .shiftChildren(INTRO_FADE_LEAD_IN, true)
        .to(foreground, { autoAlpha: 0, duration: INTRO_FADE_END, ease: 'sine.inOut' }, 0)
        .fromTo(incoming, { yPercent: 51 }, {
          yPercent: TEAL_AT_LEAD_IN_END, duration: INTRO_FADE_LEAD_IN, ease: 'power1.in',
        }, 0)

      // Leave the complete About scene interactive before the document resumes.
      timeline.to({}, { duration: ABOUT_HOLD }, 'interactive-about')

      const trigger = timeline.scrollTrigger
      triggerRef.current = trigger
      ScrollTrigger.refresh()

      function restoreSectionHash() {
        if (window.location.hash === '#about') {
          scrollToFrame(trigger, 'horizontal-about')
        }
      }

      restoreSectionHash()
      window.addEventListener('hashchange', restoreSectionHash)

      return () => {
        window.removeEventListener('hashchange', restoreSectionHash)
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
    <>
      <details className="section-shortcuts" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
      }}>
        <summary>Skip to a section</summary>
        <nav aria-label="Section shortcuts">
          <a href="#about" onClick={event => followSceneLink(event, 'interactive-about', '#about-title')}>About me</a>
          <a href="#featured-projects">Featured projects</a>
          <a href="#tech-stack">My Stack</a>
          <a href="#beyond">Beyond the code</a>
          <a href="#contact">Contact</a>
        </nav>
      </details>
      <div className="intro-about" ref={stageRef}>
        <Intro onExplore={handleExplore} playOpening={playOpening} />
        <div className="intro-about__sheet">
          <div className="intro-about__incoming">
            <About />
          </div>
        </div>
      </div>
    </>
  )
}
