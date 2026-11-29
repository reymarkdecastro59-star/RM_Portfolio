import { useCallback, useState } from 'react'
import portrait from '../assets/reymark-portrait.webp'
import compactPortrait from '../assets/reymark-portrait-540.webp'
import { IntroOpening } from './IntroOpening.jsx'
import './intro.css'

export function Intro({ onExplore, playOpening }) {
  const [opening, setOpening] = useState(playOpening)
  const finishOpening = useCallback(() => setOpening(false), [])

  return (
    <section className={opening ? 'intro intro--opening' : 'intro'} aria-labelledby="intro-title">
      {opening && <IntroOpening onFinish={finishOpening} />}
      <div className="intro__foreground">
        <p className="intro__label">Personal Portfolio</p>
        <a className="intro__contact" href="#contact">Contact</a>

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
          srcSet={`${compactPortrait} 540w, ${portrait} 872w`}
          sizes="(max-width: 480px) 59dvh, (max-width: 768px) 64dvh, 82dvh"
          width="872"
          height="1548"
          alt="Portrait of Reymark De Castro"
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
