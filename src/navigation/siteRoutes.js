export const pagePaths = {
  portfolio: '/',
  archive: '/archive',
  research: '/research',
  education: '/education',
  courses: '/certificates',
}

export const projectPath = id => `/projects/${id}`

export function cleanPagePath(path) {
  return path.replace(/\/+$/, '').replace(/\.html$/, '') || '/'
}

export function projectIdFromPath(path) {
  return cleanPagePath(path).match(/^(?:\/projects\/|\/project-)([\w-]+)$/)?.[1]
}

export function pageFromPath(path) {
  const clean = cleanPagePath(path)
  if (clean === '/project' || projectIdFromPath(clean)) return 'project'
  if (clean === '/index') return 'portfolio'
  if (clean === '/courses') return 'courses'
  return Object.entries(pagePaths).find(([, route]) => route === clean)?.[0]
}
