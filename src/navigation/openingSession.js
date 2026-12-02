const openingKey = 'portfolio-opening-seen'

export function navigationType() {
  const entry = /** @type {PerformanceNavigationTiming | undefined} */ (performance.getEntriesByType('navigation')[0])
  return entry?.type
}

export function consumeOpeningVisit() {
  try {
    if (sessionStorage.getItem(openingKey)) return false
    sessionStorage.setItem(openingKey, '1')
  } catch {
    return false
  }

  const navigation = navigationType()
  return !location.hash
    && (!navigation || navigation === 'navigate')
    && matchMedia('(prefers-reduced-motion: no-preference)').matches
}
