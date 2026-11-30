import { addScrollPath } from './scrollPath.js'

function diagonalOpening(edge) {
  return `polygon(${edge - 13}% 0%, 160% 0%, 160% 100%, ${edge + 13}% 100%)`
}

function bandGeometry(featured) {
  const style = getComputedStyle(featured.querySelector('.projects__featured'))
  const left = parseFloat(style.getPropertyValue('--band-start'))
  const rise = parseFloat(style.getPropertyValue('--band-rise'))
  return { left, rise }
}

function bandMask(featured, expansion) {
  const { left, rise } = bandGeometry(featured)
  const right = left - rise
  return `polygon(0% ${left - expansion}%, 100% ${right - expansion}%, 100% ${right + expansion}%, 0% ${left + expansion}%)`
}

export function addWorkCut(timeline, { stage, sheet, about, opener, at, duration }) {
  const marker = opener.querySelector('.projects__marker')
  const end = at + duration

  timeline
    .set(opener, { visibility: 'visible' }, at)
    .fromTo(about, { clipPath: 'inset(-35% -12% -12% -12%)' }, {
      clipPath: 'inset(-35% -12% 135% -12%)',
      immediateRender: false,
      duration: duration * 0.46,
      ease: 'power1.inOut',
    }, at + duration * 0.23)
    .fromTo(marker, { autoAlpha: 0 }, {
      autoAlpha: 1, duration: duration * 0.14, ease: 'power1.out',
    }, at + duration * 0.85)
    .set(sheet, { visibility: 'hidden' }, end)
    .addLabel('the-work', end)

  return addScrollPath(timeline, {
    at, duration,
    measureFrames() {
      const { clientWidth: width, clientHeight: height } = stage
      const x = value => 100 * value / width
      const y = value => 100 * value / height
      const left = x(marker.offsetLeft)
      const top = y(marker.offsetTop)
      const right = x(marker.offsetLeft + marker.offsetWidth)
      const bottom = y(marker.offsetTop + marker.offsetHeight)
      // The first two corners draw the diagonal. The trailing edge then
      // closes the field around the marker while the heading stays fixed.
      return [
        [0, 0, -42, 100, -42, 100, 102, 0, 102],
        [0.31, 0, 49, 100, -8, 100, 104, 0, 104],
        [0.60, left - 24, 105, 102, top - 24, 102, 105, left - 24, 105],
        [0.81, left - 4, top + 7, right + 5, top - 10, right + 5, bottom + 6, left - 4, bottom + 6],
        [1, left, top, right, top, right, bottom, left, bottom],
      ]
    },
    draw([x1, y1, x2, y2, x3, y3, x4, y4]) {
      sheet.style.clipPath = `polygon(${x1}% ${y1}%, ${x2}% ${y2}%, ${x3}% ${y3}%, ${x4}% ${y4}%)`
    },
    clear() {
      sheet.style.removeProperty('clip-path')
    },
  })
}

export function addFeaturedReveal(timeline, { opener, featured, at, duration }) {
  const marker = opener.querySelector('.projects__marker')
  const oldHeading = opener.querySelector('.projects__heading')
  const newHeading = featured.querySelector('.projects__heading')
  const composition = featured.querySelector('.projects__composition')
  const archiveLink = featured.querySelector('.projects__archive-link')
  const slots = [...featured.querySelectorAll('.projects__card')]
  const end = at + duration
  // On compact layouts the project order follows the opposite slope.
  const firstVisible = () => slots.reduce((rightmost, slot) =>
    slot.offsetLeft > rightmost.offsetLeft ? slot : rightmost)

  timeline
    .set(featured, { visibility: 'visible' }, at)
    .to(marker, {
      x: () => firstVisible().offsetLeft - marker.offsetLeft - marker.offsetWidth / 2,
      y: () => firstVisible().offsetTop - marker.offsetTop - marker.offsetHeight / 2,
      scaleX: () => firstVisible().offsetWidth / marker.offsetWidth,
      scaleY: () => firstVisible().offsetHeight / marker.offsetHeight,
      '--marker-title-scale': () => marker.offsetHeight / firstVisible().offsetHeight,
      rotation: () => parseFloat(getComputedStyle(firstVisible()).getPropertyValue('--card-tilt')),
      ease: 'power2.inOut',
      duration: duration * 0.42,
    }, at)
    .fromTo(composition, { clipPath: diagonalOpening(117) }, {
      clipPath: diagonalOpening(-16),
      duration: duration * 0.63,
      ease: 'power2.inOut',
    }, at + duration * 0.27)
    .set(marker, { visibility: 'hidden' }, at + duration * 0.64)
    .fromTo(oldHeading, { clipPath: 'inset(-12% -15% -18% -15%)' }, {
      clipPath: 'inset(-12% -15% 112% -15%)',
      duration: duration * 0.29,
      ease: 'power2.inOut',
    }, at + duration * 0.24)
    .fromTo(newHeading, { clipPath: 'inset(118% -15% -18% -15%)' }, {
      clipPath: 'inset(-12% -15% -18% -15%)',
      duration: duration * 0.33,
      ease: 'power2.out',
    }, at + duration * 0.44)
    .set(archiveLink, { visibility: 'visible' }, at + duration * 0.75)
    .fromTo(archiveLink, { clipPath: 'inset(-12% -12% -12% 112%)' }, {
      clipPath: 'inset(-12% -12% -12% -12%)',
      duration: duration * 0.22,
      ease: 'power2.out',
    }, at + duration * 0.75)
    .set([newHeading, composition, archiveLink], { clipPath: 'none' }, end)
    .addLabel('featured-projects', end)
}

export function addStackReveal(timeline, { featured, stack, heading, at, duration }) {
  const end = at + duration

  timeline
    .set(stack, { visibility: 'visible' }, at)
    .fromTo(stack, { clipPath: () => bandMask(featured, 0) }, {
      clipPath: () => bandMask(featured, 112),
      duration,
      ease: 'power2.inOut',
    }, at)
    // Leave the two chapter titles on separate sides of the edit.
    .fromTo(heading, { clipPath: 'inset(-12% 112% -12% -12%)' }, {
      clipPath: 'inset(-12% -12% -12% -12%)',
      duration: duration * 0.25,
      ease: 'power2.out',
    }, at + duration * 0.75)
    .set([stack, heading], { clipPath: 'none' }, end)
    .addLabel('tech-stack', end)
}
