import { featuredProjects, projectHref } from '../data/featuredProjects.js'
import './projects.css'

function ProjectCard({ project, number }) {
  return (
    <li className="projects__card">
      <a className="projects__paper" href={projectHref(project.id, 'featured')} data-project-card={project.id}>
        <span className="projects__number" aria-hidden="true">{number}</span>
        <h3>{project.name}</h3>
      </a>
    </li>
  )
}

export function Projects() {
  return (
    <section className="projects" id="featured-projects" aria-labelledby="featured-projects-title">
      <div className="projects__featured">
        <div className="projects__ribbon" aria-hidden="true" />
        <p className="projects__label">03 - Projects</p>
        <h2 className="projects__display" id="featured-projects-title">Made <em>from Scratch</em></h2>
        <ul className="projects__cards">
          {featuredProjects.map((project, index) => (
            <ProjectCard key={project.id} project={project} number={String(index + 1).padStart(2, '0')} />
          ))}
        </ul>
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
      <p className="projects__label">03 — Projects</p>
      <h2 id="projects-title" tabIndex={-1}>The <br />Work</h2>
      <div className="projects__stack" aria-hidden="true">
        {featuredProjects.map(project => <span key={project.id} />)}
      </div>
    </section>
  )
}
