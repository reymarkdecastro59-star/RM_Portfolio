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
        <p className="intro__label">Personal Portfolio</p>
        <nav className="intro__nav" aria-label="Portfolio sections">
          <a className="intro__work" href="#featured-projects">Work</a>
          <a className="intro__contact" href="#contact">Contact</a>
        </nav>

        <h1 className="intro__title" id="intro-title">
          <span className="intro__ideas">Ideas</span>{' '}
          <em>into</em>{' '}
          <span className="intro__reality">Reality</span>
        </h1>

        <p className="intro__note">
          <span>01 - Introduction</span>
          <em>Curious by nature, driven by creation</em>
        </p>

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
          <span>4th Year BSCS Student - DLSL</span>
        </div>

        <a className="intro__explore" href="#about" onClick={onExplore}>
          Explore <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  )
}
