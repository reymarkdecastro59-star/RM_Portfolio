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

export const archiveProjectOrder = [
  ...['deckd', 'bantai', 'iris'].map(id => featuredProjects.find(project => project.id === id)),
  {
    id: 'deconstruct',
    name: 'The DeConstruct',
    category: 'Experimental',
    summary: 'An experimental reading assistant that breaks research papers into summaries and interactive concept maps.',
  },
]

export const archiveCategories = ['All', 'Personal', 'Academic', 'Experimental']
