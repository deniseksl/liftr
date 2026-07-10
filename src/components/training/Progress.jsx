import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useSessions } from '../../hooks/useSessions'
import { sessionExerciseVolume } from '../../utils/volume'
import { weeklyFrequency } from '../../utils/frequency'

const chartColors = { accent: '#c98a3e', grid: '#2a2f34', text: '#8b9198' }

export default function Progress() {
  const { sessions, loading } = useSessions()

  const exerciseOptions = useMemo(() => {
    const map = new Map()
    for (const session of sessions) {
      for (const se of session.session_exercises) {
        if (se.exercise) map.set(se.exercise.id, se.exercise.name)
      }
    }
    return [...map.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
  }, [sessions])

  const [exerciseId, setExerciseId] = useState('')
  const activeExerciseId = exerciseId || exerciseOptions[0]?.id

  const exerciseData = useMemo(() => {
    if (!activeExerciseId) return []
    const rows = []
    for (const session of [...sessions].reverse()) {
      for (const se of session.session_exercises) {
        if (se.exercise?.id !== activeExerciseId) continue
        const maxWeight = Math.max(0, ...se.sets.map((s) => s.gewicht_kg ?? 0))
        rows.push({
          date: new Date(session.datum).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
          maxWeight,
          volume: sessionExerciseVolume(se),
        })
      }
    }
    return rows
  }, [sessions, activeExerciseId])

  const frequency = useMemo(() => weeklyFrequency(sessions), [sessions])

  if (loading) return <p className="text-sm text-text-muted">Fortschritt wird geladen…</p>

  return (
    <div className="grid gap-8">
      <div>
        <h2 className="mb-3 text-lg font-semibold text-text">Trainingsfrequenz</h2>
        <p className="mb-2 text-xs text-text-muted">Workouts pro Woche, letzte 8 Wochen</p>
        <div className="h-40 rounded-2xl border border-border bg-surface p-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frequency}>
              <CartesianGrid stroke={chartColors.grid} vertical={false} />
              <XAxis dataKey="label" stroke={chartColors.text} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={chartColors.text} fontSize={11} tickLine={false} axisLine={false} width={24} allowDecimals={false} />
              <Tooltip contentStyle={{ background: '#16191c', border: '1px solid #2a2f34', fontSize: 12 }} />
              <Bar dataKey="count" fill={chartColors.accent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-text">Übungsfortschritt</h2>
          {exerciseOptions.length > 0 && (
            <select
              value={activeExerciseId}
              onChange={(e) => setExerciseId(e.target.value)}
              className="min-w-0 max-w-[55%] rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-muted"
            >
              {exerciseOptions.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {exerciseData.length === 0 ? (
          <p className="text-sm text-text-muted">
            Noch keine Daten. Protokolliere ein Workout, um Fortschritt zu sehen.
          </p>
        ) : (
          <div className="grid gap-4">
            <div>
              <p className="mb-2 text-xs text-text-muted">Maximalgewicht pro Session (kg)</p>
              <div className="h-40 rounded-2xl border border-border bg-surface p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={exerciseData}>
                    <CartesianGrid stroke={chartColors.grid} vertical={false} />
                    <XAxis dataKey="date" stroke={chartColors.text} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartColors.text} fontSize={11} tickLine={false} axisLine={false} width={24} />
                    <Tooltip contentStyle={{ background: '#16191c', border: '1px solid #2a2f34', fontSize: 12 }} />
                    <Line type="monotone" dataKey="maxWeight" stroke={chartColors.accent} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs text-text-muted">Volumen pro Session (kg × Wdh.)</p>
              <div className="h-40 rounded-2xl border border-border bg-surface p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={exerciseData}>
                    <CartesianGrid stroke={chartColors.grid} vertical={false} />
                    <XAxis dataKey="date" stroke={chartColors.text} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={chartColors.text} fontSize={11} tickLine={false} axisLine={false} width={32} />
                    <Tooltip contentStyle={{ background: '#16191c', border: '1px solid #2a2f34', fontSize: 12 }} />
                    <Line type="monotone" dataKey="volume" stroke="#4f7a68" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
