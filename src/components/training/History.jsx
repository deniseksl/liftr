import { useState } from 'react'
import { useSessions } from '../../hooks/useSessions'
import { sessionExerciseVolume, sessionVolume } from '../../utils/volume'

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export default function History() {
  const { sessions, loading, deleteSession } = useSessions()
  const [openId, setOpenId] = useState(null)

  if (loading) return <p className="text-sm text-text-muted">Verlauf wird geladen…</p>
  if (!sessions.length)
    return <p className="text-sm text-text-muted">Noch keine Workouts protokolliert.</p>

  return (
    <div className="grid gap-3">
      {sessions.map((session) => {
        const open = openId === session.id
        return (
          <div key={session.id} className="rounded-2xl border border-border bg-surface p-4">
            <button
              onClick={() => setOpenId(open ? null : session.id)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <div>
                <p className="font-medium text-text">{formatDate(session.datum)}</p>
                <p className="text-xs text-text-muted">
                  {session.session_exercises.length} Übungen · {sessionVolume(session).toLocaleString('de-DE')} kg Volumen
                </p>
              </div>
              <span className="text-text-muted">{open ? '−' : '+'}</span>
            </button>

            {open && (
              <div className="mt-3 grid gap-2 border-t border-border pt-3">
                {session.session_exercises.map((se) => (
                  <div key={se.id} className="text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-text">{se.exercise?.name ?? 'Übung entfernt'}</span>
                      <span className="text-text-muted">
                        {sessionExerciseVolume(se).toLocaleString('de-DE')} kg
                      </span>
                    </div>
                    <p className="text-xs text-text-muted">
                      {se.sets.map((s) => `${s.gewicht_kg}kg×${s.wiederholungen}`).join(', ')}
                    </p>
                  </div>
                ))}
                {session.notiz && <p className="text-xs italic text-text-muted">„{session.notiz}“</p>}
                <button
                  onClick={() => deleteSession(session.id)}
                  className="mt-2 justify-self-start text-xs text-text-muted hover:text-accent"
                >
                  Session löschen
                </button>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
