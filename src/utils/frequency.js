function startOfWeek(dateStr) {
  const d = new Date(dateStr)
  const day = (d.getDay() + 6) % 7 // Monday = 0
  d.setDate(d.getDate() - day)
  d.setHours(0, 0, 0, 0)
  return d
}

export function weeklyFrequency(sessions, weeks = 8) {
  const now = startOfWeek(new Date().toISOString().slice(0, 10))
  const buckets = []
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const start = new Date(now)
    start.setDate(start.getDate() - i * 7)
    buckets.push({ start, count: 0 })
  }
  for (const session of sessions) {
    const weekStart = startOfWeek(session.datum)
    const bucket = buckets.find((b) => b.start.getTime() === weekStart.getTime())
    if (bucket) bucket.count += 1
  }
  return buckets.map((b) => ({
    label: `${b.start.getDate()}.${b.start.getMonth() + 1}.`,
    count: b.count,
  }))
}
