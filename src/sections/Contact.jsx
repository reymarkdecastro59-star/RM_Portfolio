import './contact.css'

const contactEmail = 'reymarkdecastro59@gmail.com'
const gmailComposeHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`
const copyrightYear = new Date().getFullYear()

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <header className="contact__hero">
        <div className="contact__surface contact__surface--cream" aria-hidden="true" />
        <div className="contact__surface contact__surface--ink" aria-hidden="true" />
        <div className="contact__rail">
          <div className="contact__signoff">
            <p className="contact__label">06 — Contact</p>
            <h2 className="contact__title" id="contact-title">
              Until <span>next <em>time</em></span>
            </h2>
          </div>
        </div>
      </header>

      <div className="contact__panel">
        <div className="contact__details contact__rail">
          <div>
            <h3>Have something in mind?</h3>
            <p>For project inquiries and collaborations.</p>
            <a className="contact__cta" href={gmailComposeHref}>
              Email me in Gmail <span aria-hidden="true">↗</span>
            </a>
            <div className="contact__email-address">{contactEmail}</div>
          </div>
          <div className="contact__navigation">
            <nav className="contact__links" aria-label="Profiles and CV">
              <a href="https://github.com/reymarkdecastro59-star">
                GitHub <span aria-hidden="true">↗</span>
              </a>
              <a href="https://www.linkedin.com/in/reymark-de-castro-459598389/">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <a href={`${import.meta.env.BASE_URL}reymark-de-castro-cv.pdf`}>
                CV (PDF) <span aria-hidden="true">↗</span>
              </a>
            </nav>
            <nav className="contact__index" aria-label="Portfolio sections">
              <a href="#featured-projects">Featured projects <span aria-hidden="true">↗</span></a>
              <a href="#beyond">Beyond the code <span aria-hidden="true">↗</span></a>
            </nav>
          </div>
        </div>

        <footer className="contact__footer">
          <div className="contact__footer-inner contact__rail">
            <small>© {copyrightYear} Reymark De Castro</small>
            <a href="#intro" data-section-turn="back">Back to intro <span aria-hidden="true">↑</span></a>
          </div>
        </footer>
      </div>
    </section>
  )
}
