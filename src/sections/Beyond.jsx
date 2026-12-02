import { useEffect, useRef } from 'react'
import wctpTeam from '../assets/wctp-2026-team.webp'
import wctpTeamCompact from '../assets/wctp-2026-team-600.webp'
import { restoreReturnFocus } from '../navigation/restoreReturnFocus.js'
import { pageVisit } from '../navigation/pageVisit.js'
import { pagePaths } from '../navigation/siteRoutes.js'
import './beyond.css'

export function Beyond() {
  const sectionRef = useRef(null)

  useEffect(() => {
    if (pageVisit().section !== 'beyond') return

    const destination = pageVisit().achievement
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
          <a className="beyond__research beyond__link" href={pagePaths.research} data-achievement-link="research">
            <img className="beyond__research-cover" src={wctpTeam} srcSet={`${wctpTeamCompact} 600w, ${wctpTeam} 1100w`} sizes="(max-width: 768px) 90vw, (max-width: 1504px) 52vw, 790px" width="1100" height="683" alt="" loading="lazy" decoding="async" />
            <div className="beyond__research-caption">
              <p className="beyond__label">Research &amp; Conference</p>
              <h3>WCTP 2026</h3>
              <p>AI-Based Campaign Intelligence for Philippine Smishing</p>
              <span className="beyond__read">Read the research <span aria-hidden="true">↗</span></span>
            </div>
          </a>
          <div className="beyond__index">
            <a className="beyond__entry beyond__link" href={pagePaths.education} data-achievement-link="education">
              <p className="beyond__label">Education</p>
              <h3>De La Salle Lipa</h3>
              <p>Bachelor of Science in Computer Science</p>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </a>
            <a className="beyond__entry beyond__link" href={pagePaths.courses} data-achievement-link="courses">
              <p className="beyond__label">Technical training</p>
              <h3>Course Certificates</h3>
              <p>Completed DataCamp courses and tracks</p>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
