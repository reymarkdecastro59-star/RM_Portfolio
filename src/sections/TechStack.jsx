import { techStack } from '../data/techStack.js'
import './tech-stack.css'

export function TechStack() {
  return (
    <section className="tech-stack" id="tech-stack" aria-labelledby="tech-stack-title">
      <div className="tech-stack__inner">
        <header>
          <p className="tech-stack__label">04 — Tech Stack</p>
          <h2 className="tech-stack__title" id="tech-stack-title">My Stack</h2>
        </header>
        <div className="tech-stack__body">
          <span className="tech-stack__brace tech-stack__brace--start" aria-hidden="true">{'{'}</span>
          <div className="tech-stack__groups">
            {techStack.map(({ label, skills }) => (
              <div className="tech-stack__group" key={label}>
                <h3>{label}</h3>
                <ul>
                  {skills.map(skill => <li key={skill}>{skill}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <span className="tech-stack__brace tech-stack__brace--end" aria-hidden="true">{'}'}</span>
        </div>
      </div>
    </section>
  )
}
