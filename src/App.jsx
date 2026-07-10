import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { UserProvider, useUser } from './context/UserContext'
import { isSupabaseConfigured } from './lib/supabaseClient'
import Onboarding from './components/onboarding/Onboarding'
import TopBar from './components/layout/TopBar'
import BottomNav from './components/layout/BottomNav'
import TimerWidget from './components/timer/TimerWidget'
import Training from './pages/Training'
import Kettlebell from './pages/Kettlebell'
import Profile from './pages/Profile'

function SetupNotice() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md rounded-2xl border border-border bg-surface p-6 text-center">
        <p className="mb-2 text-2xl">⚙️</p>
        <h1 className="mb-2 text-lg font-semibold text-text">Supabase noch nicht konfiguriert</h1>
        <p className="text-sm leading-relaxed text-text-muted">
          Es fehlen die Umgebungsvariablen <code className="text-text">VITE_SUPABASE_URL</code> und{' '}
          <code className="text-text">VITE_SUPABASE_ANON_KEY</code>. Bitte in der{' '}
          <code className="text-text">.env</code>-Datei (lokal) bzw. in den Vercel-Projekteinstellungen
          hinterlegen. Eine Schritt-für-Schritt-Anleitung steht in der README.md.
        </p>
      </div>
    </div>
  )
}

function AppShell() {
  const { loading, hasProfile } = useUser()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-text-muted">
        Lädt…
      </div>
    )
  }

  if (!hasProfile) {
    return <Onboarding />
  }

  return (
    <div className="min-h-screen pb-20">
      <TopBar />
      <main>
        <Routes>
          <Route path="/" element={<Training />} />
          <Route path="/kettlebell" element={<Kettlebell />} />
          <Route path="/profil" element={<Profile />} />
        </Routes>
      </main>
      <BottomNav />
      <TimerWidget />
    </div>
  )
}

export default function App() {
  if (!isSupabaseConfigured) {
    return <SetupNotice />
  }

  return (
    <BrowserRouter>
      <UserProvider>
        <AppShell />
      </UserProvider>
    </BrowserRouter>
  )
}
