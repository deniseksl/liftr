import { Link } from 'react-router-dom'
import UserSwitcher from './UserSwitcher'

export default function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg/95 px-4 py-3 backdrop-blur sm:px-6">
      <span className="text-sm font-semibold tracking-wide text-text">liftr</span>
      <div className="flex items-center gap-2">
        <Link
          to="/profil"
          aria-label="Profil bearbeiten"
          className="rounded-full p-2 text-text-muted transition-colors hover:text-text"
        >
          ⚙
        </Link>
        <UserSwitcher />
      </div>
    </header>
  )
}
