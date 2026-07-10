import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useUser } from '../context/UserContext'

const SESSION_SELECT = '*, session_exercises(*, exercise:exercises(*), sets(*))'

function sortSession(session) {
  return {
    ...session,
    session_exercises: [...(session.session_exercises ?? [])]
      .sort((a, b) => a.reihenfolge - b.reihenfolge)
      .map((se) => ({
        ...se,
        sets: [...(se.sets ?? [])].sort((a, b) => a.satz_nr - b.satz_nr),
      })),
  }
}

export function useSessions() {
  const { activeUserId } = useUser()
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    if (!activeUserId) {
      setSessions([])
      setLoading(false)
      return
    }
    setLoading(true)
    const { data, error } = await supabase
      .from('workout_sessions')
      .select(SESSION_SELECT)
      .eq('user_id', activeUserId)
      .order('datum', { ascending: false })
    if (error) setError(error)
    else {
      setError(null)
      setSessions((data ?? []).map(sortSession))
    }
    setLoading(false)
  }, [activeUserId])

  useEffect(() => {
    load()
  }, [load])

  const saveSession = useCallback(
    async ({ datum, notiz, exercises }) => {
      if (!activeUserId) throw new Error('Kein aktiver Nutzer')
      const { data: session, error: sessionError } = await supabase
        .from('workout_sessions')
        .insert({ user_id: activeUserId, datum, notiz: notiz ?? '' })
        .select()
        .single()
      if (sessionError) throw sessionError

      const sessionExerciseRows = exercises.map((ex, i) => ({
        session_id: session.id,
        exercise_id: ex.exercise_id,
        reihenfolge: i,
      }))
      const { data: insertedExercises, error: exercisesError } = await supabase
        .from('session_exercises')
        .insert(sessionExerciseRows)
        .select()
        .order('reihenfolge')
      if (exercisesError) throw exercisesError

      const setRows = insertedExercises.flatMap((row, i) =>
        (exercises[i].sets ?? []).map((s, si) => ({
          session_exercise_id: row.id,
          satz_nr: si + 1,
          gewicht_kg: s.gewicht_kg ?? 0,
          wiederholungen: s.wiederholungen ?? 0,
        }))
      )
      if (setRows.length) {
        const { error: setsError } = await supabase.from('sets').insert(setRows)
        if (setsError) throw setsError
      }

      await load()
      return session
    },
    [activeUserId, load]
  )

  const deleteSession = useCallback(
    async (sessionId) => {
      const { error } = await supabase.from('workout_sessions').delete().eq('id', sessionId)
      if (error) throw error
      setSessions((prev) => prev.filter((s) => s.id !== sessionId))
    },
    []
  )

  return { sessions, loading, error, saveSession, deleteSession, refresh: load }
}
