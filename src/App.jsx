import { Contact } from './sections/Contact.jsx'
import { IntroAboutTransition } from './sections/IntroAboutTransition.jsx'

export function App({ playOpening }) {
  return (
    <main id="top">
      <IntroAboutTransition playOpening={playOpening} />
      <Contact />
    </main>
  )
}
