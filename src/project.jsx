import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { caseStudies } from './data/caseStudies.js'
import { projectMedia } from './data/projectMedia.js'
import { archiveCategories, archiveProjectOrder, featuredProjects } from './data/featuredProjects.js'
import { installProjectTransition } from './navigation/projectTransition.js'
import { initializePageVisit, pageVisit } from './navigation/pageVisit.js'
import { pagePaths, projectPath } from './navigation/siteRoutes.js'
import './styles.css'
import './sections/case-study.css'

const id = initializePageVisit()
const project = archiveProjectOrder.find(project => project.id === id)
const isFeatured = featuredProjects.includes(project)
const visit = pageVisit()
const archiveCategory = archiveCategories.includes(visit.category) ? visit.category : 'All'
const projectSources = new Map([
  ['featured', { href: pagePaths.portfolio, text: 'Back to featured projects' }],
  ['archive', { href: pagePaths.archive, text: 'Back to archive' }],
  ['research', { href: pagePaths.research, text: 'Back to research' }],
])
const requestedSource = visit.source
const source = projectSources.has(requestedSource) && (requestedSource !== 'featured' || isFeatured)
  ? requestedSource
  : 'archive'
const backLink = projectSources.get(source)
const study = project && caseStudies[project.id]
const media = project && projectMedia[project.id]
const projectOrder = source === 'featured'
  ? featuredProjects
  : archiveProjectOrder.filter(item => source !== 'archive' || archiveCategory === 'All' || archiveCategory === item.category)
const index = projectOrder.indexOf(project)
const next = projectOrder.length > 1 ? projectOrder[(index + 1) % projectOrder.length] : null

if (project) document.title = `${project.name} | Reymark De Castro`

function CaseStudy() {
  const mobileGallery = media?.mobileGallery

  return (
    <main className="case-study" data-project={project.id}>
      <div className="case-study__opening" data-project-source={source}>
        <header className="case-study__header">
          <nav aria-label="Project navigation">
            <a href={backLink.href}>← {backLink.text}</a>
          </nav>
          <h1>{project.name}</h1>
          <p>{project.summary}</p>
          <dl className="case-study__facts">
            <div><dt>Project type</dt><dd>{study.type}</dd></div>
            <div><dt>Focus</dt><dd>{study.focus}</dd></div>
          </dl>
        </header>

        <section className="case-study__cover" aria-label="Project preview">
          <div className="case-study__cover-inner">
            <p>{study.headline}</p>
            {media?.cover && <ProjectScreenshot image={media.cover} priority />}
          </div>
        </section>
      </div>

      <div className="case-study__body">
        <section className="case-study__block case-study__split">
          <h2>Why this project exists</h2>
          <p>{study.why}</p>
        </section>
        <section className="case-study__block">
          <h2>Built with</h2>
          <dl className="case-study__stack">
            {Object.entries(study.stack).map(([area, technologies]) => (
              <div key={area}>
                <dt>{area}</dt>
                <dd>{technologies.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="case-study__block">
          <h2>Making it work</h2>
          <p className="case-study__system-intro">{study.how}</p>
          <SystemDiagram system={study.system} flow={study.flow} />
        </section>
        <section className="case-study__block">
          <h2>What it does</h2>
          <ol className="case-study__features">
            {study.features.map(([heading, description]) => (
              <li key={heading}><h3>{heading}</h3><p>{description}</p></li>
            ))}
          </ol>
        </section>
        <section className="case-study__block">
          <div className="case-study__split">
            <h2>The reality</h2>
            <div>
              <p>{study.outcome}</p>
              {study.links?.length > 0 && (
                <ul className="case-study__links" aria-label="Project links">
                  {study.links.map(({ label, href }) => (
                    <li key={href}><a href={href}>{label} <span aria-hidden="true">↗</span></a></li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
        {(media?.gallery?.length > 0 || mobileGallery?.images?.length > 0) && (
          <section className="case-study__block case-study__evidence" aria-labelledby="project-evidence">
            <h2 id="project-evidence">Screens from the project</h2>
            {media?.gallery?.length > 0 && (
              <section className="case-study__browser" aria-labelledby="browser-screens">
                <h3 id="browser-screens">Browser views</h3>
                <div className="case-study__gallery">
                  {media.gallery.map(image => <ProjectScreenshot key={image.src} image={image} />)}
                </div>
              </section>
            )}
            {mobileGallery && (
              <section className="case-study__mobile" aria-labelledby={mobileGallery.id}>
                <h3 id={mobileGallery.id}>{mobileGallery.title}</h3>
                <div className="case-study__gallery">
                  {mobileGallery.images.map(image => <ProjectScreenshot key={image.src} image={image} />)}
                </div>
              </section>
            )}
          </section>
        )}
      </div>

      <footer className="case-study__next">
        <a href={next ? projectPath(next.id) : backLink.href}>
          {next
            ? <span><small>Next project</small><strong>{next.name}</strong></span>
            : <strong>{backLink.text}</strong>}
          <span aria-hidden="true">↗</span>
        </a>
      </footer>

    </main>
  )
}

function SystemDiagram({ system, flow }) {
  const stageCount = /** @type {import('react').CSSProperties & {'--system-stages': number}} */ ({ '--system-stages': system.stages.length })
  return (
    <figure className="case-study__system">
      <figcaption>{system.caption}</figcaption>
      <ol className="case-study__system-stages" role="list" style={stageCount}>
        {system.stages.map((stage, index) => (
          <li key={index}>
            <div className="case-study__system-components">
              {stage.components.map(component => (
                <div className="case-study__system-node" key={component.name}>
                  <strong>{component.name}</strong>
                  <span>{component.detail}</span>
                </div>
              ))}
            </div>
            {stage.connection && (
              <div className="case-study__system-connection">
                <span>{stage.connection}</span>
                <span className="case-study__connection-description">
                  {stage.direction === 'both' ? 'Two-way connection with ' : 'Connects to '}
                  {system.stages[index + 1].components.map(component => component.name).join(' and ')}.
                </span>
                <span className="case-study__system-arrow" data-direction={stage.direction} aria-hidden="true" />
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="case-study__workflow"><strong>Workflow</strong> {flow.join(' → ')}</p>
    </figure>
  )
}

function ProjectScreenshot({ image, priority = false }) {
  return (
    <figure className="case-study__screenshot">
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
      />
      <figcaption>{image.caption}</figcaption>
    </figure>
  )
}

function MissingProject() {
  return (
    <main className="case-study">
      <header className="case-study__header">
        <h1>Project not found</h1>
        <p><a href={backLink.href}>← {backLink.text}</a></p>
      </header>
    </main>
  )
}

const root = createRoot(document.getElementById('root'))
installProjectTransition()

flushSync(() => root.render(
  <StrictMode>
    {study ? <CaseStudy /> : <MissingProject />}
  </StrictMode>,
))
