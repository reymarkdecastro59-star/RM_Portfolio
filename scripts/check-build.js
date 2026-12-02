import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { archiveProjectOrder } from '../src/data/featuredProjects.js'
import { pagePaths, projectPath } from '../src/navigation/siteRoutes.js'

const dist = resolve(process.argv[2] ?? 'dist')
const read = name => readFile(resolve(dist, name), 'utf8')
const projectPages = new Map(archiveProjectOrder.map(({ id }) => [projectPath(id), id]))
const paths = [...Object.values(pagePaths), ...projectPages.keys()]
const pages = new Map([...paths.map(path => [path, path === '/' ? 'index.html' : `${path.slice(1)}.html`]), ['/project', 'project.html']])
const robots = await read('robots.txt')
const indexable = /^Sitemap: https:\/\//m.test(robots)
const sitemap = indexable ? await read('sitemap.xml') : ''
if (process.env.VERCEL_ENV === 'preview') {
  assert.match(robots, /^Allow: \/$/m, 'Hosted previews must let crawlers see noindex')
  assert.equal(indexable, false, 'Hosted previews must not advertise a sitemap')
}

for (const [path, page] of pages) {
  const html = await read(page)
  assert.match(html, /<meta name="description" content="[^"\s]/, `${page} requires a description`)
  assert.match(html, /<meta property="og:title" content="[^"\s]/, `${page} requires a share title`)
  if (projectPages.has(path)) {
    assert.ok(html.includes(`data-project-id="${projectPages.get(path)}"`), `${page} must boot its own case study`)
  }

  const legacy = page === 'project.html'
  if (indexable && !legacy) {
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1]
    assert.ok(canonical && sitemap.includes(`<loc>${canonical}</loc>`), `${page} requires a matching sitemap URL`)
    assert.equal(new URL(canonical).pathname, path)
    assert.match(html, /property="og:image" content="https:\/\//, `${page} requires an absolute preview image URL`)
  } else {
    assert.match(html, /name="robots" content="noindex,follow"/, `${page} must be excluded from indexing`)
  }

  const urls = [...html.matchAll(/(?:href|src)="\/(assets\/[^"\s]+)"|\/(assets\/[^",\s]+)\s+\d+w/g)]
    .map(match => match[1] ?? match[2])
  assert.ok(urls.some(asset => asset.endsWith('.js')), `${page} requires a JavaScript entry`)
  await Promise.all(urls.map(asset => readFile(resolve(dist, asset))))
}

assert.equal((await readFile(resolve(dist, 'reymark-de-castro-cv.pdf'))).subarray(0, 5).toString(), '%PDF-')
const notFound = await read('404.html')
assert.match(notFound, /<meta name="robots" content="noindex">/)
assert.match(notFound, /<a href="\/">/)
await Promise.all(['favicon.png', 'portfolio-share.jpg'].map(readFileName => readFile(resolve(dist, readFileName))))
const deployment = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
assert.equal(deployment.cleanUrls, true)
assert.equal(deployment.trailingSlash, false)
assert.deepEqual(new Map(deployment.redirects.map(item => [item.source, item.destination])), new Map([
  ['/courses', pagePaths.courses],
  ...archiveProjectOrder.map(({ id }) => [`/project-${id}`, projectPath(id)]),
]))
console.log(`Verified ${pages.size} HTML entries, their assets, and deployment routes (${indexable ? 'indexable' : 'preview'}).`)
