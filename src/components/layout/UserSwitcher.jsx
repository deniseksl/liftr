import { useState } from 'react'
import { useUser } from '../../context/UserContext'

function initials(name) {
  return name?.slice(0, 2).toUpperCase() ?? '??'
}

export default function UserSwitcher() {
  const { users, activeUser, switchUser } = useUser()
  const [open, setOpen] = useState(false)

  if (!users.length) return null

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-surface-2 px-2.5 py-1.5 border border-border text-sm hover:border-accent/60 transition-colors"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20 text-accent text-xs font-semibold">
          {initials(activeUser?.name)}
        </span>
        <span className="text-text-muted hidden sm:inline">{activeUser?.name ?? 'Profil'}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 w-44 rounded-xl border border-border bg-surface p-1.5 shadow-xl">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => {
                  switchUser(u.id)
                  setOpen(false)
                }}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                  u.id === activeUser?.id
                    ? 'bg-accent/15 text-accent'
                    : 'text-text-muted hover:bg-surface-2 hover:text-text'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-2 text-xs font-semibold">
                  {initials(u.name)}
                </span>
                {u.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
