import { NavLink } from 'react-router-dom'

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-around px-4 py-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs transition-colors ${
              isActive ? 'text-accent' : 'text-text-muted'
            }`
          }
        >
          <span className="text-lg">🏋️</span>
          Training
        </NavLink>

        <NavLink
          to="/kettlebell?tab=session"
          className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-bg shadow-lg"
          aria-label="Neues Workout starten"
        >
          +
        </NavLink>

        <NavLink
          to="/kettlebell"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1.5 text-xs transition-colors ${
              isActive ? 'text-accent' : 'text-text-muted'
            }`
          }
        >
          <span className="text-lg">🏺</span>
          Kettlebell
        </NavLink>
      </div>
    </nav>
  )
}
