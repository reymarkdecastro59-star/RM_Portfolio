import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { App } from './App.jsx'
import { consumeOpeningVisit } from './navigation/openingSession.js'
import { installProjectTransition } from './navigation/projectTransition.js'
import { initializePageVisit, pageVisit } from './navigation/pageVisit.js'
import './styles.css'

const root = createRoot(document.getElementById('root'))
initializePageVisit()
const playOpening = consumeOpeningVisit() && !pageVisit().section
installProjectTransition()

// The returning paper target must exist before the browser captures its first frame.
flushSync(() => root.render(
  <StrictMode>
    <App playOpening={playOpening} />
  </StrictMode>,
))
