import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

const transitionRenderGate = {
  name: 'transition-render-gate',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      if (!/data-page="(?:portfolio|archive|project)"/.test(html)) return html
      return html.replace('<script type="module" crossorigin', '<script type="module" blocking="render" crossorigin')
    },
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), transitionRenderGate],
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
