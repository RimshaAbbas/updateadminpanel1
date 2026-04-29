import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Dashboard from '../pages/Dashboard'
import EmployeeDashboard from '../pages/EmployeeDashboard'
import IndividualDashboard from '../pages/IndividualDashboard'

export default function RoleBasedRoute() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [userProfile, setUserProfile] = useState<any>(null)

  useEffect(() => {
    const fetchUserRoleAndRoute = async () => {
      try {
        // Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser()
        
        if (authError || !user) {
          console.error('❌ Auth error:', authError)
          navigate('/login')
          return
        }

        console.log('✅ Authenticated user:', user.email)

        // Fetch user profile with role from profiles table
        const { data: profile, error: profileError } = await supabase
          .from('user_profiles')
          .select('role, account_type, name, email')
          .eq('user_id', user.id)
          .single()

        if (profileError) {
          console.error('❌ Profile fetch error:', profileError)
          console.log('⚠️ No profile found, creating one...')
          
          // Try to create profile if it doesn't exist
          const { error: createError } = await supabase
            .from('user_profiles')
            .upsert([{
              user_id: user.id,
              name: user.user_metadata?.full_name || 'User',
              email: user.email,
              role: 'viewer',
              account_type: 'individual',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }])
          
          if (createError) {
            console.error('❌ Failed to create profile:', createError)
            navigate('/login')
            return
          }
          
          // Retry fetching profile
          const { data: retryProfile } = await supabase
            .from('user_profiles')
            .select('role, account_type, name, email')
            .eq('user_id', user.id)
            .single()
          
          if (retryProfile) {
            setUserProfile(retryProfile)
          }
        } else {
          setUserProfile(profile)
        }

        setLoading(false)
      } catch (error) {
        console.error('❌ Error in role-based routing:', error)
        setLoading(false)
      }
    }

    fetchUserRoleAndRoute()
  }, [navigate])

  useEffect(() => {
    if (!loading && userProfile) {
      console.log('👤 User profile loaded:', userProfile)
      
      // Route based on account type and role
      if (userProfile.account_type === 'employee') {
        console.log('🔄 Redirecting employee to dashboard...')
        navigate('/employee/dashboard')
      } else if (userProfile.account_type === 'individual') {
        console.log('🔄 Redirecting individual to dashboard...')
        navigate('/individual/dashboard')
      } else if (userProfile.role === 'admin' || userProfile.role === 'super_admin') {
        console.log('🔄 Redirecting admin to dashboard...')
        navigate('/org/admin/dashboard')
      } else {
        console.log('🔄 Redirecting to default dashboard...')
        // Show regular dashboard for other roles
      }
    }
  }, [loading, userProfile, navigate])

  if (loading) {
    return (
      <div className="role-based-loading">
        <div className="loading-spinner"></div>
        <p>Loading your workspace...</p>
      </div>
    )
  }

  // Show appropriate dashboard based on profile
  if (userProfile) {
    if (userProfile.account_type === 'employee') {
      return <EmployeeDashboard />
    } else if (userProfile.account_type === 'individual') {
      return <IndividualDashboard />
    } else if (userProfile.role === 'admin' || userProfile.role === 'super_admin') {
      return <Dashboard />
    }
  }

  // Fallback to regular dashboard
  return <Dashboard />
}
