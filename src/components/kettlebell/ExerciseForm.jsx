import { useState } from 'react'
import { LEVELS, MUSKELGRUPPEN } from '../../data/constants'

export default function ExerciseForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    muskelgruppe: initial?.muskelgruppe ?? MUSKELGRUPPEN[0],
    schwierigkeit: initial?.schwierigkeit ?? LEVELS[0],
    beschreibung: initial?.beschreibung ?? '',
  })
  const [saving, setSaving] = useState(false)

  const update = (patch) => setForm((f) => ({ ...f, ...patch }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try {
      await onSave(form)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <label className="grid gap-1.5 text-sm text-text-muted">
        Name
        <input
          value={form.name}
          onChange={(e) => update({ name: e.target.value })}
          required
          className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text outline-none focus:border-accent"
        />
      </label>

      <label className="grid gap-1.5 text-sm text-text-muted">
        Muskelgruppe
        <select
          value={form.muskelgruppe}
          onChange={(e) => update({ muskelgruppe: e.target.value })}
          className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text outline-none focus:border-accent"
        >
          {MUSKELGRUPPEN.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-sm text-text-muted">
        Schwierigkeit
        <select
          value={form.schwierigkeit}
          onChange={(e) => update({ schwierigkeit: e.target.value })}
          className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text outline-none focus:border-accent"
        >
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </label>

      <label className="grid gap-1.5 text-sm text-text-muted">
        Beschreibung
        <textarea
          value={form.beschreibung}
          onChange={(e) => update({ beschreibung: e.target.value })}
          rows={3}
          className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-text outline-none focus:border-accent"
        />
      </label>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm text-text-muted hover:border-text-muted"
        >
          Abbrechen
        </button>
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-bg disabled:opacity-50"
        >
          {saving ? 'Speichern…' : 'Speichern'}
        </button>
      </div>
    </form>
  )
}
