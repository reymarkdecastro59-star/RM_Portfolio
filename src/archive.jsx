import { StrictMode, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { projectCovers } from './data/projectCovers.js'
import { archiveCategories, archiveProjectOrder } from './data/featuredProjects.js'
import { initializePageVisit, pageVisit, updatePageVisit } from './navigation/pageVisit.js'
import { pagePaths, projectPath } from './navigation/siteRoutes.js'
import { installProjectTransition } from './navigation/projectTransition.js'
import { restoreReturnFocus } from './navigation/restoreReturnFocus.js'
import './styles.css'
import './sections/archive.css'

const archiveProjects = archiveProjectOrder.map((project, index) => ({
  ...project,
  number: String(index + 1).padStart(2, '0'),
}))

function Archive() {
  const [filter, setFilter] = useState(() => {
    const { category } = pageVisit()
    return archiveCategories.includes(category) ? category : 'All'
  })
  const visibleProjects = filter === 'All'
    ? archiveProjects
    : archiveProjects.filter(project => project.category === filter)
  const count = String(visibleProjects.length).padStart(2, '0')

  useEffect(() => {
    const title = document.getElementById(`archive-title-${pageVisit().project}`)
    return restoreReturnFocus(title?.closest('.archive__row'))
  }, [])

  function changeFilter(category) {
    setFilter(category)
    updatePageVisit({ category })
  }

  return (
    <main className="archive">
      <a className="archive__back" href={pagePaths.portfolio}>← Back to work</a>
      <h1>The Archive</h1>
      <p className="archive__tagline">Things I’ve built, tried, and explored</p>
      <div className="archive__toolbar">
        <div className="archive__filters" role="group" aria-label="Filter projects by category">
          {archiveCategories.map(category => (
            <button
              type="button"
              key={category}
              aria-pressed={filter === category}
              onClick={() => changeFilter(category)}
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
          {visibleProjects.map(project => {
            const cover = projectCovers[project.id]
            return (
              <li key={project.id}>
                <a className="archive__row" href={projectPath(project.id)}>
                  <div className="archive__thumbnail" aria-hidden="true">
                    {cover && <img src={cover.preview ?? cover.src} alt="" width={cover.width} height={cover.height} loading="lazy" decoding="async" />}
                  </div>
                  <div className="archive__project">
                    <p className="archive__meta">{project.number} / {project.category}</p>
                    <h2 id={`archive-title-${project.id}`}>{project.archiveTitle ?? project.name}</h2>
                    <p className="archive__summary">{project.summary}</p>
                  </div>
                  <span className="archive__arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            )
          })}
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
initializePageVisit()
installProjectTransition()

flushSync(() => root.render(
  <StrictMode>
    <Archive />
  </StrictMode>,
))
