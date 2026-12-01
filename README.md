# Reymark De Castro · Portfolio

A static portfolio built with React, Vite, CSS, and GSAP ScrollTrigger. It includes an interactive About section, featured projects and an archive, individual case studies, a technology inventory, education and research, course certificates, and contact through GitHub.

## Run locally

Use Node.js 22.12 or later on the Node.js 22 release line.

```sh
npm ci
npm run dev
```

To check the production output, run `npm run build` and then `npm run preview`. Vite writes the site to `dist/` with relative asset URLs so it can be hosted at a root path or under a repository path.

## Deploy

Configure the static host to run `npm run build` and publish `dist/`. The build produces separate HTML entry points for the portfolio, archive, case studies, research, education, and course certificates.

## Where to make changes

- `src/App.jsx` sets the page order.
- `src/sections/IntroAboutTransition.jsx` owns the shared pinned scroll timeline.
- `src/sections/About.jsx` holds the three About card entries.
- `src/sections/AboutCardDialog.jsx` handles opening a card and exchanging it for the next or previous paper.
- `src/assets` keeps the original portrait PNG and the WebP files served by the site.

For a new change, create a branch, check phone and desktop layouts, run the production build, then open a pull request. GitHub Actions installs from the lockfile and builds on pushes to `main` and pull requests.
