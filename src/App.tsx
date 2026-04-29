// src/App.tsx  — replace your existing App.tsx with this

import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgetPassword'
import ResetPassword from './pages/Resetpassword'
import Dashboard from './pages/Dashboard'
import RoleBasedRoute from './components/RoleBasedRoute'
import EmployeeDashboard from './pages/EmployeeDashboard'
import IndividualDashboard from './pages/IndividualDashboard'
import './App.css'
import './styles/Settings.css'
import './styles/Workflows.css'
import './styles/GlobalBackground.css'
import './styles/EmployeeDashboard.css'
import './styles/IndividualDashboard.css'
import Users from './pages/Users'
import Workflows from './pages/Workflows'
import Employees from './pages/EmployeesNew'
import Projects from './pages/Projects'
import ProtectedRoute from './components/ProtectedRoute'
import { useInactivity } from './hooks/useInactivity'
import RBACPage from './lib/RBAC/RBACPage'
import { SettingsProvider } from './lib/SettingsContext'   // ← NEW
import Settings from './pages/Settings'
import { cssVariables } from './lib/settings'  // ← NEW

function AppRoutes({
  isAuthenticated,
  setIsAuthenticated,
  userId,
}: {
  isAuthenticated: boolean
  setIsAuthenticated: (v: boolean) => void
  userId: string | null
}) {
  useInactivity(isAuthenticated ? userId : null)

  return (
    <Routes>
      {/* Public */}
      <Route path="/login"           element={<Login setIsAuthenticated={setIsAuthenticated} />} />
      <Route path="/signup"          element={<Signup setIsAuthenticated={setIsAuthenticated} />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password"  element={<ResetPassword />} />

      {/* Protected */}
      <Route path="/dashboard"  element={<ProtectedRoute><RoleBasedRoute /></ProtectedRoute>} />
      <Route path="/individual/dashboard" element={<ProtectedRoute><IndividualDashboard /></ProtectedRoute>} />
      <Route path="/employee/dashboard" element={<ProtectedRoute><EmployeeDashboard /></ProtectedRoute>} />
      <Route path="/org/admin/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/settings"   element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/users"      element={<ProtectedRoute><Users /></ProtectedRoute>} />
      <Route path="/workflows"  element={<ProtectedRoute><Workflows /></ProtectedRoute>} />
      <Route path="/employees"  element={<ProtectedRoute><Employees /></ProtectedRoute>} />
      <Route path="/projects"  element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/admin/rbac" element={<ProtectedRoute><RBACPage /></ProtectedRoute>} />

      {/* Default */}
      <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
    </Routes>
  )
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userId, setUserId]                   = useState<string | null>(null)
  const [loading, setLoading]                 = useState(true)

  // Inject CSS variables into the document head
  useEffect(() => {
    const styleElement = document.createElement('style')
    styleElement.textContent = cssVariables
    document.head.appendChild(styleElement)
    
    return () => {
      if (document.head.contains(styleElement)) {
        document.head.removeChild(styleElement)
      }
    }
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setIsAuthenticated(!!data.session)
      setUserId(data.session?.user?.id ?? null)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(!!session)
      setUserId(session?.user?.id ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) return null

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
                    animationDelay: `${Math.random() * 15}s` 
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
          />
        </div>
      </Router>
    </SettingsProvider>
  )
}

export default App