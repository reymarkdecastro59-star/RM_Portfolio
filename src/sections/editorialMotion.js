import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function scrollComposition(trigger, end) {
  return gsap.timeline({
    defaults: { ease: 'sine.inOut', force3D: false },
    scrollTrigger: { trigger, start: 'top bottom', end, scrub: 0.2 },
  })
}

function animateWork(section) {
  const viewer = section.querySelector('.projects__viewer')
  // Every tab reserves a stage, so switching tabs preserves the scroll pose.
  const stage = viewer.querySelector('.projects__screens')
  const main = viewer.querySelectorAll('.projects__screen-layer--main')
  const detail = viewer.querySelectorAll('.projects__screen-layer--detail')
  scrollComposition(stage, 'top 55%')
    .from(main, { x: -12, duration: 0.86 }, 0)
    .from(detail, { x: 8, y: 9, duration: 0.9 }, 0.1)
}

function animateStack(section) {
  const register = section.querySelector('.tech-stack__register')
  const paper = section.querySelector('.tech-stack__entry--languages')
  scrollComposition(register, 'top 45%')
    .from(paper, { x: 7, y: 8 })
}

function animateBeyond(section) {
  const research = section.querySelector('.beyond__research')
  const cover = research.querySelector('.beyond__research-cover')
  const caption = research.querySelector('.beyond__research-caption')
  scrollComposition(research, 'bottom 74%')
    .from(cover, { x: -7, y: -4, duration: 0.66 }, 0)
    .from(caption, { x: 6, y: 10, duration: 0.76 }, 0.24)
}

function animateContact(section) {
  const paper = section.querySelector('.contact__surface--cream')
  const ink = section.querySelector('.contact__surface--ink')
  const signoff = section.querySelector('.contact__signoff')
  scrollComposition(section, 'clamp(top 8%)')
    .from(paper, { yPercent: 100, duration: 0.52, ease: 'power1.out' }, 0)
    .from(ink, { yPercent: 88, duration: 0.36 }, 0.42)
    // Once the wave settles beneath it, uncover the inscription in place.
    .from(signoff, { '--contact-type-edge': '126%', duration: 0.32, ease: 'power2.inOut' }, 0.76)
}

export function addEditorialMotion(root) {
  const motion = gsap.matchMedia(root)
  try {
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      animateStack(root.querySelector('.tech-stack'))
      animateBeyond(root.querySelector('.beyond'))
      animateContact(root.querySelector('.contact'))
      animateWork(root.querySelector('.projects'))
    })
  } catch (error) {
    motion.revert()
    console.error('Section motion could not start.', error)
  }

  return () => motion.revert()
}
