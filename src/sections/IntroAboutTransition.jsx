import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { About } from './About.jsx'
import { Beyond } from './Beyond.jsx'
import { Intro } from './Intro.jsx'
import { Projects, ProjectsOpener } from './Projects.jsx'
import { TechStack } from './TechStack.jsx'
import { addFeaturedReveal, addStackReveal, addWorkCut } from './projectMotion.js'
import './intro-about-transition.css'

gsap.registerPlugin(ScrollTrigger)

const ABOUT_REVEAL = 0.25
const INTRO_FADE_LEAD_IN = 0.1
// Match the frame where the About label is in view and its heading is entering.
const INTRO_FADE_END = 0.215
const TEAL_AT_LEAD_IN_END = 39
const SCENE_DURATION = 1
const WORK_CUT_START = INTRO_FADE_LEAD_IN + SCENE_DURATION + 0.32
const WORK_CUT_DURATION = 0.9
const FEATURED_START = WORK_CUT_START + WORK_CUT_DURATION + 0.12
const FEATURED_DURATION = 0.95
const FEATURED_END = FEATURED_START + FEATURED_DURATION
const STACK_START = FEATURED_END + 0.44
const STACK_DURATION = 0.84
const STACK_END = STACK_START + STACK_DURATION
const BEYOND_START = STACK_END + 0.27
const BEYOND_DURATION = 0.72
const STAGE_DURATION = BEYOND_START + BEYOND_DURATION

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
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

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

  function handleWork(event) {
    followSceneLink(event, 'featured-projects', '#featured-projects-title')
  }

  useLayoutEffect(() => {
    const stage = stageRef.current
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: reduce)', () => {
      function restoreSectionHash() {
        const section = document.getElementById(window.location.hash.slice(1))
        if (section && stage.contains(section)) section.scrollIntoView({ behavior: 'instant' })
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
      const opener = stage.querySelector('.projects__opener')
      const featured = stage.querySelector('.projects')
      const stack = stage.querySelector('.tech-stack')
      const stackHeading = stack.querySelector('header')
      const beyond = stage.querySelector('.beyond')
      const about = stage.querySelector('.about')
      const label = stage.querySelector('.about__label')
      const heading = stage.querySelector('.about__title')
      const inside = stage.querySelector('.about__inside')
      const myHead = stage.querySelector('.about__my-head')
      const tagline = stage.querySelector('.about__tagline')
      const pieces = stage.querySelector('.about__pieces')
      const cards = pieces.querySelectorAll('.about__piece')
      const feedback = pieces.querySelector('.about__feedback')
      let workCut

      // CSS supplies the static layout when the motion preference changes.
      ScrollTrigger.saveStyles([
        foreground, sheet, incoming, opener, featured, stack, stackHeading, beyond,
        about, label, inside, myHead, tagline, pieces, ...cards, feedback,
        ...stage.querySelectorAll(
          '.projects__heading, .projects__marker, .projects__composition, .projects__archive-link',
        ),
      ])
      stage.classList.add('intro-about--active')
      foreground.inert = false
      about.inert = true
      pieces.inert = true
      opener.inert = true
      featured.inert = true
      stack.inert = true
      beyond.inert = true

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
        const time = progress * STAGE_DURATION
        const sceneTime = time - INTRO_FADE_LEAD_IN
        const intoWork = time >= WORK_CUT_START
        foreground.inert = sceneTime >= 0
        about.inert = sceneTime < 0.12 || intoWork
        pieces.inert = sceneTime < 0.99 || intoWork
        opener.inert = !intoWork || time >= FEATURED_START
        featured.inert = time < FEATURED_END - FEATURED_DURATION * 0.03 || time >= STACK_START
        stack.inert = time < STACK_END || time >= BEYOND_START
        beyond.inert = time < STAGE_DURATION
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
          onRefresh: ({ progress }) => {
            workCut?.refresh()
            syncInteractivity(progress)
            for (const section of [stack, beyond]) {
              section.tabIndex = section.scrollHeight > section.clientHeight ? 0 : -1
            }
          },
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

      workCut = addWorkCut(timeline, {
        stage, sheet, about, opener,
        at: WORK_CUT_START,
        duration: WORK_CUT_DURATION,
      })
      addFeaturedReveal(timeline, {
        opener, featured,
        at: FEATURED_START,
        duration: FEATURED_DURATION,
      })
      addStackReveal(timeline, { featured, stack, heading: stackHeading, at: STACK_START, duration: STACK_DURATION })
      timeline
        .fromTo(stackHeading, { clipPath: 'inset(-12% -12% -12% -12%)' }, {
          clipPath: 'inset(-12% 112% -12% -12%)',
          duration: BEYOND_DURATION * 0.31,
          ease: 'power1.inOut',
          immediateRender: false,
        }, BEYOND_START + BEYOND_DURATION * 0.16)
        .set(beyond, { visibility: 'visible' }, BEYOND_START)
        .fromTo(beyond, { clipPath: 'inset(0 0 0 100%)' }, {
          clipPath: 'inset(0 0 0 0%)', duration: BEYOND_DURATION, ease: 'sine.inOut',
        }, BEYOND_START)
        .set(beyond, { clipPath: 'none' }, STAGE_DURATION)
        .addLabel('beyond', STAGE_DURATION)

      const trigger = timeline.scrollTrigger
      triggerRef.current = trigger
      ScrollTrigger.refresh()

      function restoreSectionHash() {
        if (window.location.hash === '#about') {
          scrollToFrame(trigger, 'horizontal-about')
        } else if (window.location.hash === '#projects') {
          scrollToFrame(trigger, 'the-work')
        } else if (window.location.hash === '#featured-projects') {
          scrollToFrame(trigger, 'featured-projects')
        } else if (window.location.hash === '#tech-stack') {
          scrollToFrame(trigger, 'tech-stack')
        } else if (window.location.hash === '#beyond') {
          scrollToFrame(trigger, 'beyond')
        }
      }

      restoreSectionHash()
      window.addEventListener('hashchange', restoreSectionHash)

      return () => {
        window.removeEventListener('hashchange', restoreSectionHash)
        workCut.clear()
        triggerRef.current = null
        stage.classList.remove('intro-about--active')
        foreground.inert = false
        about.inert = false
        pieces.inert = false
        opener.inert = false
        featured.inert = false
        stack.inert = false
        stack.removeAttribute('tabindex')
        beyond.inert = false
        beyond.removeAttribute('tabindex')
      }
    })

    return () => media.revert()
  }, [])

  return (
    <div className="intro-about" ref={stageRef}>
      <Intro onExplore={handleExplore} onWork={handleWork} playOpening={playOpening} />
      <div className="intro-about__sheet">
        <div className="intro-about__incoming">
          <About />
        </div>
      </div>
      <ProjectsOpener />
      <Projects />
      <TechStack />
      <Beyond />
    </div>
  )
}
