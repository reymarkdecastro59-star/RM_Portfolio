export const featuredProjects = [
  {
    id: 'iris',
    name: 'IRIS',
    category: 'Academic',
    summary: 'An academic software project exploring camera-based monitoring.',
  },
  {
    id: 'bantai',
    name: 'BANTAI',
    archiveTitle: 'BantAI',
    category: 'Academic',
    summary: 'A thesis project that classifies scam and spam text messages.',
  },
  {
    id: 'deckd',
    name: 'DECK’D',
    archiveTitle: 'Deck’D',
    category: 'Personal',
    summary: 'A game discovery project that helps players find their next game.',
  },
]

export function projectHref(id, source = 'archive') {
  const params = new URLSearchParams({ id, from: source })
  return `./project.html?${params}`
}
