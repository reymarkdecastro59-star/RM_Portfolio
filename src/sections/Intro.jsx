import { useCallback, useState } from 'react'
import portrait from '../assets/reymark-intro-suit.webp'
import compactPortrait from '../assets/reymark-intro-suit-480.webp'
import { IntroOpening } from './IntroOpening.jsx'
import './intro.css'

export function Intro({ onExplore, onPrepareOpening, playOpening }) {
  const [opening, setOpening] = useState(playOpening)
  const [prioritizePortrait] = useState(() => !location.hash || ['#intro', '#top', '#intro-title'].includes(location.hash))
  const finishOpening = useCallback(() => {
    setOpening(false)
    onPrepareOpening()
  }, [onPrepareOpening])

  return (
    <section className={opening ? 'intro intro--opening' : 'intro'} aria-labelledby="intro-title">
      <div className="intro__crest" aria-hidden="true" />
      {opening && <IntroOpening onPrepare={onPrepareOpening} onFinish={finishOpening} />}
      <div className="intro__foreground">
        <header className="intro__masthead">
          <p className="intro__note">
            <span className="intro__note-label">01 — Introduction</span>
            <em><span>Curious by nature.</span>{' '}<span>Driven by creation.</span></em>
          </p>
          {!opening && (
            <a className="intro__contact" href="#contact" data-section-turn="forward">Contact</a>
          )}
        </header>

        <h1 className="intro__title" id="intro-title">
          <span className="intro__ideas">Ideas</span>{' '}
          <em>into</em>{' '}
          <span className="intro__reality">Reality</span>
        </h1>

        <img
          className="intro__portrait"
          src={portrait}
          srcSet={`${compactPortrait} 480w, ${portrait} 864w`}
          sizes="(max-width: 480px) 35vh, (max-width: 768px) 41vh, min(51vh, 39vw)"
          width="864"
          height="1370"
          alt="Reymark De Castro in a suit and tie"
          loading={prioritizePortrait ? 'eager' : 'lazy'}
          fetchPriority={prioritizePortrait ? 'high' : undefined}
        />

        <div className="intro__nameplate">
          <span>Introducing / 001</span>
          <strong>Reymark De Castro</strong>
          <span>Aspiring Software Developer</span>
        </div>

        {!opening && (
          <a className="intro__explore" href="#about" onClick={onExplore}>
            <span className="intro__explore-label">
              <span>Scroll to</span>{' '}<em>Explore</em>
            </span>
            <span className="intro__explore-arrow" aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </section>
  )
}
