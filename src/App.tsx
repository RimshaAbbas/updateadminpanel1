// src/App.tsx

import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgetPassword'
import ResetPassword from './pages/Resetpassword'
import Dashboard from './pages/Dashboard'
import './App.css'
import './styles/Settings.css'
import './styles/Workflows.css'
import './styles/GlobalBackground.css'
import './styles/Employee/EmployeeDashboard.css'
import './styles/Employee/Leave.css'
import Users from './pages/Users'
import Workflows from './pages/Workflows'
import Employees from './pages/EmployeesNew'
import Projects from './pages/employee/Projects'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import Leave from './pages/employee/Leave'
import Shift from './pages/employee/Shift'
import Reports from './pages/employee/Reports'
import Holidays from './pages/employee/Holidays'
import Payslips from './pages/employee/Payslips'
import EmployeeSettings from './pages/employee/Setting'
import TimeTracking from './pages/TimeTracking'
import RoleBasedRoute from './components/RoleBasedRoute'
import ProtectedRoute from './components/ProtectedRoute'
import { useInactivity } from './hooks/useInactivity'
import RBACPage from './lib/RBAC/RBACPage'
import { SettingsProvider } from './lib/SettingsContext'
import Settings from './pages/Settings'
import AnnouncementManagement from './pages/AnnouncementManagement'
import Notifications from './pages/Notifications'
import { cssVariables } from './lib/settings'

function AppRoutes({
  isAuthenticated,
  setIsAuthenticated,
  userId,
  userRole,
  loading,
}: {
  isAuthenticated: boolean
  setIsAuthenticated: (v: boolean) => void
  userId: string | null
  userRole: string | null
  loading: boolean
}) {
  useInactivity(isAuthenticated ? userId : null)

  // While App is still resolving the session, render nothing
  if (loading) return null

  // Helper: where should an authenticated user land?
  const homePath =
    userRole === 'employee' ? '/employee/dashboard'
    : userRole === 'admin'  ? '/admin/dashboard'
    :                          '/dashboard'

  return (
    <Routes>
      {/* ── Public ───────────────────────────────────────────────────────── */}
      <Route path="/login"           element={<Login setIsAuthenticated={setIsAuthenticated} />} />
      <Route path="/signup"          element={<Signup setIsAuthenticated={setIsAuthenticated} />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password"  element={<ResetPassword />} />

      {/* ── Protected ────────────────────────────────────────────────────── */}
      <Route path="/dashboard"             element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/admin/dashboard"       element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/org/admin/dashboard"   element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/individual/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/settings"              element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/users"                 element={<ProtectedRoute><Users /></ProtectedRoute>} />
      <Route path="/workflows"             element={<ProtectedRoute><Workflows /></ProtectedRoute>} />
      <Route path="/employees"             element={<ProtectedRoute><Employees /></ProtectedRoute>} />
      <Route path="/projects"              element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/time-tracking"         element={<ProtectedRoute><TimeTracking /></ProtectedRoute>} />
      <Route path="/employee/dashboard"    element={<ProtectedRoute><EmployeeDashboard /></ProtectedRoute>} />
      <Route path="/employee/leave"        element={<ProtectedRoute><Leave /></ProtectedRoute>} />
      <Route path="/employee/shift"        element={<ProtectedRoute><Shift /></ProtectedRoute>} />
      <Route path="/employee/reports"      element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/employee/holidays"     element={<ProtectedRoute><Holidays /></ProtectedRoute>} />
      <Route path="/employee/payslips"     element={<ProtectedRoute><Payslips /></ProtectedRoute>} />
      <Route path="/employee/settings"     element={<ProtectedRoute><EmployeeSettings /></ProtectedRoute>} />
      <Route path="/admin/rbac"            element={<ProtectedRoute><RBACPage /></ProtectedRoute>} />
      <Route path="/admin/announcements"   element={<ProtectedRoute><AnnouncementManagement /></ProtectedRoute>} />
      <Route path="/announcements"          element={<ProtectedRoute><AnnouncementManagement /></ProtectedRoute>} />
      <Route path="/notifications"          element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      <Route path="/role-based"            element={<ProtectedRoute><RoleBasedRoute /></ProtectedRoute>} />

      {/* ── Default / catch-all ──────────────────────────────────────────── */}
      <Route
        path="/"
        element={<Navigate to={isAuthenticated ? homePath : '/login'} replace />}
      />
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? homePath : '/login'} replace />}
      />
    </Routes>
  )
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userId, setUserId]                   = useState<string | null>(null)
  const [userRole, setUserRole]               = useState<string | null>(null)
  const [loading, setLoading]                 = useState(true)

  // Inject CSS variables
  useEffect(() => {
    const styleElement = document.createElement('style')
    styleElement.textContent = cssVariables
    document.head.appendChild(styleElement)
    return () => { document.head.contains(styleElement) && document.head.removeChild(styleElement) }
  }, [])

  useEffect(() => {
    // ── SOURCE OF TRUTH: Supabase session, NOT sessionStorage ────────────
    // The old code read sessionStorage('userSession') which was never written
    // by Login.tsx, so isAuthenticated was always false on page load.

    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()

        if (session?.user) {
          // Fetch role from user_roles (matches your Supabase schema)
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .single()

          const role = roleData?.role || localStorage.getItem('userRole') || 'individual'

          setIsAuthenticated(true)
          setUserId(session.user.id)
          setUserRole(role)
          localStorage.setItem('userRole', role)
          localStorage.setItem('userId', session.user.id)
          localStorage.setItem('authenticated', 'true')
        } else {
          setIsAuthenticated(false)
          setUserId(null)
          setUserRole(null)
        }
      } catch (err) {
        console.error('Auth init error:', err)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }

    initAuth()

    // Keep auth state in sync (logout, token refresh, cross-tab)
    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔔 App auth event:', event)

      if (event === 'SIGNED_OUT' || !session) {
        setIsAuthenticated(false)
        setUserId(null)
        setUserRole(null)
        localStorage.removeItem('authenticated')
        localStorage.removeItem('userRole')
        localStorage.removeItem('userId')
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          const { data: roleData } = await supabase
            .from('user_roles')
            .select('role')
            .eq('user_id', session.user.id)
            .single()

          const role = roleData?.role || localStorage.getItem('userRole') || 'individual'
          setIsAuthenticated(true)
          setUserId(session.user.id)
          setUserRole(role)
          localStorage.setItem('userRole', role)
        }
      }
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
        background: '#0a0f1e',
        color: '#fff',
        flexDirection: 'column',
        gap: '20px',
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #1e2d45',
          borderTop: '4px solid #ec4899',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <SettingsProvider>
      <Router>
        <div className="App">
          {/* Global 3D Animated Background */}
          <div className="global-3d-background">
            <div className="bg-mesh-gradient" />
            <div className="bg-particles">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="particle"
                  style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 15}s`,
                  }}
                />
              ))}
            </div>
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
            <div className="bg-3d-element" />
          </div>

          <AppRoutes
            isAuthenticated={isAuthenticated}
            setIsAuthenticated={setIsAuthenticated}
            userId={userId}
            userRole={userRole}
            loading={loading}
          />
        </div>
      </Router>
    </SettingsProvider>
  )
}

export default App