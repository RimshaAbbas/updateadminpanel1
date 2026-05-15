import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // ── ONLY source of truth: Supabase session ───────────────────────
        // Old code read sessionStorage('userSession') which was NEVER written
        // by Login.tsx → always null → always redirected to /login
        const { data: { session } } = await supabase.auth.getSession()

        console.log('🔍 ProtectedRoute session:', session?.user?.id ?? 'none')
        setAuthenticated(!!session?.user)
      } catch (error) {
        console.error('ProtectedRoute auth check error:', error)
        setAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()

    // Stay in sync with auth changes (logout, token refresh, cross-tab)
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('🔍 ProtectedRoute auth event:', event)
      if (event === 'SIGNED_OUT' || !session) {
        setAuthenticated(false)
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
        setAuthenticated(!!session?.user)
      }
      setLoading(false)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '16px',
      }}>
        Loading...
      </div>
    )
  }

  if (!authenticated) return <Navigate to="/login" replace />

  return <>{children}</>
}