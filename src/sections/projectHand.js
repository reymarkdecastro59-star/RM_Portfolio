// The three papers move together until the hand opens.
const rollWaypoints = [
  [0.06, 0.90, 0.79, -21, 0.04],
  [0.15, 0.86, 0.71, -66, 0.22],
  [0.24, 0.82, 0.60, -133, 0.5],
  [0.33, 0.80, 0.53, -249, 0.78],
]

export function addProjectHand(timeline, { stage, opener, featured, at, duration }) {
  const stack = opener.querySelector('.projects__stack')
  const headings = opener.querySelectorAll('.projects__label, h2')
  const title = featured.querySelector('.projects__display')
  const ribbon = featured.querySelector('.projects__ribbon')
  const archiveLink = featured.querySelector('.projects__archive-link')
  const papers = [...featured.querySelectorAll('.projects__paper')]
  const labels = featured.querySelectorAll('.projects__number, .projects__paper h3')
  const slots = papers.map(paper => paper.parentElement)
  const stackCenterX = () => stack.offsetLeft + stack.offsetWidth / 2
  const stackCenterY = () => stack.offsetTop + stack.offsetHeight / 2
  const finalRotation = -360 + parseFloat(getComputedStyle(featured.querySelector('.projects__featured')).getPropertyValue('--paper-tilt'))

  timeline
    .addLabel('project-hand', at)
    .set(featured, { visibility: 'visible' }, at)
    .set(stack, { opacity: 0 }, at)
    .set(papers, {
      x: index => stackCenterX() - slots[index].offsetLeft - index * stack.offsetWidth * 0.09,
      y: index => stackCenterY() - slots[index].offsetTop,
      scaleX: index => stack.offsetWidth / slots[index].offsetWidth,
      scaleY: index => stack.offsetHeight / slots[index].offsetHeight,
      rotation: index => -7 * index,
    }, at)
    .to(ribbon, { clipPath: 'inset(0 0 0 0%)', duration: duration * 0.41 }, at)
    .to(headings, {
      y: () => -stage.clientHeight * 0.48,
      autoAlpha: 0,
      duration: duration * 0.27,
      ease: 'power1.in',
    }, at + duration * 0.19)
    .fromTo(title, { autoAlpha: 0, y: () => -stage.clientHeight * 0.11 }, {
      autoAlpha: 1, y: 0, duration: duration * 0.29, ease: 'power1.out',
    }, at + duration * 0.19)
    .to(labels, { opacity: 1, duration: duration * 0.28 }, at + duration * 0.06)

  let previous = 0
  for (const [progress, x, y, rotation, grow] of [...rollWaypoints, [0.42, 0.79, 0.49, finalRotation, 1]]) {
    const scale = (stackSize, slotSize) => grow + (1 - grow) * stackSize / slotSize
    timeline.to(papers, {
      x: index => stage.clientWidth * x - slots[index].offsetLeft + index * stack.offsetWidth * (grow * 0.13 - 0.09),
      y: index => stage.clientHeight * y - slots[index].offsetTop,
      scaleX: index => scale(stack.offsetWidth, slots[index].offsetWidth),
      scaleY: index => scale(stack.offsetHeight, slots[index].offsetHeight),
      rotation: index => rotation - index * 7 * (1 - grow),
      duration: duration * (progress - previous),
    }, at + duration * previous)
    previous = progress
  }

  timeline
    .to(papers, {
      x: 0, y: 0, rotation: finalRotation,
      duration: duration * 0.54,
      ease: 'power1.out',
    }, at + duration * 0.46)
    .fromTo(archiveLink, { autoAlpha: 0, y: 12 }, {
      autoAlpha: 1, y: 0, duration: duration * 0.14,
    }, at + duration * 0.86)
    .addLabel('featured-projects', at + duration)
}
