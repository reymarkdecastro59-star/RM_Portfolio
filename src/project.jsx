import { StrictMode, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { caseStudies } from './data/caseStudies.js'
import { projectMedia } from './data/projectMedia.js'
import { archiveHref, archiveProjectOrder, featuredProjects, projectHref, readArchiveCategory } from './data/featuredProjects.js'
import { installProjectTransition } from './navigation/projectTransition.js'
import './styles.css'
import './sections/case-study.css'

const params = new URLSearchParams(window.location.search)
const id = params.get('id')
const project = archiveProjectOrder.find(project => project.id === id)
const isFeatured = featuredProjects.includes(project)
const archiveCategory = readArchiveCategory(params)
const visibleInArchive = project && (archiveCategory === 'All' || project.category === archiveCategory)
const featuredReturn = isFeatured ? `?project=${project.id}` : ''
const projectSources = new Map([
  ['featured', { href: `./index.html${featuredReturn}#featured-projects`, text: 'Back to featured projects' }],
  ['archive', { href: archiveHref(archiveCategory, visibleInArchive ? project.id : undefined), text: 'Back to archive' }],
  ['research', { href: './research.html', text: 'Back to research' }],
])
const requestedSource = params.get('from')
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
  const previewDialog = useRef(null)
  const [preview, setPreview] = useState(null)

  function openScreenshot(image) {
    setPreview(image)
    previewDialog.current.showModal()
  }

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
          <p>{study.headline}</p>
          {media?.cover && <ProjectScreenshot image={media.cover} priority onOpen={openScreenshot} />}
        </section>
      </div>

      <div className="case-study__body">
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
        <section className="case-study__block case-study__split">
          <h2>Why this project exists</h2>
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
          {media?.gallery.length > 0 && (
            <div className="case-study__gallery">
              {media.gallery.map(image => <ProjectScreenshot key={image.src} image={image} onOpen={openScreenshot} />)}
            </div>
          )}
          {mobileGallery && (
            <section className="case-study__mobile" aria-labelledby={mobileGallery.id}>
              <h3 id={mobileGallery.id}>{mobileGallery.title}</h3>
              <div className="case-study__gallery">
                {mobileGallery.images.map(image => <ProjectScreenshot key={image.src} image={image} onOpen={openScreenshot} />)}
              </div>
            </section>
          )}
        </section>
      </div>

      <footer className="case-study__next">
        <a href={next ? projectHref(next.id, source, archiveCategory) : backLink.href}>
          {next
            ? <span><small>Next project</small><strong>{next.name}</strong></span>
            : <strong>{backLink.text}</strong>}
          <span aria-hidden="true">↗</span>
        </a>
      </footer>

      <dialog
        className="case-study__image-dialog"
        aria-label="Full-size project screenshot"
        ref={previewDialog}
        onClose={event => { if (!event.currentTarget.open) setPreview(null) }}
      >
        <header>
          {preview?.caption}
          <form method="dialog"><button type="submit">Close</button></form>
        </header>
        {preview && <img src={preview.src} width={preview.width} height={preview.height} alt={preview.alt} />}
      </dialog>
    </main>
  )
}

function ProjectScreenshot({ image, priority = false, onOpen }) {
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
      <figcaption>
        <span>{image.caption}</span>
        <button type="button" onClick={() => onOpen(image)} aria-label={`Enlarge screenshot: ${image.caption}`}>
          Enlarge screenshot
        </button>
      </figcaption>
    </figure>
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
installProjectTransition()

flushSync(() => root.render(
  <StrictMode>
    {study ? <CaseStudy /> : <MissingProject />}
  </StrictMode>,
))
