import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Profile, UserRole } from '../types/database'

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<Profile | null>
  signInDemo: (role: UserRole) => Profile
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<Profile | null>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

function getStoredDemo(): { user: User | null; profile: Profile | null } {
  try {
    const savedDemo = localStorage.getItem('noticehub_demo_user')
    if (savedDemo) {
      const parsed = JSON.parse(savedDemo) as { user: User; profile: Profile }
      return { user: parsed.user, profile: parsed.profile }
    }
  } catch {
    // fallback
  }
  return { user: null, profile: null }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const initialDemo = getStoredDemo()
  const [user, setUser] = useState<User | null>(() => initialDemo.user)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(() => initialDemo.profile)
  const [loading, setLoading] = useState(() => !initialDemo.user)
  const requestId = useRef(0)

  const fetchProfileForUser = useCallback(async (activeUser: User): Promise<Profile | null> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', activeUser.id)
        .maybeSingle()

      if (error) {
        console.warn('Could not fetch profile from Supabase table:', error.message)
      }

      if (data) {
        return data as Profile
      }

      // Fallback to user metadata if profiles row is not yet created
      const metadataRole = (activeUser.user_metadata?.role as UserRole) || 'student'
      const metadataName =
        (activeUser.user_metadata?.full_name as string) ||
        activeUser.email?.split('@')[0] ||
        'NoticeHub User'

      return {
        id: activeUser.id,
        full_name: metadataName,
        email: activeUser.email ?? '',
        role: metadataRole,
        created_at: activeUser.created_at ?? new Date().toISOString(),
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
      return null
    }
  }, [])

  const syncSession = useCallback(
    async (nextSession: Session | null) => {
      const currentRequestId = ++requestId.current
      setSession(nextSession)
      setUser(nextSession?.user ?? null)

      if (!nextSession?.user) {
        setProfile(null)
        setLoading(false)
        return null
      }

      setLoading(true)
      try {
        const loadedProfile = await fetchProfileForUser(nextSession.user)
        if (currentRequestId === requestId.current) {
          setProfile(loadedProfile)
        }
        return loadedProfile
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false)
        }
      }
    },
    [fetchProfileForUser]
  )

  useEffect(() => {
    let active = true

    // If demo user is active, skip remote session check on mount
    if (localStorage.getItem('noticehub_demo_user')) {
      return
    }

    // Listen to Supabase auth state transitions
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        void syncSession(nextSession).catch((error: unknown) => {
          console.error('Unable to update authentication state:', error)
        })
      }
    })

    // Restore existing session on mount
    void supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error
        if (active) {
          return syncSession(data.session)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          console.error('Unable to restore authentication session:', error)
          setLoading(false)
        }
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [syncSession])

  const signIn = useCallback(
    async (email: string, password: string): Promise<Profile | null> => {
      localStorage.removeItem('noticehub_demo_user')
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error

      const synced = await syncSession(data.session)
      return synced
    },
    [syncSession]
  )

  const signInDemo = useCallback((role: UserRole): Profile => {
    const demoId = role === 'staff' ? 'demo-staff-id' : 'demo-student-id'
    const demoEmail = role === 'staff' ? 'faculty.lead@college.edu' : 'student.lead@college.edu'
    const demoName = role === 'staff' ? 'Dr. Hema S (Faculty Lead)' : 'Hema S (ISE Student)'

    const mockUser: User = {
      id: demoId,
      app_metadata: {},
      user_metadata: { full_name: demoName, role },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
      email: demoEmail,
      role: 'authenticated',
    }

    const mockProfile: Profile = {
      id: demoId,
      full_name: demoName,
      email: demoEmail,
      role,
      created_at: new Date().toISOString(),
    }

    localStorage.setItem('noticehub_demo_user', JSON.stringify({ user: mockUser, profile: mockProfile }))
    setUser(mockUser)
    setProfile(mockProfile)
    setLoading(false)
    return mockProfile
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, fullName: string, role: UserRole) => {
      localStorage.removeItem('noticehub_demo_user')
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            role,
          },
        },
      })
      if (error) throw error

      if (data.session) {
        await syncSession(data.session)
      }
    },
    [syncSession]
  )

  const signOut = useCallback(async () => {
    localStorage.removeItem('noticehub_demo_user')
    try {
      await supabase.auth.signOut()
    } catch {
      // Ignored for demo sessions
    }
    await syncSession(null)
  }, [syncSession])

  const refreshProfile = useCallback(async () => {
    if (!user) return null
    const updated = await fetchProfileForUser(user)
    setProfile(updated)
    return updated
  }, [user, fetchProfileForUser])

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signIn,
        signInDemo,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.')
  }
  return context
}
