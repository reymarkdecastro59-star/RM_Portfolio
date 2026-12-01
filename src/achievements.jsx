import { StrictMode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import wctpReymark from './assets/wctp-2026-reymark.webp'
import wctpTeam from './assets/wctp-2026-team.webp'
import wctpCertificate from './assets/wctp-2026-certificate.webp'
import campus from './assets/dlsl-campus.webp'
import { projectHref } from './data/featuredProjects.js'
import { Credentials } from './sections/Credentials.jsx'
import './styles.css'
import { installProjectTransition } from './navigation/projectTransition.js'
import './sections/achievement-pages.css'
import './sections/education.css'

const conferenceHref = 'https://www.lambda.cs.titech.ac.jp/wctp/wctp2026/'
const programHref = 'https://www.dlsl.edu.ph/page/our-programs/colleges/information-technology-and-engineering?currentTab=1'
const returnToBeyond = `./index.html?achievement=${document.documentElement.dataset.achievement}#beyond`

function AchievementPage({ kind, title, subtitle, children }) {
  const education = kind === 'Education'
  return (
    <main className={education ? "achievement achievement--education" : "achievement"}>
      <header className="achievement__header achievement__rail">
        <nav className="achievement__nav" aria-label="Achievement navigation">
          <a href={returnToBeyond}><span aria-hidden="true">←</span> Back to achievements</a>
          <span>{kind}</span>
        </nav>
        <h1 className={education ? "education__title" : undefined}>{title}</h1>
        {subtitle && <p className="achievement__subtitle">{subtitle}</p>}
      </header>
      {children}
    </main>
  )
}

function Research() {
  return (
    <AchievementPage kind="Research" title="WCTP 2026" subtitle="Workshop on Computation: Theory and Practice">
      <div className="achievement__band">
        <div className="achievement__rail achievement__photos">
          <figure className="achievement__photo">
            <img src={wctpReymark} width="1020" height="700" alt="Reymark beside the WCTP 2026 workshop sign" />
          </figure>
          <figure className="achievement__photo">
            <img src={wctpTeam} width="1100" height="683" alt="The research team together at WCTP 2026" />
          </figure>
          <figure className="achievement__photo achievement__photo--certificate">
            <img src={wctpCertificate} width="1320" height="880" alt="WCTP 2026 certificate of participation awarded to Reymark De Castro" />
          </figure>
        </div>
      </div>
      <section className="achievement__body achievement__rail" aria-labelledby="research-title">
        <p className="achievement__eyebrow">The research paper</p>
        <h2 id="research-title">AI-Based Campaign Intelligence for Philippine Smishing</h2>
        <p className="achievement__fact">November 25–27, 2026 · De La Salle Lipa</p>
        <div className="achievement__summary">
          <h3>Research summary</h3>
          <p>This research explores how related scam text messages can be grouped into campaigns. It builds on the BantAI thesis, which studies how text classification can help Filipino mobile users identify suspicious SMS messages.</p>
        </div>
        <div className="achievement__actions">
          <a href={conferenceHref}>Conference details <span aria-hidden="true">↗</span></a>
          <a href={projectHref('bantai', 'research')}>View BantAI Project <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </AchievementPage>
  )
}

function Education() {
  return (
    <AchievementPage kind="Education" title={<><em>The</em>{' '}<span>Foundation</span></>}>
      <div className="achievement__band">
        <div className="achievement__rail achievement__university">
          <figure className="achievement__photo">
            <img src={campus} width="960" height="506" alt="De La Salle Lipa campus entrance and DLSL sign" />
          </figure>
          <div className="education__university-name">
            <p>University</p>
            <h2><span>De La Salle</span>{' '}<span>Lipa</span></h2>
            <p>Lipa City, Philippines</p>
          </div>
        </div>
      </div>
      <section className="achievement__body achievement__rail" aria-labelledby="degree-title">
        <p className="achievement__eyebrow">Degree program</p>
        <h2 id="degree-title">Bachelor of Science in Computer Science</h2>
        <p className="achievement__fact">College of Information Technology and Engineering</p>
        <div className="achievement__actions">
          <a href={programHref}>View program <span aria-hidden="true">↗</span></a>
        </div>
      </section>
    </AchievementPage>
  )
}

function Courses() {
  return (
    <AchievementPage kind="Course Certificates" title="Still Learning" subtitle="Learning Doesn’t End">
      <Credentials />
    </AchievementPage>
  )
}

const pages = { research: Research, education: Education, courses: Courses }
const Page = pages[document.documentElement.dataset.achievement]

installProjectTransition()
const root = createRoot(document.getElementById('root'))
flushSync(() => root.render(<StrictMode><Page /></StrictMode>))
