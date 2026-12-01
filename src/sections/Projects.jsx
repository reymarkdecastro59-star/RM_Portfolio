import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { featuredProjects, projectHref } from '../data/featuredProjects.js'
import bantaiCover from '../assets/projects/bantai-personal.webp'
import bantaiPreview from '../assets/projects/bantai-featured.webp'
import bantaiPhone from '../assets/projects/bantai-android-scam-warning.webp'
import deckdCover from '../assets/projects/deckd-landing.webp'
import deckdPreview from '../assets/projects/deckd-featured.webp'
import deckdDashboard from '../assets/projects/deckd-dashboard.webp'
import irisCover from '../assets/projects/iris-dashboard.webp'
import irisPreview from '../assets/projects/iris-featured.webp'
import irisPhone from '../assets/projects/iris-mobile-home.webp'
import { restoreReturnFocus } from '../navigation/restoreReturnFocus.js'
import './projects.css'

const exhibits = {
  iris: {
    cover: irisCover, preview: irisPreview, width: 1425, height: 900,
    coverAlt: 'IRIS web console with camera status, hardware readings, and recent detections',
    detail: { src: irisPhone, width: 650, height: 1409, alt: 'IRIS mobile app with a live camera preview' },
    format: 'Web console & mobile app',
    intro: 'A live feed is only half the story. IRIS brings the camera, its health, and recent detections into view.',
  },
  bantai: {
    cover: bantaiCover, preview: bantaiPreview, width: 1440, height: 732,
    coverAlt: 'BantAI landing page previewing a suspicious message and its explanation',
    detail: { src: bantaiPhone, width: 638, height: 1440, alt: 'BantAI Android conversation flagged as a likely scam' },
    format: 'Thesis · Android & web',
    intro: 'A scam warning should explain itself. BantAI gives people a reason to think twice before tapping.',
  },
  deckd: {
    cover: deckdCover, preview: deckdPreview, width: 1425, height: 900,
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
    || window.history.state?.portfolioProject
  return featuredProjects.some(project => project.id === selected) ? selected : featuredProjects[0].id
}

function ProjectExhibit({ project, active }) {
  const { id, name, archiveTitle } = project
  const { cover, preview, width, height, coverAlt, detail, format, intro } = exhibits[id]

  return (
    <div id={`work-${id}`} className="projects__panel" role="tabpanel" aria-labelledby={`pick-${id}`} hidden={!active} inert={!active}>
      <a className="projects__exhibit" href={projectHref(id, 'featured')} data-project-card={id} aria-labelledby={`project-name-${id} read-${id}`}>
        <div className="projects__field" aria-hidden="true" />
        <header className="projects__caption">
          <h3 id={`project-name-${id}`}>{archiveTitle ?? name}</h3>
          <p>{format}</p>
        </header>
        <div className="projects__aperture">
          <figure className="projects__screens">
            {active && (
              <>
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
                <img className="projects__detail-screen" {...detail} loading="lazy" decoding="async" />
              </>
            )}
          </figure>
        </div>
        <div className="projects__notes">
          <p>{intro}</p>
          <span id={`read-${id}`}>Read case study <span aria-hidden="true">↗</span></span>
        </div>
      </a>
    </div>
  )
}

export function Projects() {
  const section = useRef(null)
  const animateChange = useRef(false)
  const followBookmark = useRef(false)
  const [selected, setSelected] = useState(initialProject)

  function selectProject(id) {
    if (id === selected) return
    animateChange.current = true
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
    if (window.location.hash !== '#featured-projects') return

    const params = new URLSearchParams(window.location.search)
    const target = params.get('from') === 'archive'
      ? section.current.querySelector('.projects__archive-link')
      : [...section.current.querySelectorAll('[data-project-card]')]
        .find(link => link.dataset.projectCard === params.get('project'))
    return restoreReturnFocus(target)
  }, [])

  useLayoutEffect(() => {
    if (followBookmark.current) {
      followBookmark.current = false
      document.getElementById(`work-${selected}`).scrollIntoView({ behavior: 'instant' })
    }

    if (!animateChange.current) return
    animateChange.current = false
    const motion = gsap.matchMedia(section.current)

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const exhibit = section.current.querySelector(`[data-project-card="${selected}"]`)
      gsap.timeline()
        .fromTo(exhibit.querySelector('.projects__screens'), {
          clipPath: 'polygon(0 0, 26% 0, 42% 100%, 0 100%)', x: -12,
        }, {
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', x: 0,
          duration: 0.4, ease: 'power2.out', clearProps: 'clipPath,transform',
        })
        .fromTo(exhibit.querySelector('h3'), { y: 11 }, {
          y: 0, duration: 0.36, ease: 'power3.out', clearProps: 'transform',
        }, 0.12)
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

        <a className="projects__archive-link" href="./archive.html">
          <strong>The rest of my work</strong>
          <span>Open the Archive <span aria-hidden="true">↗</span></span>
        </a>
      </div>
    </section>
  )
}
