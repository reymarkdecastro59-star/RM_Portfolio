import { useLayoutEffect, useRef, useState } from 'react'
import { AboutCardDialog } from './AboutCardDialog.jsx'
import './about.css'

const pieces = [
  {
    label: 'What moves me',
    mark: '✦',
    text: "There's always something worth working toward, whether it's a new idea, a challenging project, or a bigger opportunity. The possibility of discovering what I'm capable of keeps me moving forward.",
  },
  {
    label: 'How I think',
    mark: '?',
    tone: 'burgundy',
    text: 'Curiosity often starts with a simple question: why? Rather than settling for a quick fix, I prefer understanding the problem itself, looking at it from different angles, and exploring what could be done differently.',
  },
  {
    label: 'Who I am',
    mark: '{ }',
    text: 'An aspiring software developer currently in my fourth year of Computer Science at De La Salle Lipa. Most of my experience revolves around backend and full-stack development, with a growing interest in AI and machine learning. I enjoy working across these areas and expanding my knowledge beyond a single discipline.',
  },
]

export function About() {
  const [openCard, setOpenCard] = useState(null)
  const cardRefs = useRef([])
  const returnFocusRef = useRef(null)

  useLayoutEffect(() => {
    if (!openCard && returnFocusRef.current) {
      returnFocusRef.current.focus({ preventScroll: true })
      returnFocusRef.current = null
    }
  }, [openCard])

  function openPiece(index, trigger) {
    setOpenCard({ index, trigger, source: cardRefs.current[index] })
  }

  function closePiece() {
    returnFocusRef.current = openCard.trigger
    setOpenCard(null)
  }

  function navigatePiece(step) {
    const index = openCard.index + step
    setOpenCard({ ...openCard, index, source: cardRefs.current[index] })
  }

  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <p className="about__label">02 - About Me</p>
      <h2 className="about__title" id="about-title" tabIndex={-1}>
        <span className="about__inside">Inside</span>{' '}
        <span className="about__my-head">My Head</span>
      </h2>
      <p className="about__tagline">Where My Thoughts Take Shape</p>

      <div className="about__pieces">
        {pieces.map(({ label, mark, tone }, index) => (
          <div className="about__piece" key={label}>
            <button
              className="about__card"
              type="button"
              ref={element => { cardRefs.current[index] = element }}
              aria-haspopup="dialog"
              data-tone={tone}
              data-expanded-paper={openCard?.index === index ? '' : undefined}
              onClick={(event) => openPiece(index, event.currentTarget)}
            >
              <span className="about__card-number" aria-hidden="true">0{index + 1}</span>
              <span className="about__card-open" aria-hidden="true">+</span>
              <span className="about__card-label">{label}</span>
              <span className="about__card-mark" aria-hidden="true">{mark}</span>
            </button>
          </div>
        ))}
        <div className="about__feedback">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={(event) => openPiece(0, event.currentTarget)}
          >
            Click a piece to explore
          </button>
        </div>
      </div>
      {openCard && (
        <AboutCardDialog
          piece={pieces[openCard.index]}
          index={openCard.index}
          source={openCard.source}
          onClose={closePiece}
          count={pieces.length}
          onNavigate={navigatePiece}
        />
      )}
    </section>
  )
}
