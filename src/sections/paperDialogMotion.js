export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function paperPose(dialog, source) {
  // Layout offsets exclude the dialog's live transform, including when a lift is interrupted.
  const card = source.getBoundingClientRect()
  const x = card.left + card.width / 2 - dialog.offsetLeft - dialog.offsetWidth / 2
  const y = card.top + card.height / 2 - dialog.offsetTop - dialog.offsetHeight / 2
  const tilt = getComputedStyle(source).getPropertyValue('--piece-angle').trim() || '0deg'
  return `translate(${x}px, ${y}px) rotate(${tilt}) scale(${source.offsetWidth / dialog.offsetWidth}, ${source.offsetHeight / dialog.offsetHeight})`
}

export function animatePaperLift(dialog, source) {
  return dialog.animate([
    { transform: paperPose(dialog, source) },
    { transform: 'none' },
  ], { duration: 310, easing: 'cubic-bezier(0.22, 0.72, 0.26, 1)' })
}

export function animatePaperReturn(dialog, destination, lift) {
  const from = getComputedStyle(dialog).transform
  lift?.cancel()
  return dialog.animate([
    { transform: from },
    { transform: destination },
  ], { duration: 165, easing: 'ease-in-out', fill: 'forwards' })
}
