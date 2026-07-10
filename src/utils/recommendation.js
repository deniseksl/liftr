import { LEVEL_INDEX, MUSKELGRUPPEN } from '../data/constants'

const RECENT_SESSIONS_WINDOW = 5

function muscleGroupCounts(recentSessions) {
  const counts = Object.fromEntries(MUSKELGRUPPEN.map((m) => [m, 0]))
  for (const session of recentSessions) {
    for (const se of session.session_exercises ?? []) {
      const gruppe = se.exercise?.muskelgruppe
      if (gruppe && gruppe in counts) counts[gruppe] += 1
    }
  }
  return counts
}

export function getRecommendations({ exercises, favoriteIds, sessions, level, limit = 6 }) {
  const maxLevelIndex = level ? LEVEL_INDEX[level] : LEVEL_INDEX['Erfahren']
  const eligible = exercises.filter((e) => LEVEL_INDEX[e.schwierigkeit] <= maxLevelIndex)

  const recent = sessions.slice(0, RECENT_SESSIONS_WINDOW)
  const counts = muscleGroupCounts(recent)
  const sortedGroups = [...MUSKELGRUPPEN].sort((a, b) => counts[a] - counts[b])
  const underrepresented = new Set(sortedGroups.slice(0, Math.ceil(MUSKELGRUPPEN.length / 2)))

  const scored = eligible.map((exercise) => {
    const isFavorite = favoriteIds.has(exercise.id)
    const isUnderrepresented = underrepresented.has(exercise.muskelgruppe)
    const score = (isFavorite ? 10 : 0) + (isUnderrepresented ? 5 : 0) - counts[exercise.muskelgruppe]
    return { exercise, isFavorite, isUnderrepresented, score }
  })

  scored.sort((a, b) => b.score - a.score || a.exercise.name.localeCompare(b.exercise.name))

  return scored.slice(0, limit)
}
