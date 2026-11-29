import { StrictMode, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { featuredProjects, projectHref } from './data/featuredProjects.js'
import { installProjectTransition } from './navigation/projectTransition.js'
import './styles.css'
import './sections/archive.css'

const filters = ['All', 'Personal', 'Academic', 'Experimental']
const archiveProjects = [...featuredProjects].reverse().map((project, index) => ({
  ...project,
  number: String(index + 1).padStart(2, '0'),
}))

function Archive() {
  const [filter, setFilter] = useState('All')
  const visibleProjects = filter === 'All'
    ? archiveProjects
    : archiveProjects.filter(project => project.category === filter)
  const count = String(visibleProjects.length).padStart(2, '0')

  return (
    <main className="archive">
      <a className="archive__back" href="./index.html#featured-projects">← Back to work</a>
      <h1>The Archive</h1>
      <p className="archive__tagline">Things I’ve built, tried, and explored</p>
      <div className="archive__toolbar">
        <div className="archive__filters" role="group" aria-label="Filter projects by category">
          {filters.map(category => (
            <button
              type="button"
              key={category}
              aria-pressed={filter === category}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <p className="archive__count" role="status">
          {count} {visibleProjects.length === 1 ? 'Project' : 'Projects'}
        </p>
      </div>
      {visibleProjects.length ? (
        <ol className="archive__list">
          {visibleProjects.map(project => (
            <li key={project.id}>
              <a className="archive__row" href={projectHref(project.id)} aria-labelledby={`archive-title-${project.id}`}>
                <div className="archive__thumbnail" aria-hidden="true" />
                <div className="archive__project">
                  <p className="archive__meta">{project.number} / {project.category}</p>
                  <h2 id={`archive-title-${project.id}`}>{project.archiveTitle ?? project.name}</h2>
                  <p className="archive__summary">{project.summary}</p>
                </div>
                <span className="archive__arrow" aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ol>
      ) : (
        <p className="archive__empty">No projects in this category yet.</p>
      )}
      <footer className="archive__footer">
        <span>The Work / Complete Collection</span>
        <span>End of Index</span>
      </footer>
    </main>
  )
}

const root = createRoot(document.getElementById('root'))
installProjectTransition('archive')

flushSync(() => root.render(
  <StrictMode>
    <Archive />
  </StrictMode>,
))
