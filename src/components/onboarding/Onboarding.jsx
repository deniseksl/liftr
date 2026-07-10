import { useState } from 'react'
import { useUser } from '../../context/UserContext'
import { KB_GEWICHTE_OPTIONEN, LEVELS, ZIEL_ICON, ZIELE } from '../../data/constants'

const STEP_TITLES = [
  'Wer bist du?',
  'Aktuelles Gewicht',
  'Dein Trainingsziel',
  'Erfahrungslevel',
  'Verfügbare Kettlebells',
  'Trainingshäufigkeit',
]

function StepShell({ step, total, title, children, canContinue, onBack, onNext, nextLabel }) {
  return (
    <div className="flex min-h-full flex-col px-5 py-8 sm:px-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="mb-8 flex items-center gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? 'bg-accent' : 'bg-surface-2'
              }`}
            />
          ))}
        </div>
        <h1 className="mb-8 text-2xl font-semibold text-text">{title}</h1>
        <div className="flex-1">{children}</div>
        <div className="mt-10 flex gap-3">
          {step > 0 && (
            <button
              onClick={onBack}
              className="rounded-xl border border-border px-5 py-3 text-sm text-text-muted transition-colors hover:border-text-muted"
            >
              Zurück
            </button>
          )}
          <button
            onClick={onNext}
            disabled={!canContinue}
            className="flex-1 rounded-xl bg-accent px-5 py-3 text-sm font-medium text-bg transition-opacity disabled:cursor-not-allowed disabled:opacity-30"
          >
            {nextLabel ?? 'Weiter'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Tile({ selected, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-colors ${
        selected
          ? 'border-accent bg-accent/10 text-text'
          : 'border-border bg-surface text-text-muted hover:border-text-muted'
      }`}
    >
      {icon && <span className="text-2xl">{icon}</span>}
      <span className="font-medium">{label}</span>
    </button>
  )
}

export default function Onboarding({ initial, onComplete }) {
  const { users, activeUserId, switchUser, saveProfile } = useUser()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    gewicht_kg: initial?.gewicht_kg ?? '',
    zielgewicht_kg: initial?.zielgewicht_kg ?? '',
    ziel: initial?.ziel ?? '',
    level: initial?.level ?? '',
    verfuegbare_kb_gewichte: initial?.verfuegbare_kb_gewichte ?? [],
    trainingstage_pro_woche: initial?.trainingstage_pro_woche ?? 3,
  })

  const update = (patch) => setForm((f) => ({ ...f, ...patch }))

  const toggleWeight = (w) => {
    update({
      verfuegbare_kb_gewichte: form.verfuegbare_kb_gewichte.includes(w)
        ? form.verfuegbare_kb_gewichte.filter((x) => x !== w)
        : [...form.verfuegbare_kb_gewichte, w].sort((a, b) => a - b),
    })
  }

  const canContinue = [
    Boolean(activeUserId),
    Number(form.gewicht_kg) > 0,
    Boolean(form.ziel),
    Boolean(form.level),
    form.verfuegbare_kb_gewichte.length > 0,
    form.trainingstage_pro_woche >= 1 && form.trainingstage_pro_woche <= 7,
  ][step]

  const isLast = step === STEP_TITLES.length - 1

  const handleNext = async () => {
    if (!isLast) {
      setStep((s) => s + 1)
      return
    }
    setSaving(true)
    try {
      await saveProfile({
        gewicht_kg: Number(form.gewicht_kg),
        zielgewicht_kg: form.zielgewicht_kg ? Number(form.zielgewicht_kg) : null,
        ziel: form.ziel,
        level: form.level,
        verfuegbare_kb_gewichte: form.verfuegbare_kb_gewichte,
        trainingstage_pro_woche: Number(form.trainingstage_pro_woche),
      })
      onComplete?.()
    } finally {
      setSaving(false)
    }
  }

  return (
    <StepShell
      step={step}
      total={STEP_TITLES.length}
      title={STEP_TITLES[step]}
      canContinue={Boolean(canContinue) && !saving}
      onBack={() => setStep((s) => s - 1)}
      onNext={handleNext}
      nextLabel={isLast ? (saving ? 'Speichern…' : onComplete ? 'Speichern' : 'Los geht’s') : 'Weiter'}
    >
      {step === 0 && (
        <div className="grid gap-3">
          {users.map((u) => (
            <Tile
              key={u.id}
              selected={u.id === activeUserId}
              onClick={() => switchUser(u.id)}
              icon="👤"
              label={u.name}
            />
          ))}
        </div>
      )}

      {step === 1 && (
        <div className="grid gap-5">
          <label className="grid gap-2 text-sm text-text-muted">
            Aktuelles Gewicht (kg)
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.1"
              value={form.gewicht_kg}
              onChange={(e) => update({ gewicht_kg: e.target.value })}
              placeholder="z.B. 68"
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-lg text-text outline-none focus:border-accent"
            />
          </label>
          <label className="grid gap-2 text-sm text-text-muted">
            Zielgewicht (kg) — optional
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.1"
              value={form.zielgewicht_kg}
              onChange={(e) => update({ zielgewicht_kg: e.target.value })}
              placeholder="optional"
              className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-lg text-text outline-none focus:border-accent"
            />
          </label>
        </div>
      )}

      {step === 2 && (
        <div className="grid grid-cols-2 gap-3">
          {ZIELE.map((z) => (
            <Tile
              key={z}
              selected={form.ziel === z}
              onClick={() => update({ ziel: z })}
              icon={ZIEL_ICON[z]}
              label={z}
            />
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="grid gap-3">
          {LEVELS.map((l) => (
            <Tile key={l} selected={form.level === l} onClick={() => update({ level: l })} label={l} />
          ))}
        </div>
      )}

      {step === 4 && (
        <div>
          <p className="mb-4 text-sm text-text-muted">Mehrfachauswahl möglich.</p>
          <div className="flex flex-wrap gap-2">
            {KB_GEWICHTE_OPTIONEN.map((w) => (
              <button
                key={w}
                onClick={() => toggleWeight(w)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  form.verfuegbare_kb_gewichte.includes(w)
                    ? 'border-accent bg-accent/10 text-text'
                    : 'border-border text-text-muted hover:border-text-muted'
                }`}
              >
                {w} kg
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="grid gap-4">
          <p className="text-sm text-text-muted">
            Wie oft möchtest du pro Woche trainieren? Keine festen Wochentage nötig.
          </p>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="1"
              max="7"
              value={form.trainingstage_pro_woche}
              onChange={(e) => update({ trainingstage_pro_woche: Number(e.target.value) })}
              className="flex-1"
            />
            <span className="w-14 text-center text-2xl font-semibold text-accent">
              {form.trainingstage_pro_woche}
            </span>
          </div>
        </div>
      )}
    </StepShell>
  )
}
