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
    text: 'A Computer Science student at DLSL with an interest in turning ideas into working applications. For me, one of the most rewarding parts of development is seeing the different pieces of a project come together into something people can actually use.',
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
    setOpenCard({ index, trigger })
  }

  function closePiece() {
    returnFocusRef.current = openCard.trigger
    setOpenCard(null)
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
          source={cardRefs.current[openCard.index]}
          onClose={closePiece}
          count={pieces.length}
          onNavigate={(step) => setOpenCard(current => ({
            ...current,
            index: current.index + step,
          }))}
        />
      )}
    </section>
  )
}
