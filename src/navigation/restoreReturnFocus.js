// The browser applies fragment focus after React renders a freshly loaded page.
export function restoreReturnFocus(target) {
  if (!target) return

  const focus = () => target.focus()
  let frame
  const scheduleFocus = () => { frame = window.requestAnimationFrame(focus) }

  if (document.readyState === 'complete') scheduleFocus()
  else window.addEventListener('pageshow', scheduleFocus, { once: true })

  return () => {
    window.removeEventListener('pageshow', scheduleFocus)
    window.cancelAnimationFrame(frame)
  }
}
