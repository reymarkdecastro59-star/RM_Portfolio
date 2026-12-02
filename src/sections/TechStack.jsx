import './tech-stack.css'

const groups = [
  { id: 'languages', label: 'Programming languages', names: ['JavaScript', 'TypeScript', 'Python', 'Kotlin', 'C++'] },
  { id: 'frontend', label: 'Web & mobile', names: ['React', 'React Native', 'Next.js', 'Jetpack Compose', 'Tailwind CSS'] },
  { id: 'backend', label: 'Backend', names: ['NestJS', 'FastAPI', 'Prisma', 'SQLAlchemy'] },
  { id: 'database', label: 'Databases', names: ['PostgreSQL', 'SQLite', 'DynamoDB', 'MongoDB'] },
  { id: 'ai', label: 'AI & computer vision', names: ['PyTorch', 'Hugging Face Transformers', 'OpenCV', 'Gemini API'] },
  { id: 'creative', label: '3D & motion', names: ['Three.js', 'React Three Fiber', 'GSAP'] },
  { id: 'tools', label: 'Development tools', names: ['Git', 'Vite', 'Expo', 'Docker', 'GitHub Actions'] },
]

const cloudPlatforms = [
  { label: 'AWS', names: ['AWS', 'AWS SAM', 'Lambda', 'API Gateway', 'Cognito'] },
  { label: 'Microsoft Azure', names: ['Microsoft Azure', 'Azure Container Apps', 'Azure Container Registry'] },
  { label: 'Push notifications', names: ['Firebase Cloud Messaging'] },
]

export function TechStack() {
  return (
    <section className="tech-stack" id="tech-stack" aria-labelledby="tech-stack-title" tabIndex={-1}>
      <div className="tech-stack__inner">
        <header className="tech-stack__heading">
          <p>04 — Languages, platforms &amp; tools</p>
          <h2 id="tech-stack-title">My <em>Stack</em></h2>
        </header>
        <dl className="tech-stack__register">
          {groups.map(({ id, label, names }) => (
            <div className={`tech-stack__entry tech-stack__entry--${id}`} key={id}>
              <dt>
                {id !== 'languages' && <span className="tech-stack__rule" aria-hidden="true" />}
                {label}
              </dt>
              <dd>
                <ul role="list">
                  {names.map(name => <li key={name}>{name}</li>)}
                </ul>
              </dd>
            </div>
          ))}
          <div className="tech-stack__entry tech-stack__entry--cloud">
            <dt><span className="tech-stack__rule" aria-hidden="true" />Cloud platforms &amp; services</dt>
            <dd className="tech-stack__platforms">
              {cloudPlatforms.map(({ label, names }) => (
                <ul className="tech-stack__provider" key={label} role="list" aria-label={label}>
                  {names.map(name => <li key={name}>{name}</li>)}
                </ul>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
