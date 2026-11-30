// Fit one monotone cubic to each coordinate. At a waypoint the two
// adjacent segments share a velocity, and a held channel stays perfectly still.
function fitChannel(times, values) {
  const speeds = values.slice(1).map((value, index) =>
    (value - values[index]) / (times[index + 1] - times[index]))
  const slopes = values.map((_, index) => {
    const before = speeds[index - 1]
    const after = speeds[index]
    if (!before || !after || Math.sign(before) !== Math.sign(after)) return 0
    const previousSpan = times[index] - times[index - 1]
    const nextSpan = times[index + 1] - times[index]
    const beforeWeight = 2 * nextSpan + previousSpan
    const afterWeight = nextSpan + 2 * previousSpan
    return (beforeWeight + afterWeight) / (beforeWeight / before + afterWeight / after)
  })
  return speeds.map((_, index) => {
    const start = values[index]
    const delta = values[index + 1] - start
    const span = times[index + 1] - times[index]
    const a = slopes[index] * span
    const b = slopes[index + 1] * span
    return [start, a, 3 * delta - 2 * a - b, a + b - 2 * delta]
  })
}

function fitPath(frames) {
  const times = frames.map(([time]) => time)
  const channels = frames[0].slice(1).map((_, index) =>
    fitChannel(times, frames.map(frame => frame[index + 1])))
  return progress => {
    const next = times.findIndex(time => time > progress)
    if (next < 0) return frames.at(-1).slice(1)
    const index = Math.max(0, next - 1)
    const t = (progress - times[index]) / (times[index + 1] - times[index])
    return channels.map(channel => {
      const [start, a, b, c] = channel[index]
      return start + t * (a + t * (b + t * c))
    })
  }
}

export function addScrollPath(timeline, { at, duration, measureFrames, draw, clear }) {
  const state = { progress: 0 }
  let sample
  const render = () => draw(sample(state.progress))
  const refresh = () => {
    sample = fitPath(measureFrames())
    render()
  }
  refresh()
  timeline.to(state, { progress: 1, duration, onUpdate: render }, at)

  return { refresh, clear }
}
