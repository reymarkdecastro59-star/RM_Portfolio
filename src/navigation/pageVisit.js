import { archiveCategories, archiveProjectOrder } from '../data/featuredProjects.js'
import { pageFromPath, pagePaths, projectIdFromPath, projectPath } from './siteRoutes.js'

const storageKey = 'portfolio-page-visit'
const achievements = ['research', 'education', 'courses']
const projectIds = archiveProjectOrder.map(({ id }) => id)
const projectSources = { portfolio: 'featured', archive: 'archive', research: 'research' }
const validSource = source => Object.values(projectSources).includes(source)

function referrerPage() {
  if (!document.referrer) return null
  const url = new URL(document.referrer)
  return url.origin === location.origin ? url : null
}

function homeVisit(page, id) {
  if (page === 'archive') return { section: 'featured-projects', source: 'archive' }
  if (page === 'project') return { section: 'featured-projects', project: id }
  if (achievements.includes(page)) return { section: 'beyond', achievement: page }
}

function referrerVisit(page, url) {
  const referrer = referrerPage()
  if (!referrer) return
  const from = pageFromPath(referrer.pathname)
  const project = projectIdFromPath(referrer.pathname)
  if (page === 'project' && projectSources[from]) return { source: projectSources[from] }
  if (page === 'portfolio' && !url.hash) return homeVisit(from, project)
  if (page === 'archive' && project) return { project }
}

function pendingVisit(path) {
  try {
    const visit = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    sessionStorage.removeItem(storageKey)
    return visit?.path === path && Date.now() - visit.time < 30000 ? visit.context : undefined
  } catch {
    return undefined
  }
}

function previousLinks(url, page) {
  const params = url.searchParams
  const source = params.get('from')
  const category = archiveCategories.find(item => item.toLowerCase() === params.get('category'))
  const row = url.hash.startsWith('#archive-title-') ? url.hash.slice('#archive-title-'.length) : null
  const project = params.get('project') ?? row
  const achievement = params.get('achievement')
  if (page === 'project' && (validSource(source) || category)) return { source, category }
  if (page === 'archive' && (category || projectIds.includes(project))) return { category, project }
  if (page === 'portfolio') {
    if (url.hash === '#beyond' && achievements.includes(achievement)) return { section: 'beyond', achievement }
    if (url.hash === '#featured-projects' && (source === 'archive' || projectIds.includes(project))) return { section: 'featured-projects', source, project }
  }
}

export function initializePageVisit() {
  const url = new URL(location.href)
  const page = pageFromPath(url.pathname)
  const id = projectIdFromPath(url.pathname) ?? url.searchParams.get('id')
  const legacy = previousLinks(url, page)
  const pending = pendingVisit(url.pathname)
  const context = history.state?.portfolioVisit ?? pending ?? legacy ?? referrerVisit(page, url) ?? {}

  if (page === 'project' && projectIds.includes(id)) {
    url.pathname = projectPath(id)
    url.searchParams.delete('id')
    url.searchParams.delete('from')
    url.searchParams.delete('category')
  }
  if (page === 'archive') {
    url.searchParams.delete('category')
    if (url.hash.startsWith('#archive-title-')) url.hash = ''
  }
  if (page === 'portfolio' && legacy?.section) {
    url.hash = ''
    for (const key of ['project', 'achievement']) url.searchParams.delete(key)
    if (url.searchParams.get('from') === 'archive') url.searchParams.delete('from')
  }

  if (url.href !== location.href || Object.keys(context).length) {
    history.replaceState({ ...history.state, portfolioVisit: context }, '', url)
  }
  return id
}

export function pageVisit() {
  return history.state?.portfolioVisit ?? {}
}

export function updatePageVisit(context) {
  history.replaceState({ ...history.state, portfolioVisit: { ...pageVisit(), ...context } }, '')
}

export function capturePageVisit(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target instanceof Element && event.target.closest('a[href]')
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download')) return

  const destination = new URL(link.href)
  const path = destination.pathname
  if (destination.origin !== location.origin || path === location.pathname) return
  const next = pageFromPath(path)
  const current = pageFromPath(location.pathname)
  const visit = pageVisit()
  const id = projectIdFromPath(location.pathname)
  let context
  if (next === 'project') {
    const destinationId = projectIdFromPath(path)
    if (current === 'archive' && projectIds.includes(destinationId)) {
      // The archive entry is also the destination of native browser Back.
      updatePageVisit({ project: destinationId })
    }
    const source = current === 'project' ? visit.source : projectSources[current]
    context = { source, category: visit.category }
  } else if (next === 'archive' && current === 'project') {
    context = { category: visit.category, project: id }
  } else if (path === pagePaths.portfolio) {
    context = homeVisit(current, id)
  }
  if (!context || !Object.keys(context).length) return
  // The next document consumes this once. History state owns reloads and browser Back afterward.
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ path, context, time: Date.now() }))
  } catch {
    // A storage-disabled browser can still follow the real destination link.
  }
}
