import { cancelSectionTurn, turnToSection } from './sectionTurn.js'

const workSection = 'featured-projects'
const introSection = 'intro'
export const editorialSectionIds = [workSection, 'tech-stack', 'beyond', 'contact']
const sectionIds = [...editorialSectionIds].reverse().concat('about')
export const horizontalAbout = 'horizontal-about'
export const interactiveAbout = 'interactive-about'

export function sectionReadingLine() {
  return window.innerHeight * 0.42
}

export function isSectionActivation(event) {
  return !event.defaultPrevented && event.button === 0
    && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

export function startSectionVisit(section, state = window.history.state) {
  const url = new URL(window.location.href)
  url.hash = ''
  window.history.pushState({ ...state, portfolioVisit: { section } }, '', url)
}

export function followSectionLink(event) {
  if (!isSectionActivation(event) || !(event.target instanceof Element)) return
  const link = /** @type {HTMLAnchorElement | null} */ (event.target.closest('a[href^="#"]'))
  if (!link) return
  const id = link.hash.slice(1)
  const section = document.getElementById(id)
  if (!section || (id !== introSection && !sectionIds.includes(id))) return

  event.preventDefault()
  const navigate = () => {
    startSectionVisit(id)
    section.scrollIntoView({ behavior: 'instant' })
    const destination = id === 'about' ? document.getElementById('about-title') : section
    destination.focus({ preventScroll: true })
  }

  const direction = link.dataset.sectionTurn
  if (direction) void turnToSection(direction, navigate)
  else {
    cancelSectionTurn()
    navigate()
  }
}

function sectionForHash(hash) {
  const id = hash.slice(1)
  if (id === 'projects' || id.startsWith('work-')) return workSection
  if (id === 'intro-title' || id === introSection) return introSection
  return sectionIds.includes(id) ? id : undefined
}

export function syncSectionLocation(main) {
  const sections = sectionIds.map(id => document.getElementById(id))
  const stage = main.querySelector('.intro-about')
  const pieces = stage.querySelector('.about__pieces')
  let frame = 0
  let lastUrl
  let lastSection
  let sectionTops
  let geometryDirty = true

  function sync() {
    frame = 0
    const y = window.scrollY
    const pinned = stage.classList.contains('intro-about--active')
    // Reuse document positions during scrolling to avoid forcing layout between GSAP writes.
    if (geometryDirty) {
      geometryDirty = false
      sectionTops = sections.map(section => (
        section.id === 'about' && pinned ? 0 : section.getBoundingClientRect().top + y
      ))
    }
    const readingLine = y + sectionReadingLine()
    const active = sections.find((section, index) => {
      if (section.id === 'about' && pinned) return !section.inert
      return sectionTops[index] <= readingLine
    })?.id ?? introSection

    const { href, hash } = window.location
    const linked = sectionForHash(hash)
    const aboutFrame = active === 'about' ? (pieces.inert ? horizontalAbout : interactiveAbout) : undefined
    let state = window.history.state
    const frameChanged = aboutFrame !== state?.portfolioAboutFrame
    const staleVisit = state?.portfolioVisit?.section && state.portfolioVisit.section !== active
    if (href === lastUrl && active === lastSection && !frameChanged && !staleVisit) return
    lastUrl = href
    lastSection = active

    const url = new URL(href)
    if (url.pathname.endsWith('/index.html')) url.pathname = url.pathname.slice(0, -'index.html'.length)
    if (linked && linked !== active) url.hash = ''

    if (active !== workSection) {
      if (url.searchParams.has('project')) url.searchParams.delete('project')
      if (url.searchParams.get('from') === 'archive') url.searchParams.delete('from')
    }
    if (active !== 'beyond' && url.searchParams.has('achievement')) url.searchParams.delete('achievement')
    if (url.href === href && !frameChanged && !staleVisit) return

    if (frameChanged || staleVisit) {
      state = { ...state }
      if (staleVisit) delete state.portfolioVisit
      if (aboutFrame) state.portfolioAboutFrame = aboutFrame
      else delete state.portfolioAboutFrame
    }
    window.history.replaceState(state, '', url)
    lastUrl = url.href
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(sync)
  }

  function refresh() {
    geometryDirty = true
    schedule()
  }

  const sizes = new ResizeObserver(refresh)
  for (const element of [main, stage, ...sections]) sizes.observe(element)

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', refresh)
  window.addEventListener('pageshow', refresh)
  schedule()

  return {
    refresh,
    dispose() {
      sizes.disconnect()
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('pageshow', refresh)
    },
  }
}
