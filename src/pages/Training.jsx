import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Recommendations from '../components/training/Recommendations'
import History from '../components/training/History'
import Progress from '../components/training/Progress'

const TABS = [
  { id: 'heute', label: 'Heute' },
  { id: 'verlauf', label: 'Verlauf' },
  { id: 'fortschritt', label: 'Fortschritt' },
]

export default function Training() {
  const [tab, setTab] = useState('heute')
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex gap-1 rounded-xl bg-surface-2 p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              tab === t.id ? 'bg-surface text-text' : 'text-text-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'heute' && (
        <div className="grid gap-6">
          <button
            onClick={() => navigate('/kettlebell?tab=session')}
            className="rounded-2xl bg-accent px-5 py-4 text-left font-medium text-bg"
          >
            Neues Workout starten →
          </button>
          <Recommendations />
        </div>
      )}

      {tab === 'verlauf' && <History />}
      {tab === 'fortschritt' && <Progress />}
    </div>
  )
}
