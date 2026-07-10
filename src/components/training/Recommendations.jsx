import { useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { useExercises } from '../../hooks/useExercises'
import { useSessions } from '../../hooks/useSessions'
import { getRecommendations } from '../../utils/recommendation'

export default function Recommendations() {
  const { profile } = useUser()
  const { exercises, favoriteIds, loading: exercisesLoading } = useExercises()
  const { sessions, loading: sessionsLoading } = useSessions()
  const navigate = useNavigate()

  if (exercisesLoading || sessionsLoading) {
    return <p className="text-sm text-text-muted">Empfehlungen werden geladen…</p>
  }

  const recommendations = getRecommendations({
    exercises,
    favoriteIds,
    sessions,
    level: profile?.level,
  })

  if (!recommendations.length) {
    return <p className="text-sm text-text-muted">Noch keine Übungen verfügbar.</p>
  }

  const addToWorkout = (exercise) => {
    navigate('/kettlebell', { state: { presetExerciseId: exercise.id } })
  }

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-text">Für dich empfohlen</h2>
      <div className="grid gap-3">
        {recommendations.map(({ exercise, isFavorite, isUnderrepresented }) => (
          <button
            key={exercise.id}
            onClick={() => addToWorkout(exercise)}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4 text-left transition-colors hover:border-text-muted"
          >
            <div>
              <p className="font-medium text-text">{exercise.name}</p>
              <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-text-muted">
                <span className="rounded-full bg-surface-2 px-2 py-0.5">{exercise.muskelgruppe}</span>
                {isFavorite && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-accent">★ Favorit</span>}
                {isUnderrepresented && (
                  <span className="rounded-full bg-accent-2/15 px-2 py-0.5 text-accent-2">
                    lange nicht trainiert
                  </span>
                )}
              </div>
            </div>
            <span className="text-text-muted">→</span>
          </button>
        ))}
      </div>
    </div>
  )
}
