import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { archiveProjectOrder } from '../src/data/featuredProjects.js'
import { cleanPagePath, pagePaths, projectPath } from '../src/navigation/siteRoutes.js'
import deployment from '../vercel.json' with { type: 'json' }

const files = new Map([
  [pagePaths.archive, 'archive.html'],
  [pagePaths.research, 'research.html'],
  [pagePaths.education, 'education.html'],
  [pagePaths.courses, 'courses.html'],
  ['/project', 'project.html'],
  ...archiveProjectOrder.map(({ id }) => [projectPath(id), 'project.html']),
])

const aliases = new Map([
  ['/index', pagePaths.portfolio],
  ...deployment.redirects.map(({ source, destination }) => [source, destination]),
])

function serveRoutes(server, development) {
  server.middlewares.use((request, response, next) => {
    const url = new URL(request.url, 'http://localhost')
    const path = url.pathname
    const clean = cleanPagePath(path)
    const canonical = aliases.get(clean) ?? clean

    if (canonical !== path && (canonical === '/' || files.has(canonical))) {
      response.writeHead(308, { Location: canonical + url.search })
      response.end()
      return
    }

    if (files.has(path)) {
      const file = development ? files.get(path) : `${path.slice(1)}.html`
      request.url = `/${file}${url.search}`
    }
    next()
  })
}

export function localRoutes() {
  return {
    name: 'portfolio-local-routes',
    configureServer(server) { serveRoutes(server, true) },
    configurePreviewServer(server) {
      serveRoutes(server, false)
      const notFound = readFileSync(resolve(server.config.root, server.config.build.outDir, '404.html'))
      return () => {
        server.middlewares.use((request, response, next) => {
          const path = cleanPagePath(new URL(request.url, 'http://localhost').pathname)
          if (path === '/' || path === '/index' || files.has(path) || !request.headers.accept?.includes('text/html')) {
            next()
            return
          }
          response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          response.end(notFound)
        })
      }
    },
  }
}
