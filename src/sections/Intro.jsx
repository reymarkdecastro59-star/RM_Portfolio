import { useCallback, useState } from 'react'
import portrait from '../assets/reymark-intro-suit.webp'
import compactPortrait from '../assets/reymark-intro-suit-480.webp'
import { IntroOpening } from './IntroOpening.jsx'
import './intro.css'

export function Intro({ onExplore, onWork, playOpening }) {
  const [opening, setOpening] = useState(playOpening)
  const finishOpening = useCallback(() => setOpening(false), [])

  return (
    <section className={opening ? 'intro intro--opening' : 'intro'} aria-labelledby="intro-title">
      {opening && <IntroOpening onFinish={finishOpening} />}
      <div className="intro__foreground">
        <p className="intro__label">Personal Portfolio</p>
        <nav className="intro__nav" aria-label="Portfolio sections">
          <a className="intro__work" href="#featured-projects" onClick={onWork}>Work</a>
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
          sizes="(max-width: 480px) 35dvh, (max-width: 768px) 41dvh, min(51dvh, 39vw)"
          width="864"
          height="1370"
          alt="Reymark De Castro in a suit and tie"
          fetchPriority="high"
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
