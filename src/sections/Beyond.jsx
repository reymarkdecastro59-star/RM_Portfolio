import { useEffect, useRef } from 'react'
import wctpTeam from '../assets/wctp-2026-team.webp'
import { restoreReturnFocus } from '../navigation/restoreReturnFocus.js'
import './beyond.css'

export function Beyond() {
  const sectionRef = useRef(null)

  useEffect(() => {
    if (window.location.hash !== '#beyond') return

    const destination = new URLSearchParams(window.location.search).get('achievement')
    const sourceLink = [...sectionRef.current.querySelectorAll('[data-achievement-link]')]
      .find(link => link.dataset.achievementLink === destination)
    return restoreReturnFocus(sourceLink)
  }, [])

  return (
    <section className="beyond" id="beyond" aria-labelledby="beyond-title" tabIndex={-1} ref={sectionRef}>
      <div className="beyond__inner">
        <header className="beyond__header">
          <p className="beyond__label">05 — Education &amp; Achievements</p>
          <h2 className="beyond__title" id="beyond-title" tabIndex={-1}>Beyond <em>the code</em></h2>
        </header>
        <div className="beyond__content">
          <a className="beyond__research beyond__link" href="./research.html" data-achievement-link="research" aria-labelledby="beyond-research-title">
            <img className="beyond__research-cover" src={wctpTeam} width="1100" height="683" alt="" loading="lazy" decoding="async" />
            <div className="beyond__research-caption">
              <p className="beyond__label">Research &amp; Conference</p>
              <h3 id="beyond-research-title">WCTP 2026</h3>
              <p>AI-Based Campaign Intelligence for Philippine Smishing</p>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </div>
          </a>
          <div className="beyond__index">
            <a className="beyond__entry beyond__link" href="./education.html" data-achievement-link="education" aria-labelledby="beyond-education-title">
              <p className="beyond__label">Education</p>
              <h3 id="beyond-education-title">De La Salle Lipa</h3>
              <p>Bachelor of Science in Computer Science</p>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </a>
            <a className="beyond__entry beyond__link" href="./courses.html" data-achievement-link="courses" aria-labelledby="beyond-courses-title">
              <p className="beyond__label">Technical training</p>
              <h3 id="beyond-courses-title">Course Certificates</h3>
              <p>Completed DataCamp courses and tracks</p>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
