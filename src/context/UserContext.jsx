import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const UserContext = createContext(null)

const ACTIVE_USER_KEY = 'liftr.activeUserId'

export function UserProvider({ children }) {
  const [users, setUsers] = useState([])
  const [activeUserId, setActiveUserId] = useState(() => localStorage.getItem(ACTIVE_USER_KEY))
  const [profile, setProfile] = useState(null)
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [error, setError] = useState(null)

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true)
    const { data, error } = await supabase.from('users').select('*').order('name')
    if (error) {
      setError(error)
    } else {
      setUsers(data ?? [])
      setError(null)
      if (!activeUserId && data?.length) {
        setActiveUserId(data[0].id)
      }
    }
    setLoadingUsers(false)
  }, [activeUserId])

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null)
      setLoadingProfile(false)
      return
    }
    setLoadingProfile(true)
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()
    if (error) {
      setError(error)
    } else {
      setProfile(data ?? null)
      setError(null)
    }
    setLoadingProfile(false)
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  useEffect(() => {
    loadProfile(activeUserId)
  }, [activeUserId, loadProfile])

  const switchUser = useCallback((userId) => {
    localStorage.setItem(ACTIVE_USER_KEY, userId)
    setActiveUserId(userId)
  }, [])

  const saveProfile = useCallback(
    async (fields) => {
      if (!activeUserId) throw new Error('Kein aktiver Nutzer')
      const payload = { user_id: activeUserId, ...fields, updated_at: new Date().toISOString() }
      const { data, error } = await supabase
        .from('user_profiles')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single()
      if (error) throw error
      setProfile(data)
      return data
    },
    [activeUserId]
  )

  const activeUser = users.find((u) => u.id === activeUserId) ?? null

  const value = {
    users,
    activeUser,
    activeUserId,
    profile,
    hasProfile: Boolean(profile),
    loading: loadingUsers || loadingProfile,
    error,
    switchUser,
    saveProfile,
    refreshProfile: () => loadProfile(activeUserId),
  }

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}

export function useUser() {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useUser muss innerhalb von UserProvider verwendet werden')
  return ctx
}
