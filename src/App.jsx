import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Beyond } from './sections/Beyond.jsx'
import { Contact } from './sections/Contact.jsx'
import { IntroAboutTransition } from './sections/IntroAboutTransition.jsx'
import { Projects } from './sections/Projects.jsx'
import { TechStack } from './sections/TechStack.jsx'
import { addEditorialMotion } from './sections/editorialMotion.js'
import { followSectionLink, syncSectionLocation } from './navigation/sectionLocation.js'
import { navigationType } from './navigation/openingSession.js'
import { pageVisit } from './navigation/pageVisit.js'

export function App({ playOpening }) {
  const mainRef = useRef(null)

  useLayoutEffect(() => {
    const disposeMotion = addEditorialMotion(mainRef.current)
    if (window.location.hash === '#top') {
      window.history.replaceState(window.history.state, '', '#intro')
    }
    const section = window.location.hash.slice(1) || pageVisit().section
    // About's bookmark is owned by its pinned timeline.
    if (section !== 'about' && navigationType() !== 'back_forward') {
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
    }
    const locationSync = syncSectionLocation(mainRef.current)
    ScrollTrigger.addEventListener('refresh', locationSync.refresh)
    return () => {
      ScrollTrigger.removeEventListener('refresh', locationSync.refresh)
      locationSync.dispose()
      disposeMotion()
    }
  }, [])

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
