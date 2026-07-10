import { useCallback, useState } from 'react'

let tempIdCounter = 0
function nextTempId() {
  tempIdCounter += 1
  return `tmp-${tempIdCounter}`
}

const emptySet = () => ({ gewicht_kg: '', wiederholungen: '' })

export function useWorkoutSession() {
  const [items, setItems] = useState([])
  const [notiz, setNotiz] = useState('')

  const addExercise = useCallback((exercise) => {
    setItems((prev) => [...prev, { tempId: nextTempId(), exercise, sets: [emptySet()] }])
  }, [])

  const removeExercise = useCallback((tempId) => {
    setItems((prev) => prev.filter((it) => it.tempId !== tempId))
  }, [])

  const reorder = useCallback((fromId, toId) => {
    setItems((prev) => {
      const fromIndex = prev.findIndex((it) => it.tempId === fromId)
      const toIndex = prev.findIndex((it) => it.tempId === toId)
      if (fromIndex === -1 || toIndex === -1) return prev
      const next = [...prev]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      return next
    })
  }, [])

  const addSet = useCallback((tempId) => {
    setItems((prev) =>
      prev.map((it) => (it.tempId === tempId ? { ...it, sets: [...it.sets, emptySet()] } : it))
    )
  }, [])

  const removeSet = useCallback((tempId, setIndex) => {
    setItems((prev) =>
      prev.map((it) =>
        it.tempId === tempId ? { ...it, sets: it.sets.filter((_, i) => i !== setIndex) } : it
      )
    )
  }, [])

  const updateSet = useCallback((tempId, setIndex, field, value) => {
    setItems((prev) =>
      prev.map((it) =>
        it.tempId === tempId
          ? { ...it, sets: it.sets.map((s, i) => (i === setIndex ? { ...s, [field]: value } : s)) }
          : it
      )
    )
  }, [])

  const reset = useCallback(() => {
    setItems([])
    setNotiz('')
  }, [])

  const toPayload = useCallback(
    (datum) => ({
      datum,
      notiz,
      exercises: items.map((it) => ({
        exercise_id: it.exercise.id,
        sets: it.sets
          .filter((s) => s.gewicht_kg !== '' || s.wiederholungen !== '')
          .map((s) => ({
            gewicht_kg: s.gewicht_kg === '' ? 0 : Number(s.gewicht_kg),
            wiederholungen: s.wiederholungen === '' ? 0 : Number(s.wiederholungen),
          })),
      })),
    }),
    [items, notiz]
  )

  return {
    items,
    notiz,
    setNotiz,
    addExercise,
    removeExercise,
    reorder,
    addSet,
    removeSet,
    updateSet,
    reset,
    toPayload,
    isEmpty: items.length === 0,
  }
}
