import { useCallback, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { About } from './About.jsx'
import { Intro } from './Intro.jsx'
import { editorialSectionIds, horizontalAbout, interactiveAbout, isSectionActivation, sectionReadingLine, startSectionVisit } from '../navigation/sectionLocation.js'
import { pageVisit, updatePageVisit } from '../navigation/pageVisit.js'
import './intro-about-transition.css'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

const ABOUT_REVEAL = 0.25
const ABOUT_PREVIEW = 0.195
const INTRO_FADE_LEAD_IN = 0.1
const TEAL_AT_LEAD_IN_START = 43
const TEAL_AT_LEAD_IN_END = 39
const SCENE_DURATION = 1
const STAGE_DURATION = INTRO_FADE_LEAD_IN + SCENE_DURATION
const stageProgress = sceneTime => (sceneTime + INTRO_FADE_LEAD_IN) / STAGE_DURATION
const PREVIEW_PROGRESS = stageProgress(ABOUT_PREVIEW)
const CARDS_PROGRESS = stageProgress(SCENE_DURATION)
const GESTURE_PAUSE = 52
const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '])

function watchSceneGestures(trigger) {
  const listeners = new AbortController()
  const options = { passive: true, signal: listeners.signal }
  let lastY = window.scrollY
  let direction = 0
  let armed = false
  let touching = false
  let timer
  let glide

  function finishGlide() {
    glide = undefined
    lastY = window.scrollY
  }

  function cancel() {
    window.clearTimeout(timer)
    armed = false
    direction = 0
    glide?.kill()
    finishGlide()
  }

  function glideTo(y, duration, ease, onArrival = () => {}) {
    glide = gsap.to(window, {
      scrollTo: { y, autoKill: true },
      duration,
      ease,
      onComplete() {
        finishGlide()
        onArrival()
      },
      onInterrupt: finishGlide,
    })
  }

  function settle() {
    armed = false
    if (!direction || document.querySelector('dialog:modal')) return

    const travel = trigger.end - trigger.start
    const progress = (window.scrollY - trigger.start) / travel
    const fromPreview = progress - PREVIEW_PROGRESS
    const onePixel = 1 / travel
    // A settled frame can be a fraction of a pixel away from its timeline label.
    if (progress <= onePixel || progress >= CARDS_PROGRESS - onePixel || Math.abs(fromPreview) <= onePixel) return

    const destination = direction > 0
      ? (fromPreview < 0 ? PREVIEW_PROGRESS : CARDS_PROGRESS)
      : (fromPreview > 0 ? PREVIEW_PROGRESS : 0)
    glideTo(Math.ceil(trigger.start + travel * destination), fromPreview < 0 ? 0.95 : 1.65, 'sine.inOut')
  }

  function schedule() {
    window.clearTimeout(timer)
    if (!touching) timer = window.setTimeout(settle, GESTURE_PAUSE)
  }

  function begin(inputDirection = 0) {
    cancel()
    direction = inputDirection
    armed = true
    schedule()
  }

  window.addEventListener('scroll', () => {
    const y = window.scrollY
    const delta = y - lastY
    lastY = y
    if (!armed || !delta) return
    direction = Math.sign(delta)
    schedule()
  }, options)
  window.addEventListener('wheel', event => {
    // The compositor can move the viewport before a passive wheel handler runs.
    if (event.deltaY && !event.ctrlKey) begin(Math.sign(event.deltaY))
  }, options)
  window.addEventListener('keydown', event => {
    if (!event.altKey && !event.ctrlKey && !event.metaKey && SCROLL_KEYS.has(event.key)) begin()
    else cancel()
  }, options)
  window.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch') cancel()
  }, options)
  window.addEventListener('touchstart', () => {
    touching = true
    begin()
  }, options)
  window.addEventListener('touchend', event => {
    touching = event.touches.length > 0
    if (armed) schedule()
  }, options)
  window.addEventListener('touchcancel', () => {
    touching = false
    cancel()
  }, options)
  window.addEventListener('resize', cancel, options)
  window.addEventListener('popstate', cancel, options)
  window.addEventListener('pagehide', cancel, options)

  return {
    cancel,
    glideTo,
    dispose() {
      listeners.abort()
      cancel()
    },
  }
}

function framePosition(trigger, label) {
  // Round up so pixel-based scrolling reaches the reveal keyframe.
  const progress = trigger.animation.labels[label] / trigger.animation.duration()
  return Math.ceil(trigger.start + (trigger.end - trigger.start) * progress)
}

function scrollToFrame(trigger, label) {
  trigger.scroll(framePosition(trigger, label))
  ScrollTrigger.update()
}

export function IntroAboutTransition({ playOpening }) {
  const stageRef = useRef(null)
  const visitFrameRef = useRef(null)
  const prepareMotionRef = useRef(null)
  const prepareMotion = useCallback(() => prepareMotionRef.current?.(), [])

  function followSceneLink(event, frame, animate = false) {
    if (!isSectionActivation(event)) return
    prepareMotion()
    const visitFrame = visitFrameRef.current
    if (!visitFrame) return

    event.preventDefault()
    startSectionVisit('about', { ...window.history.state, portfolioAboutFrame: frame })
    visitFrame(frame, animate, () => {
      // Section tracking follows the live viewport while the glide is between sections.
      if (animate) updatePageVisit({ section: 'about' })
      stageRef.current.querySelector('#about-title').focus({ preventScroll: true })
    })
  }

  function handleExplore(event) {
    // Firefox can report a click count for Enter while leaving the pointer type empty.
    const nativeEvent = event.nativeEvent
    const keyboard = event.detail === 0 || ('pointerType' in nativeEvent && nativeEvent.pointerType === '')
    const frame = keyboard ? interactiveAbout : horizontalAbout
    followSceneLink(event, frame, true)
  }

  useLayoutEffect(() => {
    const stage = stageRef.current
    const about = stage.querySelector('.about')
    const pieces = about.querySelector('.about__pieces')
    const downstream = editorialSectionIds.map(id => document.getElementById(id)).reverse()
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let disposeMotion
    let readingPosition

    // Preserve a section-relative position across pin teardown and setup.
    // The same document offset points somewhere else after the pin changes.
    function captureReadingPosition() {
      const line = sectionReadingLine()
      const element = downstream.find(section => section.getBoundingClientRect().top <= line)
      const pinned = stage.classList.contains('intro-about--active')
      if (element) {
        readingPosition = { element, offset: element.getBoundingClientRect().top }
      } else if (pinned ? !about.inert : about.getBoundingClientRect().top <= line) {
        readingPosition = { frame: pieces.inert ? horizontalAbout : interactiveAbout }
      }
    }

    function restoreReadingPosition() {
      if (!readingPosition) return
      const { element, offset, frame } = readingPosition
      readingPosition = undefined

      if (element) {
        const top = element.getBoundingClientRect().top - offset
        window.scrollBy({ top, behavior: 'instant' })
        ScrollTrigger.update()
      } else if (preference.matches) {
        about.scrollIntoView({ behavior: 'instant' })
      } else {
        visitFrameRef.current?.(frame)
      }
    }

    function setupStaticLayout() {
      function restoreSectionHash() {
        const section = document.getElementById(window.location.hash.slice(1) || pageVisit().section)
        section?.scrollIntoView({ behavior: 'instant' })
      }

      // Restore the document anchor after the pinned layout has been reverted.
      const frame = readingPosition ? 0 : window.requestAnimationFrame(restoreSectionHash)
      window.addEventListener('hashchange', restoreSectionHash)
      return () => {
        window.cancelAnimationFrame(frame)
        window.removeEventListener('hashchange', restoreSectionHash)
      }
    }

    function setupPinnedLayout() {
      const crest = stage.querySelector('.intro__crest')
      const foreground = stage.querySelector('.intro__foreground')
      const sheet = stage.querySelector('.intro-about__sheet')
      const incoming = stage.querySelector('.intro-about__incoming')
      const label = stage.querySelector('.about__label')
      const heading = stage.querySelector('.about__title')
      const inside = stage.querySelector('.about__inside')
      const myHead = stage.querySelector('.about__my-head')
      const tagline = stage.querySelector('.about__tagline')
      const cards = pieces.querySelectorAll('.about__piece')
      const feedback = pieces.querySelector('.about__feedback')

      // CSS supplies the static layout when the motion preference changes.
      ScrollTrigger.saveStyles([
        crest, foreground, sheet, incoming,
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
        const introHidden = sceneTime >= 0
        const aboutHidden = sceneTime < 0.12
        const cardsHidden = sceneTime < 0.99
        if (foreground.inert !== introHidden) foreground.inert = introHidden
        if (about.inert !== aboutHidden) about.inert = aboutHidden
        if (pieces.inert !== cardsHidden) pieces.inert = cardsHidden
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
        .addLabel(horizontalAbout, ABOUT_PREVIEW)
        .addLabel(interactiveAbout, SCENE_DURATION)
        .fromTo(incoming, { yPercent: TEAL_AT_LEAD_IN_END }, {
          yPercent: 0, duration: ABOUT_REVEAL, ease: 'power1.out', immediateRender: false,
        }, 'intro')
        // The color field is two viewports tall. About travels the same distance in its own layer.
        .fromTo(about, { yPercent: TEAL_AT_LEAD_IN_END * 2 }, {
          yPercent: 0, duration: ABOUT_REVEAL, ease: 'power1.out', immediateRender: false,
        }, 'intro')
        .to(crest, { '--cream-progress': 1, duration: ABOUT_REVEAL }, 'intro')
        .to(incoming, { yPercent: -32, duration: 0.75 }, ABOUT_REVEAL)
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
        .fromTo(cards, {
          clipPath: 'inset(-22% -22% 122% -22%)', y: 16, rotation: -2.25,
        }, {
          clipPath: 'inset(-22% -22% -22% -22%)',
          y: 0,
          rotation: 0,
          force3D: false,
          stagger: 0.06,
          duration: 0.24,
          ease: 'power2.out',
        }, 0.61)
        .fromTo(feedback, { clipPath: 'inset(-14% 112% -14% -12%)' }, {
          clipPath: 'inset(-14% -12% -14% -12%)',
          duration: 0.15,
          ease: 'power2.out',
        }, 0.83)
        .set([tagline, ...cards, feedback], { clipPath: 'none' }, interactiveAbout)
        // Clear the outgoing lettering before the curved surfaces cross it.
        .shiftChildren(INTRO_FADE_LEAD_IN, true)
        .to(foreground, { autoAlpha: 0, duration: 0.12, ease: 'power2.inOut' }, 0.025)
        .fromTo(incoming, { yPercent: TEAL_AT_LEAD_IN_START }, {
          yPercent: TEAL_AT_LEAD_IN_END, duration: INTRO_FADE_LEAD_IN, ease: 'power1.in',
        }, 0)
        .fromTo(about, { yPercent: TEAL_AT_LEAD_IN_START * 2 }, {
          yPercent: TEAL_AT_LEAD_IN_END * 2, duration: INTRO_FADE_LEAD_IN, ease: 'power1.in',
        }, 0)

      const trigger = timeline.scrollTrigger
      ScrollTrigger.refresh()
      const gestures = watchSceneGestures(trigger)
      function visitFrame(frame, animate = false, onArrival = () => {}) {
        gestures.cancel()
        if (animate) {
          gestures.glideTo(framePosition(trigger, frame), frame === interactiveAbout ? 0.85 : 0.68, 'power2.inOut', () => {
            ScrollTrigger.update()
            onArrival()
          })
          return
        }
        scrollToFrame(trigger, frame)
        onArrival()
      }
      visitFrameRef.current = visitFrame

      function restoreSectionHash(event) {
        gestures.cancel()
        if (window.location.hash !== '#about' && (window.location.hash || pageVisit().section !== 'about')) return
        const frame = window.history.state?.portfolioAboutFrame === interactiveAbout
          ? interactiveAbout
          : horizontalAbout
        scrollToFrame(trigger, frame)
        if (event && !about.inert && !about.contains(document.activeElement)) heading.focus({ preventScroll: true })
      }

      if (!readingPosition) restoreSectionHash()
      window.addEventListener('hashchange', restoreSectionHash)

      return () => {
        window.removeEventListener('hashchange', restoreSectionHash)
        gestures.dispose()
        visitFrameRef.current = null
        stage.classList.remove('intro-about--active')
        foreground.inert = false
        about.inert = false
        pieces.inert = false
      }
    }

    function configureMotion() {
      if (disposeMotion) captureReadingPosition()
      disposeMotion?.()
      if (preference.matches) {
        disposeMotion = setupStaticLayout()
      } else {
        const context = gsap.context(setupPinnedLayout, stage)
        disposeMotion = () => context.revert()
      }
      restoreReadingPosition()
    }

    function prepareInitialLayout() {
      if (disposeMotion) return
      if (playOpening && window.scrollY && about.getBoundingClientRect().top <= 0) captureReadingPosition()
      configureMotion()
    }

    prepareMotionRef.current = prepareInitialLayout
    if (!playOpening) prepareInitialLayout()
    preference.addEventListener('change', configureMotion)
    return () => {
      prepareMotionRef.current = null
      preference.removeEventListener('change', configureMotion)
      disposeMotion?.()
    }
  }, [playOpening])

  return (
    <>
      <details className="section-shortcuts" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
      }}>
        <summary>Skip to a section</summary>
        <nav aria-label="Section shortcuts">
          <a href="#about" onClick={event => followSceneLink(event, interactiveAbout)}>About me</a>
          <a href="#featured-projects">Featured projects</a>
          <a href="#tech-stack">My Stack</a>
          <a href="#beyond">Beyond the code</a>
          <a href="#contact">Contact</a>
        </nav>
      </details>
      <div className="intro-about" ref={stageRef}>
        <Intro onExplore={handleExplore} onPrepareOpening={prepareMotion} playOpening={playOpening} />
        <div className="intro-about__sheet">
          <div className="intro-about__incoming" aria-hidden="true" />
          <About />
        </div>
      </div>
    </>
  )
}
