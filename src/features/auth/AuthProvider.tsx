import { useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { queryClient } from '@/app/query-client'
import { supabase } from '@/lib/supabase'
import { AuthContext } from '@/features/auth/auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fires INITIAL_SESSION immediately, then on every sign-in / sign-out / token refresh.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Never keep one user's cached data around after they sign out.
      if (event === 'SIGNED_OUT') queryClient.clear()
      setSession(session)
      setLoading(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext value={{ session, user: session?.user ?? null, loading }}>{children}</AuthContext>
  )
}
