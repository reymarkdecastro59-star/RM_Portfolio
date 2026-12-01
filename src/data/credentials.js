const dataCamp = 'https://www.datacamp.com/courses/'
const images = import.meta.glob('../assets/credentials/*.webp', { eager: true, query: '?url', import: 'default' })

export const credentialCategories = ['All', 'Programming', 'AI & Data', 'Other']

const courses = [
  ['github-foundations', 'GitHub Foundations', 'Programming', '2026-11-28'],
  ['intermediate-github-concepts', 'Intermediate GitHub Concepts', 'Programming', '2026-11-28'],
  ['introduction-to-github-concepts', 'Introduction to GitHub Concepts', 'Programming', '2026-11-28'],
  ['introduction-to-git', 'Introduction to Git', 'Programming', '2026-11-28'],
  ['intermediate-deep-learning-with-pytorch', 'Intermediate Deep Learning with PyTorch', 'AI & Data', '2026-10-16'],
  ['writing-functions-in-python', 'Writing Functions in Python', 'Programming', '2026-09-15'],
  ['data-types-in-python', 'Data Types in Python', 'Programming', '2026-09-10', 'data-types-in-python'],
  ['intermediate-python-for-developers', 'Intermediate Python for Developers', 'Programming', '2026-09-06', 'intermediate-python-for-developers'],
  ['python-toolbox', 'Python Toolbox', 'AI & Data', '2026-09-06', 'python-toolbox'],
  ['understanding-cloud-computing', 'Understanding Cloud Computing', 'Other', '2026-09-04', 'understanding-cloud-computing'],
  ['introduction-to-python-for-developers', 'Introduction to Python for Developers', 'Programming', '2026-07-30', 'introduction-to-python-for-developers'],
  ['introduction-to-r', 'Introduction to R', 'AI & Data', '2026-04-18', 'free-introduction-to-r'],
  ['introduction-to-python', 'Introduction to Python', 'AI & Data', '2026-02-11', 'intro-to-python-for-data-science'],
]

export const credentials = courses.map(([id, title, category, completed, courseSlug]) => ({
  id,
  title,
  category,
  completed,
  issuer: 'DataCamp',
  courseHref: courseSlug && dataCamp + courseSlug,
  thumbnail: images[`../assets/credentials/${id}-thumb.webp`],
  image: images[`../assets/credentials/${id}.webp`],
}))
