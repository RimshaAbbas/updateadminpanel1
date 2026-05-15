import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function RoleBasedRoute() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const resolveRole = async () => {
      try {
        // 1. Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
          console.error('❌ No authenticated user:', authError?.message)
          navigate('/login', { replace: true })
          return
        }

        console.log('✅ RoleBasedRoute user:', user.email)

        // 2. Fetch role from user_roles (matches your Supabase schema)
        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .single()

        console.log('📦 user_roles result:', roleData, '| error:', roleError?.message)

        // 3. Fallback to localStorage if DB query fails
        const role = roleData?.role || localStorage.getItem('userRole') || 'individual'
        console.log('✅ Resolved role:', role)

        // 4. Redirect to correct dashboard
        if (role === 'employee') {
          navigate('/employee/dashboard', { replace: true })
        } else if (role === 'admin' || role === 'super_admin') {
          navigate('/admin/dashboard', { replace: true })
        } else {
          // individual or any other role
          navigate('/dashboard', { replace: true })
        }
      } catch (error) {
        console.error('❌ RoleBasedRoute error:', error)
        navigate('/login', { replace: true })
      } finally {
        setLoading(false)
      }
    }

    resolveRole()
  }, [navigate])

  // Just a spinner — this component only redirects, never stays rendered
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#0a0f1e',
      color: '#94a3b8',
      gap: '16px',
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid #1e2d45',
        borderTop: '3px solid #ec4899',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
      <p style={{ fontFamily: 'monospace', fontSize: '14px' }}>Loading your workspace...</p>
    </div>
  )
}