import { archiveProjectOrder } from '../src/data/featuredProjects.js'
import { pagePaths, projectPath } from '../src/navigation/siteRoutes.js'

const siteName = 'Reymark De Castro · Portfolio'
const pages = {
  'index.html': 'The portfolio of Reymark De Castro, a Computer Science student at De La Salle Lipa who builds backend and full-stack applications.',
  'archive.html': 'Browse Reymark De Castro’s academic, personal, and experimental software projects.',
  'project.html': 'Explore a software case study from Reymark De Castro’s portfolio.',
  'research.html': 'WCTP 2026 research on AI-based campaign intelligence for Philippine smishing.',
  'education.html': 'Reymark De Castro’s Computer Science education at De La Salle Lipa.',
  'courses.html': 'DataCamp course and track completions in programming, AI, data, and cloud computing.',
}

function publicSiteUrl() {
  const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const value = process.env.SITE_URL || (vercelDomain && `https://${vercelDomain}`)
  if (!value) {
    if (process.env.VERCEL_ENV === 'production') throw new Error('Set SITE_URL or expose Vercel’s production domain before deploying.')
    return null
  }

  const url = new URL(value)
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be a public HTTPS origin without credentials, path, query, or fragment.')
  }
  return url
}

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])
const meta = (kind, key, value) => `<meta ${kind}="${key}" content="${escape(value)}">`

function metadata({ title, description, canonical, image, indexable }) {
  return [
    '<link rel="icon" type="image/png" href="/favicon.png">',
    meta('name', 'description', description),
    meta('name', 'robots', indexable ? 'index,follow,max-image-preview:large' : 'noindex,follow'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', siteName),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary'),
    ...(canonical ? [
      `<link rel="canonical" href="${escape(canonical)}">`,
      meta('property', 'og:url', canonical),
      meta('property', 'og:image', image),
      meta('property', 'og:image:width', 1200),
      meta('property', 'og:image:height', 630),
      meta('property', 'og:image:alt', 'Ideas into Reality portfolio cover with a portrait of Reymark De Castro'),
    ] : []),
  ].join('\n    ')
}

export function portfolioMetadata() {
  return {
    name: 'portfolio-metadata',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const origin = publicSiteUrl()
        const publicBuild = Boolean(origin) && (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
        const image = origin ? new URL('portfolio-share.jpg', origin).href : null
        const canonicalUrl = path => origin && path ? new URL(path, origin).href : null
        const addMetadata = (html, path, title, description) => html.replace('</head>', `    ${metadata({
          title,
          description,
          canonical: canonicalUrl(path),
          image: path ? image : null,
          indexable: publicBuild && Boolean(path),
        })}\n  </head>`)

        // Case studies share one React entry. Give each one a crawlable HTML head before JavaScript runs.
        const template = String(bundle['project.html'].source)
        const paths = archiveProjectOrder.map(project => {
          const path = projectPath(project.id)
          const fileName = `${path.slice(1)}.html`
          const title = `${project.archiveTitle ?? project.name} | Reymark De Castro`
          const html = template.replace('data-page="project"', `data-page="project" data-project-id="${project.id}"`)
            .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
          this.emitFile({ type: 'asset', fileName, source: addMetadata(html, path, title, project.summary) })
          return path
        })

        for (const [file, description] of Object.entries(pages)) {
          const entry = bundle[file]
          const html = String(entry.source)
          const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? siteName
          const key = file === 'index.html' ? 'portfolio' : file.slice(0, -5)
          const path = pagePaths[key]
          const source = addMetadata(html, path, title, description)
          if (file === 'courses.html') {
            this.emitFile({ type: 'asset', fileName: 'certificates.html', source })
            delete bundle[file]
          } else {
            entry.source = source
          }
          if (path) paths.push(path)
        }

        if (publicBuild) {
          const entries = paths.map(path => `  <url><loc>${escape(canonicalUrl(path))}</loc></url>`).join('\n')
          this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n` })
        }
        // Hosted previews must be crawlable for search engines to read their noindex directives.
        const robots = publicBuild ? `Allow: /\nSitemap: ${new URL('sitemap.xml', origin).href}`
          : process.env.VERCEL_ENV === 'preview' ? 'Allow: /' : 'Disallow: /'
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\n${robots}\n` })
      },
    },
  }
}
