import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Beyond } from './sections/Beyond.jsx'
import { Contact } from './sections/Contact.jsx'
import { IntroAboutTransition } from './sections/IntroAboutTransition.jsx'
import { Projects } from './sections/Projects.jsx'
import { TechStack } from './sections/TechStack.jsx'
import { addEditorialMotion } from './sections/editorialMotion.js'
import { editorialSectionIds, followSectionLink, syncSectionLocation } from './navigation/sectionLocation.js'
import { navigationType } from './navigation/openingSession.js'
import { pageVisit } from './navigation/pageVisit.js'

export function App({ playOpening }) {
  const mainRef = useRef(null)

  useLayoutEffect(() => {
    const main = mainRef.current
    let disposeMotion
    let upcomingSections

    if (playOpening) {
      // Start the offscreen scenes as they approach, after the opening's first paint.
      upcomingSections = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        upcomingSections.disconnect()
        disposeMotion = addEditorialMotion(main)
      }, { rootMargin: `${Math.round(window.innerHeight * 0.5)}px 0px` })
      for (const id of editorialSectionIds) {
        upcomingSections.observe(document.getElementById(id))
      }
    } else {
      disposeMotion = addEditorialMotion(main)
    }
    if (window.location.hash === '#top') {
      window.history.replaceState(window.history.state, '', '#intro')
    }
    const section = window.location.hash.slice(1) || pageVisit().section
    // About's bookmark is owned by its pinned timeline.
    if (section !== 'about' && navigationType() !== 'back_forward') {
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
    }
    const locationSync = syncSectionLocation(main)
    ScrollTrigger.addEventListener('refresh', locationSync.refresh)
    return () => {
      ScrollTrigger.removeEventListener('refresh', locationSync.refresh)
      locationSync.dispose()
      upcomingSections?.disconnect()
      disposeMotion?.()
    }
  }, [playOpening])

  return (
    <main id="intro" ref={mainRef} tabIndex={-1} onClick={followSectionLink}>
      <IntroAboutTransition playOpening={playOpening} />
      <Projects />
      <div className="editorial-field">
        <TechStack />
        <Beyond />
      </div>
      <Contact />
    </main>
  )
}
