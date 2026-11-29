// The waypoints are [progress, clockwise angle, x/y center, shrink toward the stack].
const rollWaypoints = [
  [0.09, 8, 0.52, 0.51, 0.01],
  [0.19, 35, 0.56, 0.52, 0.06],
  [0.28, 69, 0.59, 0.56, 0.15],
  [0.47, 153, 0.69, 0.65, 0.35],
  [0.59, 228, 0.74, 0.72, 0.59],
  [0.78, 315, 0.81, 0.79, 0.79],
  [0.91, 348, 0.84, 0.81, 0.94],
  [1, 360, 0, 0, 1],
]

export function addProjectsRoll(timeline, { stage, sheet, about, opener, at, duration }) {
  const stack = opener.querySelector('.projects__stack')
  const papers = [...stack.children]
  const front = papers.at(-1)
  const rear = papers.slice(0, -1)

  timeline
    .addLabel('projects-roll', at)
    .set(opener, { visibility: 'visible' }, at)
    .to(about, { opacity: 0, duration: duration * 0.31 }, at + duration * 0.26)
    .addLabel('the-work', at + duration)

  let previous = 0
  for (const [progress, rotation, centerX, centerY, shrink] of rollWaypoints) {
    const settled = progress === 1
    const start = at + duration * previous
    const segment = duration * (progress - previous)
    const stackX = () => settled ? 0 : stage.clientWidth * centerX - stack.offsetLeft - stack.offsetWidth / 2
    const stackY = () => settled ? 0 : stage.clientHeight * centerY - stack.offsetTop - stack.offsetHeight / 2
    timeline.to(sheet, {
      rotation,
      x: () => (settled ? stack.offsetLeft + stack.offsetWidth / 2 : stage.clientWidth * centerX) - stage.clientWidth / 2,
      y: () => (settled ? stack.offsetTop + stack.offsetHeight / 2 : stage.clientHeight * centerY) - stage.clientHeight / 2,
      scaleX: () => 1 - shrink * (1 - stack.offsetWidth / stage.clientWidth),
      scaleY: () => 1 - shrink * (1 - stack.offsetHeight / stage.clientHeight),
      duration: segment,
    }, start)

    // The rear papers fan out from the moving sheet before the stack lands.
    if (progress === 0.59) {
      timeline.set(stack, { x: stackX, y: stackY }, start + segment)
    } else if (progress > 0.59) {
      timeline.to(stack, { x: stackX, y: stackY, duration: segment }, start)
    }
    previous = progress
  }

  timeline
    .fromTo(rear, { visibility: 'hidden', opacity: 0, scale: 1.45, rotation: -35 }, {
      visibility: 'visible', opacity: 1, scale: 1, rotation: index => index === 0 ? -14 : -7,
      duration: duration * 0.31,
    }, at + duration * 0.69)
    .set(front, { visibility: 'visible' }, 'the-work')
    .set(sheet, { visibility: 'hidden' }, 'the-work')
}
