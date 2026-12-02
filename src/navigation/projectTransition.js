import { capturePageVisit, pageVisit } from './pageVisit.js'
import { pageFromPath, projectIdFromPath } from './siteRoutes.js'

let activeTurn

function markTurn(transition, reverse) {
  const root = document.documentElement
  activeTurn = transition
  root.dataset.routeTurn = reverse ? 'back' : 'forward'

  function clearTurn() {
    if (activeTurn !== transition) return
    delete root.dataset.routeTurn
    activeTurn = undefined
  }

  transition.ready.catch(() => {})
  transition.finished.then(clearTurn, clearTurn)
}

function captureFeaturedCard(transition, id, className, reveal = false) {
  const cards = /** @type {NodeListOf<HTMLAnchorElement>} */ (document.querySelectorAll('a[data-project-card]'))
  const card = [...cards]
    .find(candidate => candidate.dataset.projectCard === id)
  if (!card || card.closest('[inert]')) return false

  if (reveal) card.scrollIntoView({ block: 'center', behavior: 'instant' })
  const bounds = card.getBoundingClientRect()
  if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return false

  card.style.viewTransitionName = 'featured-project-paper'
  document.documentElement.classList.add(className)

  function clearCapture() {
    card.style.removeProperty('view-transition-name')
    document.documentElement.classList.remove(className)
  }

  transition.ready.catch(() => {})
  transition.finished.then(clearCapture, clearCapture)
  return true
}

export function installProjectTransition() {
  function prepare(transition, activation, entering) {
    if (!transition || !activation?.entry || !activation.from) return

    const source = new URL(activation.from.url)
    const destination = new URL(activation.entry.url)
    if (source.origin !== destination.origin) return
    const from = pageFromPath(source.pathname)
    const to = pageFromPath(destination.pathname)
    if (!from || !to) return
    const visit = pageVisit()

    delete document.documentElement.dataset.routeTurn
    const history = activation.navigationType === 'traverse'
    const back = history
      ? activation.entry.index < activation.from.index
      : to === 'portfolio' || to === 'archive' || (from === 'project' && to === 'research')

    if ((from === 'portfolio' && to === 'archive') || (from === 'archive' && to === 'portfolio')) {
      if (entering && !history && from === 'archive') {
        document.querySelector('.projects__archive-link')?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
      return
    }

    if (from === 'portfolio' && to === 'project' && (!entering || visit.source === 'featured')) {
      if (entering || captureFeaturedCard(transition, projectIdFromPath(destination.pathname), 'opening-featured-project')) return
    }

    if (from === 'project' && to === 'portfolio' && (entering ? visit.section === 'featured-projects' || history : visit.source === 'featured')) {
      const id = visit.project ?? projectIdFromPath(source.pathname)
      if (!entering && document.querySelector('.case-study__opening')?.getBoundingClientRect().bottom > 0) return
      if (entering && captureFeaturedCard(transition, id, 'returning-featured-project', !history)) return
    }

    if (entering && !history && to === 'portfolio' && visit.achievement === from) {
      const links = /** @type {NodeListOf<HTMLAnchorElement>} */ (document.querySelectorAll('a[data-achievement-link]'))
      const link = [...links]
        .find(candidate => candidate.dataset.achievementLink === from)
      link?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }

    markTurn(transition, back)
  }

  document.addEventListener('click', capturePageVisit)
  window.addEventListener('pageswap', event => prepare(event.viewTransition, event.activation, false))
  window.addEventListener('pagereveal', event => prepare(event.viewTransition, window.navigation?.activation, true))
}
