const dataCamp = 'https://www.datacamp.com/courses/'

export const credentialCategories = ['All', 'Programming', 'AI & Data', 'Other']

const courses = [
  ['Data Types in Python', 'data-types-in-python', 'Programming', '2026-09-10'],
  ['Intermediate Python for Developers', 'intermediate-python-for-developers', 'Programming', '2026-09-06'],
  ['Python Toolbox', 'python-toolbox', 'AI & Data', '2026-09-06'],
  ['Understanding Cloud Computing', 'understanding-cloud-computing', 'Other', '2026-09-04'],
  ['Introduction to Python for Developers', 'introduction-to-python-for-developers', 'Programming', '2026-07-30'],
  ['Introduction to R', 'free-introduction-to-r', 'AI & Data', '2026-04-18'],
  ['Introduction to Python', 'intro-to-python-for-data-science', 'AI & Data', '2026-02-11'],
]

export const credentials = courses.map(([title, slug, category, completed]) => ({
  title, category, completed, issuer: 'DataCamp', courseHref: dataCamp + slug,
}))
