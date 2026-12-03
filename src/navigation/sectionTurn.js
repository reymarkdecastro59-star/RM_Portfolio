import './section-turn.css'

let cancelActiveTurn

export function cancelSectionTurn() {
  cancelActiveTurn?.()
}

export async function turnToSection(direction, navigate) {
  cancelSectionTurn()
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (preference.matches || !Element.prototype.animate) {
    navigate()
    return
  }

  const sheet = document.createElement('div')
  sheet.className = 'section-turn'
  sheet.dataset.direction = direction
  sheet.setAttribute('aria-hidden', 'true')
  document.body.append(sheet)

  const listeners = new AbortController()
  const options = { signal: listeners.signal, passive: true }
  let animation

  function cancel() {
    listeners.abort()
    animation?.cancel()
    sheet.remove()
    if (cancelActiveTurn === cancel) cancelActiveTurn = undefined
  }

  cancelActiveTurn = cancel
  for (const event of ['wheel', 'pointerdown', 'keydown', 'popstate', 'pagehide']) {
    window.addEventListener(event, cancel, options)
  }
  preference.addEventListener('change', cancel, options)

  const offset = direction === 'back' ? -100 : 100
  const at = percent => ({ transform: `translateY(${percent}%)` })

  try {
    animation = sheet.animate([at(offset), at(0)], {
      duration: 190, easing: 'cubic-bezier(0.6, 0, 0.8, 0.6)', fill: 'both',
    })
    await animation.finished
    if (listeners.signal.aborted) return

    // Swap the scroll position while the sheet covers the viewport.
    navigate()
    animation.cancel()
    animation = sheet.animate([at(0), at(-offset)], {
      duration: 250, easing: 'cubic-bezier(0.15, 0.5, 0.3, 1)', fill: 'both',
    })
    await animation.finished
  } catch (error) {
    if (!listeners.signal.aborted) throw error
  } finally {
    cancel()
  }
}
