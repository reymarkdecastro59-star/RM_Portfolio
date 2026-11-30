function isFeaturedReturn(project, destination, historyTraversal) {
  return project.pathname.endsWith('/project.html')
    && project.searchParams.get('from') === 'featured'
    && (destination.pathname.endsWith('/index.html') || destination.pathname.endsWith('/'))
    && (destination.hash === '#featured-projects' || historyTraversal)
}

function skipTransition(transition) {
  transition.ready.catch(() => {})
  transition.skipTransition()
}

function captureFeaturedCard(transition, id, className) {
  const card = [...document.querySelectorAll('[data-project-card]')]
    .find(candidate => candidate.dataset.projectCard === id)
  if (!card || card.closest('[inert]')) {
    skipTransition(transition)
    return
  }

  card.style.viewTransitionName = 'featured-project-paper'
  document.documentElement.classList.add(className)

  function clearCapture() {
    card.style.removeProperty('view-transition-name')
    document.documentElement.classList.remove(className)
  }

  transition.ready.catch(() => {})
  transition.finished.then(clearCapture, clearCapture)
}

export function installProjectTransition(page) {
  window.addEventListener('pageswap', event => {
    const transition = event.viewTransition
    const destination = event.activation?.entry?.url
    if (!transition || !destination) return

    const url = new URL(destination)
    const opensProject = url.pathname.endsWith('/project.html')
    const opensArchive = url.pathname.endsWith('/archive.html')
    const featuredReturn = page === 'project'
      && isFeaturedReturn(new URL(location.href), url, event.activation.navigationType === 'traverse')
      && document.querySelector('.case-study__opening')?.getBoundingClientRect().bottom > 0

    if ((page === 'project' && !featuredReturn)
      || (page === 'archive' && opensProject)
      || (page === 'portfolio' && !opensArchive && !opensProject)) {
      skipTransition(transition)
      return
    }

    if (page !== 'portfolio' || !opensProject) return

    if (url.searchParams.get('from') !== 'featured') {
      skipTransition(transition)
      return
    }

    captureFeaturedCard(transition, url.searchParams.get('id'), 'opening-featured-project')
  })

  if (page === 'portfolio') {
    window.addEventListener('pagereveal', event => {
      const transition = event.viewTransition
      const activation = window.navigation?.activation
      if (!transition || !activation?.from) return
      const origin = new URL(activation.from.url)
      const destination = new URL(location.href)
      if (!isFeaturedReturn(origin, destination, activation.navigationType === 'traverse')) return

      const id = destination.searchParams.get('project') ?? origin.searchParams.get('id')
      captureFeaturedCard(transition, id, 'returning-featured-project')
    })
  }
}
