import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function addEditorialMotion(root) {
  const motion = gsap.matchMedia(root)

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const select = gsap.utils.selector(root)
    const imprint = select('.projects__imprint')[0]
    const register = select('.tech-stack__register')[0]
    const languageSheet = select('.tech-stack__entry--languages')[0]
    const research = select('.beyond__research')[0]
    const moving = [imprint, register, languageSheet, research]
    ScrollTrigger.saveStyles(moving)

    gsap.fromTo(imprint, { x: -35, y: 16, rotation: -3 }, {
      x: 0,
      y: 0,
      rotation: 0,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.projects', start: 'top 95%', end: 'top 18%', scrub: true },
    })

    // The spread settles below its fixed heading. Its background is independent of scroll.
    gsap.timeline({
      defaults: { duration: 1, ease: 'power2.out' },
      scrollTrigger: { trigger: '.tech-stack', start: 'top 94%', end: 'top 34%', scrub: true },
    })
      .fromTo(register, { y: 18 }, { y: 0 }, 0)
      .fromTo(languageSheet, { x: 7, rotation: 0.85 }, { x: 0, rotation: 0 }, 0)

    gsap.fromTo(research, { rotate: -4, xPercent: -3 }, {
      rotate: -1.5,
      xPercent: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.beyond__content', start: 'top 96%', end: 'top 41%', scrub: true },
    })

    return () => {
      for (const element of moving) element.style.removeProperty('transform')
    }
  })

  return () => motion.revert()
}
