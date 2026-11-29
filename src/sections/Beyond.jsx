import './beyond.css'

export function Beyond() {
  return (
    <section className="beyond" id="beyond" aria-labelledby="beyond-title">
      <div className="beyond__inner">
        <header>
          <p className="beyond__label">05 — Education &amp; Achievements</p>
          <h2 className="beyond__title" id="beyond-title">Beyond <em>the code</em></h2>
        </header>
        <div className="beyond__content">
          <a className="beyond__research beyond__link" href="./research.html" aria-labelledby="beyond-research-title">
            <div className="beyond__image-area" aria-hidden="true" />
            <h3 id="beyond-research-title">WCTP 2026</h3>
            <p>AI-Based Campaign Intelligence for Philippine Smishing</p>
            <span className="beyond__arrow" aria-hidden="true">↗</span>
          </a>
          <div className="beyond__index">
            <a className="beyond__entry beyond__link" href="./education.html" aria-labelledby="beyond-education-title">
              <p className="beyond__label">Education</p>
              <h3 id="beyond-education-title">De La Salle Lipa</h3>
              <p>Bachelor of Science in Computer Science</p>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </a>
            <a className="beyond__entry beyond__link" href="./courses.html" aria-labelledby="beyond-courses-title">
              <h3 id="beyond-courses-title">Certifications &amp; Courses</h3>
              <span className="beyond__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
