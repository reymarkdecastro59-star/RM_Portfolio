import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { featuredProjects } from '../data/featuredProjects.js'
import { pageVisit } from '../navigation/pageVisit.js'
import { pagePaths, projectPath } from '../navigation/siteRoutes.js'
import { projectCovers } from '../data/projectCovers.js'
import bantaiPhone from '../assets/projects/bantai-android-scam-warning.webp'
import deckdDashboard from '../assets/projects/deckd-dashboard.webp'
import irisPhone from '../assets/projects/iris-mobile-home.webp'
import { restoreReturnFocus } from '../navigation/restoreReturnFocus.js'
import './projects.css'

const exhibits = {
  iris: {
    coverAlt: 'IRIS web console with camera status, hardware readings, and recent detections',
    detail: { src: irisPhone, width: 650, height: 1409, alt: 'IRIS mobile app with a live camera preview' },
    format: 'Web console & mobile app',
    intro: 'A live feed is only half the story. IRIS brings the camera, its health, and recent detections into view.',
  },
  bantai: {
    coverAlt: 'BantAI landing page previewing a suspicious message and its explanation',
    detail: { src: bantaiPhone, width: 638, height: 1440, alt: 'BantAI Android conversation flagged as a likely scam' },
    format: 'Thesis · Android & web',
    intro: 'A scam warning should explain itself. BantAI gives people a reason to think twice before tapping.',
  },
  deckd: {
    coverAlt: 'Deck’D light-mode landing page beside a 3D game card track',
    detail: { src: deckdDashboard, width: 1425, height: 900, alt: 'Deck’D activity dashboard with sample game data' },
    format: 'Game discovery · Web',
    intro: 'Play history gets scattered across launchers. Deck’D brings it together to help you pick what to play next.',
  },
}

function hashProject() {
  const hash = window.location.hash
  return hash.startsWith('#work-') ? hash.slice(6) : ''
}

function initialProject() {
  const selected = hashProject()
    || new URLSearchParams(window.location.search).get('project')
    || pageVisit().project
    || window.history.state?.portfolioProject
  return featuredProjects.some(project => project.id === selected) ? selected : featuredProjects[0].id
}

function ProjectExhibit({ project, active }) {
  const { id, name, archiveTitle } = project
  const { src: cover, preview, width, height } = projectCovers[id]
  const { coverAlt, detail, format, intro } = exhibits[id]

  return (
    <div id={`work-${id}`} className="projects__panel" role="tabpanel" aria-labelledby={`pick-${id}`} hidden={!active} inert={!active}>
      <a className="projects__exhibit" href={projectPath(id)} data-project-card={id}>
        <div className="projects__field" aria-hidden="true"><span className="projects__pattern" /></div>
        <header className="projects__caption">
          <h3>{archiveTitle ?? name}</h3>
          <p>{format}</p>
        </header>
        <div className="projects__aperture">
          <figure className="projects__screens">
            <div className="projects__screen-layer projects__screen-layer--main">
              {active && (
                <img
                  className="projects__main-screen"
                  src={cover}
                  srcSet={`${preview} 640w, ${cover} ${width}w`}
                  sizes="(max-width: 700px) 67vw, (max-width: 1400px) 62vw, 855px"
                  width={width}
                  height={height}
                  alt={coverAlt}
                  loading="lazy"
                  decoding="async"
                />
              )}
            </div>
            <div className="projects__screen-layer projects__screen-layer--detail">
              {active && <img className="projects__detail-screen" {...detail} loading="lazy" decoding="async" />}
            </div>
          </figure>
        </div>
        <div className="projects__notes">
          <p>{intro}</p>
          <span>Read case study <span aria-hidden="true">↗</span></span>
        </div>
      </a>
    </div>
  )
}

export function Projects() {
  const section = useRef(null)
  const revealDirection = useRef(0)
  const followBookmark = useRef(false)
  const [selected, setSelected] = useState(initialProject)

  function selectProject(id) {
    if (id === selected) return
    revealDirection.current = Math.sign(
      featuredProjects.findIndex(project => project.id === id)
      - featuredProjects.findIndex(project => project.id === selected),
    )
    const url = new URL(window.location.href)
    if (hashProject()) url.hash = `work-${id}`
    if (url.searchParams.has('project')) url.searchParams.set('project', id)
    window.history.replaceState({ ...window.history.state, portfolioProject: id }, '', url)
    setSelected(id)
  }

  function handleKey(event, index) {
    const last = featuredProjects.length - 1
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return

    event.preventDefault()
    const { id } = featuredProjects[next]
    selectProject(id)
    section.current.querySelector(`#pick-${id}`).focus({ preventScroll: true })
  }

  useEffect(() => {
    function followHash() {
      const id = hashProject()
      const panel = section.current.querySelector('[role="tabpanel"]:not([hidden])')
      if (!featuredProjects.some(project => project.id === id) || panel.id === `work-${id}`) return

      followBookmark.current = true
      setSelected(id)
    }
    window.addEventListener('hashchange', followHash)
    return () => window.removeEventListener('hashchange', followHash)
  }, [])

  useEffect(() => {
    const visit = pageVisit()
    if (visit.section !== 'featured-projects') return
    const target = visit.source === 'archive'
      ? section.current.querySelector('.projects__archive-link')
      : [...section.current.querySelectorAll('[data-project-card]')]
        .find(link => link.dataset.projectCard === visit.project)
    return restoreReturnFocus(target)
  }, [])

  useLayoutEffect(() => {
    if (followBookmark.current) {
      followBookmark.current = false
      document.getElementById(`work-${selected}`).scrollIntoView({ behavior: 'instant' })
    }

    const direction = revealDirection.current
    if (!direction) return
    revealDirection.current = 0
    const motion = gsap.matchMedia(section.current)

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const exhibit = section.current.querySelector(`[data-project-card="${selected}"]`)
      gsap.timeline()
        .fromTo(exhibit.querySelector('.projects__main-screen'), {
          x: 16 * direction, opacity: 0.84,
        }, {
          x: 0, opacity: 1, duration: 0.24, ease: 'power3.out', clearProps: 'transform,opacity',
        }, 0)
        .fromTo(exhibit.querySelector('.projects__detail-screen'), {
          x: -10 * direction, y: 8,
        }, { x: 0, y: 0, duration: 0.29, ease: 'power3.out', clearProps: 'transform' }, 0)
    })

    return () => motion.revert()
  }, [selected])

  return (
    <section className="projects" id="featured-projects" aria-labelledby="featured-projects-title" tabIndex={-1} ref={section}>
      <div className="projects__inner">
        <header className="projects__heading" id="projects" tabIndex={-1}>
          <p>03 — Selected projects</p>
          <h2 id="featured-projects-title">The Work<span aria-hidden="true">.</span></h2>
          <p className="projects__imprint">Made from scratch</p>
        </header>

        <div className="projects__viewer" data-exhibit={selected}>
          <div className="projects__selector" role="tablist" aria-label="Choose a featured project">
            <span className="projects__selector-rule" aria-hidden="true" />
            {featuredProjects.map(({ id, name, archiveTitle }, index) => (
              <button
                type="button"
                id={`pick-${id}`}
                role="tab"
                key={id}
                aria-selected={selected === id}
                aria-controls={`work-${id}`}
                tabIndex={selected === id ? 0 : -1}
                onClick={() => selectProject(id)}
                onKeyDown={event => handleKey(event, index)}
              >
                <span aria-hidden="true">0{index + 1}</span> {archiveTitle ?? name}
              </button>
            ))}
          </div>
          {featuredProjects.map(project => <ProjectExhibit key={project.id} project={project} active={selected === project.id} />)}
        </div>

        <a className="projects__archive-link" href={pagePaths.archive}>
          <strong>The rest of my work</strong>
          <span>Open the Archive <span aria-hidden="true">↗</span></span>
        </a>
      </div>
    </section>
  )
}
