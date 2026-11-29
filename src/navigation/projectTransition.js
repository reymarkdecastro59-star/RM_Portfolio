export function installProjectTransition(page) {
  window.addEventListener('pageswap', event => {
    const transition = event.viewTransition
    const destination = event.activation?.entry?.url
    if (!transition || !destination) return

    const url = new URL(destination)
    const opensProject = url.pathname.endsWith('/project.html')
    const opensArchive = url.pathname.endsWith('/archive.html')

    // The home page only shares snapshots with the Archive and featured case studies.
    if (page === 'project' || (page === 'archive' && opensProject)
      || (page === 'portfolio' && !opensArchive && !opensProject)) {
      transition.ready.catch(() => {})
      transition.skipTransition()
      return
    }

    if (page !== 'portfolio' || !opensProject) return

    const id = url.searchParams.get('id')
    const card = [...document.querySelectorAll('[data-project-card]')]
      .find(candidate => candidate.dataset.projectCard === id)

    if (!card || url.searchParams.get('from') !== 'featured') {
      transition.skipTransition()
      return
    }

    // Capture the chosen card separately and keep the Archive button with the backdrop.
    card.style.viewTransitionName = 'featured-project-paper'
    document.documentElement.classList.add('opening-featured-project')

    function clearCapture() {
      card.style.removeProperty('view-transition-name')
      document.documentElement.classList.remove('opening-featured-project')
    }

    transition.finished.then(clearCapture, clearCapture)
  })
}
