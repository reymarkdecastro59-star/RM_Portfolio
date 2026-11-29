function readPoints(command, width, height, top) {
  const pairs = command.matchAll(/(-?[\d.]+)(%|px)\s+(-?[\d.]+)(%|px)/g)
  return Array.from(pairs, ([, x, xUnit, y, yUnit]) => [
    xUnit === '%' ? Number(x) * width / 100 : Number(x),
    top + (yUnit === '%' ? Number(y) * height / 100 : Number(y)),
  ])
}

function cubic(t, start, a, b, end) {
  const s = 1 - t
  return s ** 3 * start + 3 * s ** 2 * t * a + 3 * s * t ** 2 * b + t ** 3 * end
}

function findCurveY(x, [start, a, b, end]) {
  // The CSS contour runs from the right edge to the left edge.
  let low = 0
  let high = 1
  for (let step = 0; step < 15; step += 1) {
    const t = (low + high) / 2
    if (cubic(t, start[0], a[0], b[0], end[0]) > x) low = t
    else high = t
  }
  return cubic((low + high) / 2, start[1], a[1], b[1], end[1])
}

export function readOpeningTrail(intro) {
  const cream = getComputedStyle(intro, '::before')
  const width = intro.clientWidth
  const height = parseFloat(cream.height)
  const top = parseFloat(cream.top)
  const path = cream.clipPath
  const points = command => readPoints(command, width, height, top)

  if (path.startsWith('shape(')) {
    const [, , edge, ...commands] = path.split(',')
    let [start] = points(edge)
    const curves = []
    for (const command of commands) {
      if (!command.trimStart().startsWith('curve to')) break
      const [end, a, b] = points(command)
      if (!start || !end || !a || !b) break
      curves.push([start, a, b, end])
      start = end
    }
    if (curves.length) {
      return x => findCurveY(x, curves.find(([, , , end]) => x >= end[0]) ?? curves.at(-1))
    }
  }

  // Browsers without shape() use the Intro's polygon fallback.
  const edge = points(path).slice(2)
  if (path.startsWith('polygon(') && edge.length > 1) {
    return x => {
      const index = edge.findIndex(([endX], i) => i > 0 && x >= endX)
      const [startX, startY] = edge[index - 1]
      const [endX, endY] = edge[index]
      return startY + (endY - startY) * (startX - x) / (startX - endX)
    }
  }

  return x => intro.clientHeight * (0.61 - 0.43 * x / width)
}
