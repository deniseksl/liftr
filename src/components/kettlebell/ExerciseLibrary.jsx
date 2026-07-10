import { useMemo, useState } from 'react'
import { MUSKELGRUPPEN, LEVELS } from '../../data/constants'
import ExerciseCard from './ExerciseCard'
import ExerciseForm from './ExerciseForm'
import Modal from '../layout/Modal'

export default function ExerciseLibrary({ exercisesState, onAddToSession }) {
  const { exercises, favoriteIds, loading, toggleFavorite, createExercise, updateExercise } = exercisesState
  const [search, setSearch] = useState('')
  const [muskelgruppe, setMuskelgruppe] = useState('')
  const [schwierigkeit, setSchwierigkeit] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return exercises.filter((e) => {
      if (q && !e.name.toLowerCase().includes(q)) return false
      if (muskelgruppe && e.muskelgruppe !== muskelgruppe) return false
      if (schwierigkeit && e.schwierigkeit !== schwierigkeit) return false
      if (onlyFavorites && !favoriteIds.has(e.id)) return false
      return true
    })
  }, [exercises, search, muskelgruppe, schwierigkeit, onlyFavorites, favoriteIds])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }
  const openEdit = (exercise) => {
    setEditing(exercise)
    setFormOpen(true)
  }

  const handleSave = async (fields) => {
    if (editing) await updateExercise(editing.id, fields)
    else await createExercise(fields)
    setFormOpen(false)
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-text">Übungsbibliothek</h2>
        <button
          onClick={openCreate}
          className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-bg"
        >
          + Übung
        </button>
      </div>

      <div className="mb-4 grid gap-2.5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Übung suchen…"
          className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-text outline-none focus:border-accent"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={muskelgruppe}
            onChange={(e) => setMuskelgruppe(e.target.value)}
            className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-muted"
          >
            <option value="">Alle Muskelgruppen</option>
            {MUSKELGRUPPEN.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={schwierigkeit}
            onChange={(e) => setSchwierigkeit(e.target.value)}
            className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-muted"
          >
            <option value="">Alle Level</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <button
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
              onlyFavorites ? 'border-accent text-accent' : 'border-border text-text-muted'
            }`}
          >
            ★ Favoriten
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-text-muted">Lädt…</p>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-text-muted">Keine Übungen gefunden.</p>
      ) : (
        <div className="grid gap-3">
          {filtered.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exercise={exercise}
              isFavorite={favoriteIds.has(exercise.id)}
              onToggleFavorite={toggleFavorite}
              onAdd={onAddToSession}
              onEdit={openEdit}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <Modal title={editing ? 'Übung bearbeiten' : 'Neue Übung'} onClose={() => setFormOpen(false)}>
          <ExerciseForm initial={editing} onSave={handleSave} onCancel={() => setFormOpen(false)} />
        </Modal>
      )}
    </div>
  )
}
