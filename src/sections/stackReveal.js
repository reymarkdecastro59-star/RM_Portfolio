export function addStackReveal(timeline, { featured, stack, at, duration }) {
  const ribbon = featured.querySelector('.projects__ribbon')
  const foreground = featured.querySelectorAll('.projects__display, .projects__cards, .projects__archive-link')
  const ribbonFilled = at + duration * 0.68

  timeline
    .to(ribbon, {
      '--ribbon-expansion': '90%', duration: ribbonFilled - at, ease: 'power1.inOut',
    }, at)
    .to(foreground, {
      autoAlpha: 0, duration: ribbonFilled - at, ease: 'sine.inOut',
    }, at)
    .to(stack, {
      autoAlpha: 1, duration: duration * 0.32, ease: 'sine.out',
    }, ribbonFilled)
    .addLabel('tech-stack', at + duration)
}
