import { useLayoutEffect, useRef } from 'react'
import { Beyond } from './sections/Beyond.jsx'
import { Contact } from './sections/Contact.jsx'
import { IntroAboutTransition } from './sections/IntroAboutTransition.jsx'
import { Projects } from './sections/Projects.jsx'
import { TechStack } from './sections/TechStack.jsx'
import { addEditorialMotion } from './sections/editorialMotion.js'

export function App({ playOpening }) {
  const mainRef = useRef(null)

  useLayoutEffect(() => {
    const disposeMotion = addEditorialMotion(mainRef.current)
    const section = window.location.hash.slice(1)
    // About's bookmark is owned by its pinned timeline.
    if (section !== 'about' && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
      document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
    }
    return disposeMotion
  }, [])

  return (
    <main id="top" ref={mainRef}>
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
