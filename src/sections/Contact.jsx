import './contact.css'

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <header className="contact__hero contact__rail">
        <p className="contact__label">06 — Contact</p>
        <h2 className="contact__title" id="contact-title">
          Until <span>next <em>time</em></span>
        </h2>
      </header>

      <div className="contact__panel">
        <div className="contact__details contact__rail">
          <div>
            <h3>Have something in mind?</h3>
            <p>For project inquiries and collaborations.</p>
            <nav className="contact__links" aria-label="Profiles and CV">
              <a className="contact__cta" href={`${import.meta.env.BASE_URL}reymark-de-castro-cv.pdf`}>
                View CV (PDF) <span aria-hidden="true">↗</span>
              </a>
              <a className="contact__cta contact__cta--profile" href="https://www.linkedin.com/in/reymark-de-castro-459598389/">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a className="contact__cta contact__cta--profile" href="https://github.com/reymarkdecastro59-star">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </nav>
          </div>
          <nav className="contact__index" aria-label="Portfolio sections">
            <a href="#featured-projects">Featured projects <span aria-hidden="true">↗</span></a>
            <a href="#beyond">Beyond the code <span aria-hidden="true">↗</span></a>
          </nav>
        </div>

        <footer className="contact__footer">
          <div className="contact__footer-inner contact__rail">
            <small>© {new Date().getFullYear()} Reymark De Castro</small>
            <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
          </div>
        </footer>
      </div>
    </section>
  )
}
