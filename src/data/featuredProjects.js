export const featuredProjects = [
  {
    id: 'iris',
    name: 'IRIS',
    coverLabel: 'Camera monitoring',
    category: 'Academic',
    summary: 'An academic software project exploring camera-based monitoring.',
  },
  {
    id: 'bantai',
    name: 'BANTAI',
    coverLabel: 'SMS classification',
    archiveTitle: 'BantAI',
    category: 'Academic',
    summary: 'A thesis project that classifies scam and spam text messages.',
  },
  {
    id: 'deckd',
    name: 'DECK’D',
    coverLabel: 'Game discovery',
    archiveTitle: 'Deck’D',
    category: 'Personal',
    summary: 'A game discovery project that helps players find their next game.',
  },
]

export const archiveProjectOrder = [
  ...featuredProjects.slice().reverse(),
  {
    id: 'deconstruct',
    name: 'The DeConstruct',
    category: 'Experimental',
    summary: 'An experimental reading assistant that breaks research papers into summaries and interactive concept maps.',
  },
]

export const archiveCategories = ['All', 'Personal', 'Academic', 'Experimental']

export function readArchiveCategory(params) {
  return archiveCategories.find(category => category.toLowerCase() === params.get('category')) ?? 'All'
}

export function archiveHref(category = 'All', projectId) {
  const query = category === 'All' ? '' : `?category=${category.toLowerCase()}`
  const row = projectId ? `#archive-title-${projectId}` : ''
  return `./archive.html${query}${row}`
}

export function projectHref(id, source = 'archive', category = 'All') {
  const params = new URLSearchParams({ id, from: source })
  if (source === 'archive' && category !== 'All') params.set('category', category.toLowerCase())
  return `./project.html?${params}`
}
