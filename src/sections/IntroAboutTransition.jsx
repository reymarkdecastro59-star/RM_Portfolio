import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { About } from './About.jsx'
import { Beyond } from './Beyond.jsx'
import { Intro } from './Intro.jsx'
import { Projects, ProjectsOpener } from './Projects.jsx'
import { TechStack } from './TechStack.jsx'
import { addProjectHand } from './projectHand.js'
import { addProjectsRoll } from './projectsRoll.js'
import { addStackReveal } from './stackReveal.js'
import './intro-about-transition.css'

gsap.registerPlugin(ScrollTrigger)

const ABOUT_REVEAL = 0.25
const INTRO_FADE_LEAD_IN = 0.1
// Match the frame where the About label is in view and its heading is entering.
const INTRO_FADE_END = 0.215
const TEAL_AT_LEAD_IN_END = 39
const SCENE_DURATION = 1
const PROJECTS_ROLL_START = INTRO_FADE_LEAD_IN + SCENE_DURATION + 0.25
const PROJECTS_ROLL_DURATION = 0.9
const PROJECT_HAND_START = PROJECTS_ROLL_START + PROJECTS_ROLL_DURATION + 0.18
const PROJECT_HAND_DURATION = 0.95
const STACK_START = PROJECT_HAND_START + PROJECT_HAND_DURATION + 0.1
const STACK_DURATION = 0.84
const STACK_END = STACK_START + STACK_DURATION
const BEYOND_START = STACK_END + 0.24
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

  function handleExplore(event) {
    const trigger = triggerRef.current
    if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    if (window.location.hash !== '#about') window.history.pushState(null, '', '#about')
    scrollToFrame(trigger, 'horizontal-about')
    stageRef.current.querySelector('#about-title').focus({ preventScroll: true })
  }

  useLayoutEffect(() => {
    const stage = stageRef.current
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = stage.querySelector('.intro')
      const foreground = stage.querySelector('.intro__foreground')
      const sheet = stage.querySelector('.intro-about__sheet')
      const incoming = stage.querySelector('.intro-about__incoming')
      const opener = stage.querySelector('.projects__opener')
      const featured = stage.querySelector('.projects')
      const stack = stage.querySelector('.tech-stack')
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
        duration: 0.68,
        ease: 'power2.inOut',
      })

      function syncInteractivity(progress) {
        const time = progress * STAGE_DURATION
        const sceneTime = time - INTRO_FADE_LEAD_IN
        const rolling = time >= PROJECTS_ROLL_START
        foreground.inert = sceneTime >= 0
        about.inert = sceneTime < 0.12 || rolling
        pieces.inert = sceneTime < 0.88 || rolling
        opener.inert = !rolling || time >= PROJECT_HAND_START
        featured.inert = time < PROJECT_HAND_START + PROJECT_HAND_DURATION * 0.48 || time >= STACK_START
        stack.inert = time < STACK_END || time >= BEYOND_START
        beyond.inert = time < STAGE_DURATION
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          pin: true,
          start: 'top top',
          end: () => '+=' + Math.round(stage.clientHeight * 1.65 * STAGE_DURATION),
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: ({ progress }) => syncInteractivity(progress),
          onRefresh: ({ progress }) => {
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

      addProjectsRoll(timeline, {
        stage, sheet, about, opener,
        at: PROJECTS_ROLL_START,
        duration: PROJECTS_ROLL_DURATION,
      })
      addProjectHand(timeline, {
        stage, opener, featured,
        at: PROJECT_HAND_START,
        duration: PROJECT_HAND_DURATION,
      })
      addStackReveal(timeline, { featured, stack, at: STACK_START, duration: STACK_DURATION })
      timeline
        .set(beyond, { visibility: 'visible' }, BEYOND_START)
        .to(beyond, { '--curtain-x': '0%', duration: BEYOND_DURATION }, BEYOND_START)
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
      <Intro onExplore={handleExplore} playOpening={playOpening} />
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
