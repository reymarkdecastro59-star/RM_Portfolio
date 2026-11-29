const openingKey = 'portfolio-opening-seen'

export function consumeOpeningVisit() {
  try {
    if (sessionStorage.getItem(openingKey)) return false
    sessionStorage.setItem(openingKey, '1')
  } catch {
    return false
  }

  const navigation = performance.getEntriesByType('navigation')[0]
  return !location.hash
    && (!navigation || navigation.type === 'navigate')
    && matchMedia('(prefers-reduced-motion: no-preference)').matches
}
