# Reymark De Castro · Portfolio

A static React portfolio built with Vite, CSS, and GSAP ScrollTrigger. It includes featured work, case studies, education and research, course certificates, and contact links with a public CV.

## Run locally

Use Node.js 22.12 or later on the Node.js 22 release line.

```sh
npm ci
npm run dev
```

Use the same checks as CI before a release.

```sh
npm run lint
npm run typecheck
npm run build
npm run check:build
npm run preview
```

Oxlint checks the application and build scripts. TypeScript checks the JavaScript and JSX under `src/` without generating files. The build check tests the HTML entry points, their asset paths, indexing metadata, and the public PDF.

## Site URLs

- `/` is the portfolio. Its section controls scroll in place, and shared section bookmarks such as `/#contact` still work.
- `/archive` lists all case studies. Individual case studies use `/projects/<slug>`.
- `/research`, `/education`, and `/certificates` open the corresponding pages.

Archive filters and the source of a case-study visit are kept in browser state. This lets the Back link restore the selected project or filter while visitors can share the same case-study URL from anywhere. A case study opened directly provides a link back to the archive.

## Deploy

Vercel serves `dist/` at the root of the selected domain as a multi-page Vite site. Its clean URL setting serves the static HTML files at extensionless routes. Each case study has static metadata. Older `project-<slug>.html`, `project.html?id=…`, and `courses.html` links still reach the associated case study or certificates. Use Vite's dev or preview server locally to exercise the same public paths.

Set `SITE_URL` in the production build environment to specify the public HTTPS origin. Without it, the build uses Vercel’s `VERCEL_PROJECT_PRODUCTION_URL`. Hosted previews omit the sitemap and allow crawlers to read their `noindex` tags. Indexable builds generate a sitemap for the canonical pages. Submit `sitemap.xml` after checking it on the public deployment.

After deployment, check the main page, each case-study URL and its return link, the CV download, the sitemap, and the social preview using the actual HTTPS domain. Open a missing route and confirm it displays the custom error page with an HTTP 404 status. The site’s social image is `public/portfolio-share.jpg`.

## Where to make changes

- `src/App.jsx` sets the page order.
- `src/sections/IntroAboutTransition.jsx` owns the shared pinned scroll timeline.
- `src/sections/editorialMotion.js` owns the scroll choreography for Work, Stack, Beyond, and Contact.
- `src/sections/About.jsx` holds the three About card entries.
- `src/sections/AboutCardDialog.jsx` handles opening a card and exchanging it for the next or previous paper.
- `src/assets` contains source photography and responsive WebP assets.
- `scripts/site-metadata.js` generates the static share metadata and case-study entry points.
- `src/navigation/siteRoutes.js` defines the public paths. `src/navigation/pageVisit.js` carries return context across documents.

Verify scroll reversals, responsive layouts, keyboard focus, and reduced motion when changing a scene. GitHub Actions runs the static checks on pushes to `main` and on pull requests.
