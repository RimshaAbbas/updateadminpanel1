import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react'
import AuthLayout from '../components/Authlayout'
import { supabase } from '../lib/supabase'
import '../styles/Login.css'

interface LoginFormData {
  email: string
  password: string
}

interface LoginProps {
  setIsAuthenticated: (value: boolean) => void
}

export default function Login({ setIsAuthenticated }: LoginProps) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<LoginFormData>({ email: '', password: '' })
  const [errors, setErrors] = useState<Partial<LoginFormData & { general: string }>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showSignupMenu, setShowSignupMenu] = useState(false)
  const [sessionExpiredMsg, setSessionExpiredMsg] = useState('')
  const [debugInfo, setDebugInfo] = useState<string[]>([])

  const addDebug = (msg: string) => {
    console.log(msg)
    setDebugInfo(prev => [...prev, msg])
  }

  // ── Detect session expiry / inactivity logout ────────────────────────────
  useEffect(() => {
    const reason = sessionStorage.getItem('logout_reason')
    if (reason === 'inactivity') {
      setSessionExpiredMsg('You were logged out due to 20 minutes of inactivity.')
      sessionStorage.removeItem('logout_reason')
    }

    // ── KEY FIX: If active session already exists on mount, skip login ────
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        addDebug('⚡ Existing session found on mount — re-routing...')
        redirectByRole(session.user.id)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      addDebug(`🔔 Auth state event: ${event}`)
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false)
      }
    })
    return () => listener.subscription.unsubscribe()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name as keyof LoginFormData]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  // ── Shared redirect helper ───────────────────────────────────────────────
  const redirectByRole = async (userId: string) => {
    addDebug(`🔵 redirectByRole called — userId: ${userId}`)

    try {
      // 1. Try user_roles table
      addDebug('🔵 Querying user_roles table...')
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single()

      addDebug(`📦 user_roles → data: ${JSON.stringify(roleData)} | error: ${JSON.stringify(roleError)}`)

      let role = roleData?.role

      // 2. Fallback to user_profiles if user_roles has no result
      if (!role) {
        addDebug('⚠️ No role from user_roles — falling back to user_profiles...')
        const { data: profileData, error: profileError } = await supabase
          .from('user_profiles')
          .select('account_type, role')
          .eq('user_id', userId)
          .single()

        addDebug(`📦 user_profiles → data: ${JSON.stringify(profileData)} | error: ${JSON.stringify(profileError)}`)
        role = profileData?.role || profileData?.account_type
      }

      addDebug(`✅ Final role: "${role}"`)

      // 3. Persist to localStorage & mark authenticated
      localStorage.setItem('authenticated', 'true')
      localStorage.setItem('userId', userId)
      localStorage.setItem('userRole', role || 'individual')
      setIsAuthenticated(true)

      // 4. Navigate
      const destination =
        role === 'employee' ? '/employee/dashboard'
        : role === 'admin'  ? '/admin/dashboard'
        :                     '/individual/dashboard'

      addDebug(`🚀 Navigating to: ${destination}`)
      navigate(destination, { replace: true })

    } catch (err) {
      addDebug(`❌ redirectByRole threw: ${JSON.stringify(err)}`)
      setErrors({ general: 'Failed to determine role. Please try again.' })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSessionExpiredMsg('')
    setDebugInfo([])

    // ── Validation ───────────────────────────────────────────────────────
    const newErrors: Partial<LoginFormData & { general: string }> = {}
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    else if (!validateEmail(formData.email)) newErrors.email = 'Please enter a valid email'
    if (!formData.password.trim()) newErrors.password = 'Password is required'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)
    addDebug('🔵 LOGIN STARTED')

    try {
      // ── STEP 1: Sign in ──────────────────────────────────────────────────
      addDebug('🔵 Calling signInWithPassword...')
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      })

      addDebug(`📦 signIn — user: ${data?.user?.id ?? 'null'} | error: ${signInError?.message ?? 'none'}`)

      if (signInError) {
        setErrors({ general: signInError.message })
        setIsLoading(false)
        return
      }

      const user = data.user
      if (!user) {
        setErrors({ general: 'User data not found after sign in.' })
        setIsLoading(false)
        return
      }

      // ── STEP 2: Save email + session token ───────────────────────────────
      localStorage.setItem('userEmail', user.email || '')
      if (data.session?.access_token) {
        localStorage.setItem('accessToken', data.session.access_token)
        localStorage.setItem('sessionExpiry', String(Date.now() + 60 * 60 * 1000))
      }

      // ── STEP 3: Fetch display name (non-blocking) ────────────────────────
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('name')
        .eq('user_id', user.id)
        .single()
      localStorage.setItem('userName', profileData?.name || user.email?.split('@')[0] || 'User')

      // ── STEP 4: Role-based redirect ──────────────────────────────────────
      await redirectByRole(user.id)

    } catch (error) {
      addDebug(`❌ Outer catch: ${JSON.stringify(error)}`)
      setErrors({ general: 'An unexpected error occurred. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout title="Welcome Back" subtitle="Access Your Dashboard Securely">

      {/* ── Inactivity / session expired notice ──────────────────────────── */}
      {sessionExpiredMsg && (
        <div className="remote-logout-notice">{sessionExpiredMsg}</div>
      )}

      <form onSubmit={handleSubmit} className="login-form">
        {errors.general && <div className="error-banner">{errors.general}</div>}

        {/* Email */}
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <div className="input-wrapper">
            <Mail className="input-icon" size={20} />
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={errors.email ? 'error' : ''}
            />
          </div>
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <div className="input-wrapper">
            <Lock className="input-icon" size={20} />
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={errors.password ? 'error' : ''}
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && <span className="error-text">{errors.password}</span>}
        </div>

        {/* Forgot Password */}
        <div className="forgot-password">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>

        {/* Submit */}
        <button type="submit" disabled={isLoading} className="submit-btn">
          {isLoading
            ? <><span className="spinner"></span>Signing in...</>
            : <>Sign In <ArrowRight size={18} /></>}
        </button>
      </form>

      {/* ── DEBUG PANEL — remove this block once issue is resolved ───────── */}
      {debugInfo.length > 0 && (
        <div style={{
          marginTop: '16px',
          padding: '12px',
          background: '#0f172a',
          borderRadius: '8px',
          fontSize: '11px',
          fontFamily: 'monospace',
          color: '#94a3b8',
          maxHeight: '220px',
          overflowY: 'auto',
          textAlign: 'left',
          border: '1px solid #1e293b',
        }}>
          <div style={{ color: '#f59e0b', marginBottom: '6px', fontWeight: 'bold' }}>🔍 Debug Log</div>
          {debugInfo.map((line, i) => (
            <div key={i} style={{ marginBottom: '3px' }}>{line}</div>
          ))}
        </div>
      )}

      {/* ── Split Signup ─────────────────────────────────────────────────── */}
      <div className="toggle-auth">
        Don't have an account?{' '}
        <button
          className="signup-trigger"
          onClick={() => setShowSignupMenu(prev => !prev)}
        >
          Sign up ▾
        </button>
      </div>

      {showSignupMenu && (
        <div className="signup-menu">
          <Link
            to="/signup?type=individual"
            className="signup-option"
            onClick={() => setShowSignupMenu(false)}
          >
            <span className="signup-option-icon">👤</span>
            <div>
              <strong>Individual</strong>
              <small>Personal account for one user</small>
            </div>
          </Link>
          <Link
            to="/signup?type=employee"
            className="signup-option"
            onClick={() => setShowSignupMenu(false)}
          >
            <span className="signup-option-icon">👷</span>
            <div>
              <strong>Employee</strong>
              <small>Join as employee with role-based access</small>
            </div>
          </Link>
        </div>
      )}
    </AuthLayout>
  )
}