import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export default function SessionExerciseItem({ item, onRemove, onAddSet, onRemoveSet, onUpdateSet }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.tempId,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-2xl border border-border bg-surface p-4"
    >
      <div className="flex items-center gap-2">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none px-1 text-text-muted active:cursor-grabbing"
          aria-label="Reihenfolge ändern"
        >
          ⠿
        </button>
        <h4 className="flex-1 font-medium text-text">{item.exercise.name}</h4>
        <button
          onClick={() => onRemove(item.tempId)}
          className="text-text-muted hover:text-text"
          aria-label="Übung entfernen"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 grid gap-2">
        <div className="grid grid-cols-[1.5rem_1fr_1fr_1.5rem] items-center gap-2 text-xs text-text-muted">
          <span>Satz</span>
          <span>kg</span>
          <span>Wdh.</span>
          <span />
        </div>
        {item.sets.map((set, i) => (
          <div key={i} className="grid grid-cols-[1.5rem_1fr_1fr_1.5rem] items-center gap-2">
            <span className="text-sm text-text-muted">{i + 1}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.5"
              value={set.gewicht_kg}
              onChange={(e) => onUpdateSet(item.tempId, i, 'gewicht_kg', e.target.value)}
              placeholder="0"
              className="w-full min-w-0 rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-sm text-text outline-none focus:border-accent"
            />
            <input
              type="number"
              inputMode="numeric"
              min="0"
              step="1"
              value={set.wiederholungen}
              onChange={(e) => onUpdateSet(item.tempId, i, 'wiederholungen', e.target.value)}
              placeholder="0"
              className="w-full min-w-0 rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-sm text-text outline-none focus:border-accent"
            />
            <button
              onClick={() => onRemoveSet(item.tempId, i)}
              className="text-text-muted hover:text-text"
              aria-label="Satz entfernen"
            >
              ✕
            </button>
          </div>
        ))}
        <button
          onClick={() => onAddSet(item.tempId)}
          className="mt-1 justify-self-start rounded-lg border border-border px-3 py-1.5 text-xs text-text-muted hover:border-text-muted"
        >
          + Satz
        </button>
      </div>
    </div>
  )
}
