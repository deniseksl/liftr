import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useExercises } from '../hooks/useExercises'
import { useSessions } from '../hooks/useSessions'
import { useWorkoutSession } from '../hooks/useWorkoutSession'
import ExerciseLibrary from '../components/kettlebell/ExerciseLibrary'
import WorkoutBuilder from '../components/kettlebell/WorkoutBuilder'

export default function Kettlebell() {
  const exercisesState = useExercises()
  const { saveSession } = useSessions()
  const session = useWorkoutSession()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const [tab, setTab] = useState(searchParams.get('tab') === 'session' ? 'session' : 'library')
  const consumedPreset = useRef(false)

  useEffect(() => {
    const presetId = location.state?.presetExerciseId
    if (!presetId || exercisesState.loading || consumedPreset.current) return
    const exercise = exercisesState.exercises.find((e) => e.id === presetId)
    if (exercise) {
      consumedPreset.current = true
      session.addExercise(exercise)
      setTab('session')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state, exercisesState.loading])

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex gap-2 sm:hidden">
        <button
          onClick={() => setTab('library')}
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
            tab === 'library' ? 'bg-surface-2 text-text' : 'text-text-muted'
          }`}
        >
          Bibliothek
        </button>
        <button
          onClick={() => setTab('session')}
          className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
            tab === 'session' ? 'bg-surface-2 text-text' : 'text-text-muted'
          }`}
        >
          Session {session.items.length > 0 && `(${session.items.length})`}
        </button>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div className={tab === 'library' ? 'block' : 'hidden sm:block'}>
          <ExerciseLibrary exercisesState={exercisesState} onAddToSession={session.addExercise} />
        </div>
        <div className={tab === 'session' ? 'block' : 'hidden sm:block'}>
          <div className="sm:sticky sm:top-6">
            <WorkoutBuilder session={session} onSave={saveSession} />
          </div>
        </div>
      </div>
    </div>
  )
}
