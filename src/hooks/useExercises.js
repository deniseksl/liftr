import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useUser } from '../context/UserContext'

export function useExercises() {
  const { activeUserId } = useUser()
  const [exercises, setExercises] = useState([])
  const [favoriteIds, setFavoriteIds] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const [exercisesRes, favoritesRes] = await Promise.all([
      supabase.from('exercises').select('*').order('name'),
      activeUserId
        ? supabase.from('favorites').select('exercise_id').eq('user_id', activeUserId)
        : Promise.resolve({ data: [], error: null }),
    ])
    if (exercisesRes.error) setError(exercisesRes.error)
    else setExercises(exercisesRes.data ?? [])
    if (!favoritesRes.error) {
      setFavoriteIds(new Set((favoritesRes.data ?? []).map((f) => f.exercise_id)))
    }
    setLoading(false)
  }, [activeUserId])

  useEffect(() => {
    load()
  }, [load])

  const toggleFavorite = useCallback(
    async (exerciseId) => {
      if (!activeUserId) return
      const isFav = favoriteIds.has(exerciseId)
      if (isFav) {
        setFavoriteIds((prev) => {
          const next = new Set(prev)
          next.delete(exerciseId)
          return next
        })
        await supabase.from('favorites').delete().eq('user_id', activeUserId).eq('exercise_id', exerciseId)
      } else {
        setFavoriteIds((prev) => new Set(prev).add(exerciseId))
        await supabase.from('favorites').insert({ user_id: activeUserId, exercise_id: exerciseId })
      }
    },
    [activeUserId, favoriteIds]
  )

  const createExercise = useCallback(async (fields) => {
    const { data, error } = await supabase
      .from('exercises')
      .insert({ ...fields, ist_seed: false })
      .select()
      .single()
    if (error) throw error
    setExercises((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
    return data
  }, [])

  const updateExercise = useCallback(async (id, fields) => {
    const { data, error } = await supabase.from('exercises').update(fields).eq('id', id).select().single()
    if (error) throw error
    setExercises((prev) => prev.map((e) => (e.id === id ? data : e)))
    return data
  }, [])

  return {
    exercises,
    favoriteIds,
    loading,
    error,
    toggleFavorite,
    createExercise,
    updateExercise,
    refresh: load,
  }
}
