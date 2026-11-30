import { useEffect, useRef } from 'react'
import { featuredProjects, projectHref } from '../data/featuredProjects.js'
import { restoreReturnFocus } from '../navigation/restoreReturnFocus.js'
import './projects.css'

function ProjectCardFace({ project, number, titleId }) {
  return (
    <>
      <span className="projects__number" aria-hidden="true">{number}</span>
      {titleId && <span className="projects__arrow" aria-hidden="true">↗</span>}
      {titleId
        ? <h3 className="projects__card-name" id={titleId}>{project.name}</h3>
        : <span className="projects__card-name">{project.name}</span>}
      {titleId && <span className="projects__card-label">{project.coverLabel}</span>}
    </>
  )
}

function ProjectCard({ project, number }) {
  const titleId = `featured-title-${project.id}`
  return (
    <li className="projects__card">
      <a className="projects__paper" href={projectHref(project.id, 'featured')} data-project-card={project.id} aria-labelledby={titleId}>
        <ProjectCardFace project={project} number={number} titleId={titleId} />
      </a>
    </li>
  )
}

export function Projects() {
  const sectionRef = useRef(null)

  useEffect(() => {
    if (window.location.hash !== '#featured-projects') return

    const params = new URLSearchParams(window.location.search)
    const selected = params.get('project')
    const target = params.get('from') === 'archive'
      ? sectionRef.current.querySelector('.projects__archive-link')
      : [...sectionRef.current.querySelectorAll('[data-project-card]')]
      .find(link => link.dataset.projectCard === selected)
    return restoreReturnFocus(target)
  }, [])

  return (
    <section className="projects" id="featured-projects" aria-labelledby="featured-projects-title" ref={sectionRef}>
      <div className="projects__featured">
        <div className="projects__heading">
          <p className="projects__label">03 - Projects</p>
          <h2 className="projects__display" id="featured-projects-title" tabIndex={-1}>Made <em>from Scratch</em></h2>
        </div>
        <div className="projects__composition">
          <div className="projects__ribbon" aria-hidden="true" />
          <ul className="projects__cards">
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} number={String(index + 1).padStart(2, '0')} />
            ))}
          </ul>
        </div>
        <a className="projects__archive-link" href="./archive.html">
          <strong>The rest of my work</strong>
          <span>Explore the archive <span aria-hidden="true">↗</span></span>
        </a>
      </div>
    </section>
  )
}

export function ProjectsOpener() {
  return (
    <section className="projects__opener" id="projects" aria-labelledby="projects-title">
      <div className="projects__heading">
        <p className="projects__label">03 — Projects</p>
        <h2 id="projects-title" tabIndex={-1}>The <br />Work</h2>
      </div>
      <div className="projects__marker" aria-hidden="true">
        <div className="projects__marker-face projects__marker-face--wide">
          <ProjectCardFace project={featuredProjects.at(-1)} number={String(featuredProjects.length).padStart(2, '0')} />
        </div>
        <div className="projects__marker-face projects__marker-face--compact">
          <ProjectCardFace project={featuredProjects[0]} number="01" />
        </div>
      </div>
    </section>
  )
}
