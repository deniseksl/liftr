import { useCallback, useEffect, useRef, useState } from 'react'

function formatMs(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

function playAlarm() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const beepAt = (t) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = 880
      gain.gain.value = 0.2
      osc.start(t)
      osc.stop(t + 0.15)
    }
    const now = ctx.currentTime
    beepAt(now)
    beepAt(now + 0.25)
    beepAt(now + 0.5)
  } catch {
    // AudioContext nicht verfügbar - kein akustisches Signal
  }
  if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200])
}

export default function TimerWidget() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('countdown')
  const [countdownTarget, setCountdownTarget] = useState(60)
  const [running, setRunning] = useState(false)
  const [accumulatedMs, setAccumulatedMs] = useState(0)
  const [now, setNow] = useState(Date.now())
  const startedAtRef = useRef(null)
  const alarmFiredRef = useRef(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setNow(Date.now()), 200)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running])

  const elapsedMs = accumulatedMs + (running ? now - startedAtRef.current : 0)
  const targetMs = countdownTarget * 1000
  const remainingMs = mode === 'countdown' ? Math.max(0, targetMs - elapsedMs) : null

  useEffect(() => {
    if (mode === 'countdown' && running && remainingMs === 0 && !alarmFiredRef.current) {
      alarmFiredRef.current = true
      setRunning(false)
      setAccumulatedMs(targetMs)
      playAlarm()
    }
  }, [mode, running, remainingMs, targetMs])

  const start = useCallback(() => {
    if (mode === 'countdown' && remainingMs === 0) {
      setAccumulatedMs(0)
      alarmFiredRef.current = false
    }
    startedAtRef.current = Date.now()
    setNow(Date.now())
    setRunning(true)
  }, [mode, remainingMs])

  const pause = useCallback(() => {
    setAccumulatedMs((acc) => acc + (Date.now() - startedAtRef.current))
    setRunning(false)
  }, [])

  const reset = useCallback(() => {
    setRunning(false)
    setAccumulatedMs(0)
    alarmFiredRef.current = false
    setNow(Date.now())
  }, [])

  const switchMode = (m) => {
    setMode(m)
    reset()
  }

  const displayMs = mode === 'countdown' ? remainingMs : elapsedMs
  const isActive = running || elapsedMs > 0

  return (
    <div className="fixed bottom-20 right-4 z-40 sm:bottom-6">
      {open && (
        <div className="mb-3 w-64 rounded-2xl border border-border bg-surface p-4 shadow-2xl">
          <div className="mb-3 flex gap-1 rounded-lg bg-surface-2 p-1 text-xs">
            <button
              onClick={() => switchMode('countdown')}
              className={`flex-1 rounded-md py-1.5 font-medium transition-colors ${
                mode === 'countdown' ? 'bg-surface text-text' : 'text-text-muted'
              }`}
            >
              Countdown
            </button>
            <button
              onClick={() => switchMode('stopwatch')}
              className={`flex-1 rounded-md py-1.5 font-medium transition-colors ${
                mode === 'stopwatch' ? 'bg-surface text-text' : 'text-text-muted'
              }`}
            >
              Stoppuhr
            </button>
          </div>

          <p className="mb-3 text-center font-mono text-3xl tabular-nums text-text">
            {formatMs(displayMs)}
          </p>

          {mode === 'countdown' && !running && (
            <input
              type="range"
              min="5"
              max="600"
              step="5"
              value={countdownTarget}
              onChange={(e) => {
                setCountdownTarget(Number(e.target.value))
                reset()
              }}
              className="mb-3 w-full"
            />
          )}

          <div className="flex gap-2">
            <button
              onClick={running ? pause : start}
              className="flex-1 rounded-lg bg-accent py-2 text-sm font-medium text-bg"
            >
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              onClick={reset}
              className="rounded-lg border border-border px-3 py-2 text-sm text-text-muted hover:border-text-muted"
            >
              Reset
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Timer"
        className={`flex h-12 w-12 items-center justify-center rounded-full border shadow-lg transition-colors ${
          isActive ? 'border-accent bg-accent/15 text-accent' : 'border-border bg-surface text-text-muted'
        }`}
      >
        ⏱
      </button>
    </div>
  )
}
