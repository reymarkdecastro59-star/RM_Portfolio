import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { caseStudies } from './data/caseStudies.js'
import { featuredProjects, projectHref } from './data/featuredProjects.js'
import { installProjectTransition } from './navigation/projectTransition.js'
import './styles.css'
import './sections/case-study.css'

const projectOrder = [...featuredProjects].reverse()
const params = new URLSearchParams(window.location.search)
const id = params.get('id')
const projectSources = new Map([
  ['featured', { href: './index.html#featured-projects', text: 'Back to featured projects' }],
  ['archive', { href: './archive.html', text: 'Back to archive' }],
  ['research', { href: './research.html', text: 'Back to research' }],
])
const requestedSource = params.get('from')
const source = projectSources.has(requestedSource) ? requestedSource : 'archive'
const backLink = projectSources.get(source)
const index = projectOrder.findIndex(project => project.id === id)
const project = projectOrder[index]
const study = project && caseStudies[project.id]
const next = projectOrder[(index + 1) % projectOrder.length]

if (project) document.title = `${project.name} | Reymark De Castro`

function CaseStudy() {
  return (
    <main className="case-study">
      <div className="case-study__opening" data-project-source={source}>
        <header className="case-study__header">
          <nav aria-label="Project navigation">
            <a href={backLink.href}>← {backLink.text}</a>
          </nav>
          <h1>{project.name}</h1>
          <p>{project.summary}</p>
        </header>

        <figure className={`case-study__cover${study.media ? ' case-study__cover--artwork' : ''}`}>
          {study.media && <img src={study.media.src} alt={study.media.alt} width="1920" height="1080" />}
          <p>{study.headline}</p>
          {study.media && <figcaption>{study.media.caption}</figcaption>}
        </figure>
      </div>

      <div className="case-study__body">
        <dl className="case-study__facts">
          <div><dt>Project type</dt><dd>{study.type}</dd></div>
          <div><dt>Focus</dt><dd>{study.focus}</dd></div>
        </dl>
        <section className="case-study__block">
          <h2>Built with</h2>
          <ul className="case-study__stack">
            {study.stack.map(technology => <li key={technology}>{technology}</li>)}
          </ul>
        </section>
        <section className="case-study__block case-study__split">
          <h2>Why I built it</h2>
          <p>{study.why}</p>
        </section>
        <section className="case-study__block">
          <h2>Making it work</h2>
          <ol className="case-study__flow">
            {study.flow.map(step => <li key={step}>{step}</li>)}
          </ol>
          <p>{study.how}</p>
        </section>
        <section className="case-study__block">
          <h2>What it does</h2>
          <ol className="case-study__features">
            {study.features.map(([heading, description]) => (
              <li key={heading}><h3>{heading}</h3><p>{description}</p></li>
            ))}
          </ol>
        </section>
        <section className="case-study__block case-study__split">
          <h2>The reality</h2>
          <p>{study.outcome}</p>
        </section>
      </div>

      <footer className="case-study__next">
        <a href={projectHref(next.id, source)}>
          <span><small>Next project</small><strong>{next.name}</strong></span>
          <span aria-hidden="true">↗</span>
        </a>
      </footer>
    </main>
  )
}

function MissingProject() {
  return (
    <main className="case-study case-study__header">
      <h1>Project not found</h1>
      <p><a href={backLink.href}>← {backLink.text}</a></p>
    </main>
  )
}

const root = createRoot(document.getElementById('root'))
installProjectTransition('project')

flushSync(() => root.render(
  <StrictMode>
    {study ? <CaseStudy /> : <MissingProject />}
  </StrictMode>,
))
