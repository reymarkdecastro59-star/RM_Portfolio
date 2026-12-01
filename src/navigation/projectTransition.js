function pageOf(url) {
  const name = url.pathname.split('/').pop()
  if (!name || name === 'index.html') return 'portfolio'
  return name.replace(/\.html$/, '')
}

const pages = new Set(['portfolio', 'archive', 'project', 'education', 'research', 'courses'])
let activeTurn

function isFeaturedReturn(project, destination, historyTraversal) {
  return pageOf(project) === 'project' && project.searchParams.get('from') === 'featured'
    && pageOf(destination) === 'portfolio'
    && (destination.hash === '#featured-projects' || historyTraversal)
}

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
  const card = [...document.querySelectorAll('[data-project-card]')]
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
    const from = pageOf(source)
    const to = pageOf(destination)
    if (!pages.has(from) || !pages.has(to)) return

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

    if (from === 'portfolio' && to === 'project' && destination.searchParams.get('from') === 'featured') {
      if (entering || captureFeaturedCard(transition, destination.searchParams.get('id'), 'opening-featured-project')) return
    }

    if (isFeaturedReturn(source, destination, history)) {
      const id = destination.searchParams.get('project') ?? source.searchParams.get('id')
      if (!entering && document.querySelector('.case-study__opening')?.getBoundingClientRect().bottom > 0) return
      if (entering && captureFeaturedCard(transition, id, 'returning-featured-project', !history)) return
    }

    if (entering && !history && to === 'portfolio' && destination.searchParams.get('achievement') === from) {
      const link = [...document.querySelectorAll('[data-achievement-link]')]
        .find(candidate => candidate.dataset.achievementLink === from)
      link?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }

    markTurn(transition, back)
  }

  window.addEventListener('pageswap', event => prepare(event.viewTransition, event.activation, false))
  window.addEventListener('pagereveal', event => prepare(event.viewTransition, window.navigation?.activation, true))
}
