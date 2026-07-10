export default function ExerciseCard({ exercise, isFavorite, onToggleFavorite, onAdd, onEdit, badge }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-medium text-text">{exercise.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
            <span className="rounded-full bg-surface-2 px-2 py-0.5">{exercise.muskelgruppe}</span>
            <span className="rounded-full bg-surface-2 px-2 py-0.5">{exercise.schwierigkeit}</span>
            {badge && <span className="rounded-full bg-accent/15 px-2 py-0.5 text-accent">{badge}</span>}
          </div>
        </div>
        <button
          onClick={() => onToggleFavorite(exercise.id)}
          aria-label="Favorit umschalten"
          className={`text-xl leading-none transition-colors ${
            isFavorite ? 'text-accent' : 'text-text-muted hover:text-text'
          }`}
        >
          {isFavorite ? '★' : '☆'}
        </button>
      </div>
      {exercise.beschreibung && (
        <p className="mt-2 text-sm leading-relaxed text-text-muted">{exercise.beschreibung}</p>
      )}
      <div className="mt-3 flex gap-2">
        {onAdd && (
          <button
            onClick={() => onAdd(exercise)}
            className="rounded-lg bg-accent/15 px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:bg-accent/25"
          >
            + Zur Session
          </button>
        )}
        {onEdit && !exercise.ist_seed && (
          <button
            onClick={() => onEdit(exercise)}
            className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-text-muted"
          >
            Bearbeiten
          </button>
        )}
      </div>
    </div>
  )
}
