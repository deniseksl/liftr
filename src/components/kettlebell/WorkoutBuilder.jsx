import { useState } from 'react'
import { DndContext, closestCenter } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import SessionExerciseItem from './SessionExerciseItem'

export default function WorkoutBuilder({ session, onSave }) {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      session.reorder(active.id, over.id)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave(session.toPayload(new Date().toISOString().slice(0, 10)))
      session.reset()
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-text">Aktuelle Session</h2>
        {session.items.length > 0 && (
          <span className="text-xs text-text-muted">{session.items.length} Übungen</span>
        )}
      </div>

      {session.isEmpty ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-text-muted">
          Füge Übungen aus der Bibliothek hinzu, um dein Workout zusammenzustellen.
        </p>
      ) : (
        <>
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={session.items.map((it) => it.tempId)}
              strategy={verticalListSortingStrategy}
            >
              <div className="grid gap-3">
                {session.items.map((item) => (
                  <SessionExerciseItem
                    key={item.tempId}
                    item={item}
                    onRemove={session.removeExercise}
                    onAddSet={session.addSet}
                    onRemoveSet={session.removeSet}
                    onUpdateSet={session.updateSet}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <label className="mt-4 grid gap-1.5 text-sm text-text-muted">
            Notiz (optional)
            <textarea
              value={session.notiz}
              onChange={(e) => session.setNotiz(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-text outline-none focus:border-accent"
            />
          </label>

          <button
            onClick={handleSave}
            disabled={saving}
            className="mt-4 w-full rounded-xl bg-accent px-4 py-3 text-sm font-medium text-bg disabled:opacity-50"
          >
            {saving ? 'Speichert…' : 'Workout speichern'}
          </button>
        </>
      )}

      {saved && (
        <p className="mt-3 text-center text-sm text-accent-2">Workout gespeichert ✓</p>
      )}
    </div>
  )
}
