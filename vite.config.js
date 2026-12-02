import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { portfolioMetadata } from './scripts/site-metadata.js'
import { localRoutes } from './scripts/local-routes.js'

const transitionRenderGate = {
  name: 'transition-render-gate',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      if (!/data-(?:page|achievement)="/.test(html)) return html
      return html.replaceAll('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin')
    },
  },
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), localRoutes(), transitionRenderGate, portfolioMetadata()],
  build: {
    rolldownOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        archive: resolve(import.meta.dirname, 'archive.html'),
        project: resolve(import.meta.dirname, 'project.html'),
        research: resolve(import.meta.dirname, 'research.html'),
        education: resolve(import.meta.dirname, 'education.html'),
        courses: resolve(import.meta.dirname, 'courses.html'),
      },
    },
  },
})
