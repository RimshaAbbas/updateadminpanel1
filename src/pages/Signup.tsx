import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  Mail, Lock, Eye, EyeOff, User, Building2, Globe,
  ArrowRight, Check, X, AlertCircle,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import { supabase, dbHelpers } from '../lib/supabase'
import '../styles/Signup.css'

interface SignupProps {
  setIsAuthenticated: (value: boolean) => void
}

const checks = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter',   test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number',             test: (p: string) => /\d/.test(p) },
  { label: 'One special character',  test: (p: string) => /[!@#$%^&*]/.test(p) },
]

export default function Signup({ setIsAuthenticated }: SignupProps) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const type = searchParams.get('type') === 'organization' ? 'organization' : searchParams.get('type') === 'employee' ? 'employee' : 'individual'

  const [indForm, setIndForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [orgForm, setOrgForm] = useState({ orgName: '', subdomain: '', adminName: '', email: '', password: '', confirm: '' })
  const [empForm, setEmpForm] = useState({ name: '', email: '', password: '', confirm: '', department: '', role: '' })
  const [errors, setErrors]             = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [isLoading, setIsLoading]       = useState(false)
  const [success, setSuccess]           = useState(false)
  const [dbError, setDbError]           = useState<string | null>(null)

  const validate = () => {
    const e: Record<string, string> = {}
    if (type === 'individual') {
      if (!indForm.name.trim())    e.name     = 'Full name is required'
      if (!indForm.email.trim())   e.email    = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(indForm.email)) e.email = 'Invalid email'
      if (!indForm.password)       e.password = 'Password is required'
      else if (indForm.password.length < 8) e.password = 'Min 8 characters'
      if (indForm.confirm !== indForm.password) e.confirm = 'Passwords do not match'
    } else if (type === 'employee') {
      if (!empForm.name.trim())      e.name      = 'Full name is required'
      if (!empForm.email.trim())      e.email     = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(empForm.email)) e.email = 'Invalid email'
      if (!empForm.password)          e.password   = 'Password is required'
      else if (empForm.password.length < 8) e.password = 'Min 8 characters'
      if (empForm.confirm !== empForm.password) e.confirm = 'Passwords do not match'
      if (!empForm.department.trim()) e.department = 'Department is required'
      if (!empForm.role.trim())      e.role      = 'Role is required'
    } else {
      if (!orgForm.orgName.trim())   e.orgName   = 'Organization name is required'
      if (!orgForm.subdomain.trim()) e.subdomain = 'Subdomain is required'
      else if (!/^[a-z0-9-]+$/.test(orgForm.subdomain)) e.subdomain = 'Lowercase, numbers, hyphens only'
      if (!orgForm.adminName.trim()) e.adminName = 'Admin full name is required'
      if (!orgForm.email.trim())     e.email     = 'Email is required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orgForm.email)) e.email = 'Invalid email'
      if (!orgForm.password)         e.password  = 'Password is required'
      else if (orgForm.password.length < 8) e.password = 'Min 8 characters'
      if (orgForm.confirm !== orgForm.password) e.confirm = 'Passwords do not match'
    }
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setDbError(null)

    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setIsLoading(true)

    try {
      const email    = type === 'individual' ? indForm.email    : type === 'employee' ? empForm.email : orgForm.email
      const password = type === 'individual' ? indForm.password : type === 'employee' ? empForm.password : orgForm.password
      const name     = type === 'individual' ? indForm.name     : type === 'employee' ? empForm.name : orgForm.adminName

      // ── STEP 1: Create Supabase Auth account ─────────────────────────────
      console.log('🔍 SIGNUP DEBUG - Starting signup for:', { email, type, name })
      
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name:    name,
            account_type: type,
            org_name:     type === 'organization' ? orgForm.orgName   : undefined,
            subdomain:    type === 'organization' ? orgForm.subdomain : undefined,
            department: type === 'employee' ? empForm.department : undefined,
            role: type === 'employee' ? empForm.role : undefined,
          },
        },
      })

      console.log('🔍 SIGNUP DEBUG - Auth result:', { authData, authError })

      if (authError) {
        console.error('❌ SIGNUP DEBUG - Auth error:', {
          message: authError.message,
          status: authError.status,
          code: (authError as any).code
        })
        
        // "User already registered" is most common error — give a clear message
        if (
          authError.message.toLowerCase().includes('already registered') ||
          authError.message.toLowerCase().includes('already exists')
        ) {
          setErrors({ general: 'An account with this email already exists. Try signing in.' })
        } else {
          setErrors({ general: `Auth error: ${authError.message}` })
        }
        setIsLoading(false)
        return
      }

      if (!authData.user) {
        setErrors({ general: 'Failed to create account. Please try again.' })
        setIsLoading(false)
        return
      }

      // ── STEP 2: Decide role and account_type properly ───────────────────────
      console.log('🔍 SIGNUP DEBUG - Checking admin exists...')
      const adminExists = await dbHelpers.checkIfAdminExists()
      let assignedRole: string
      let finalAccountType: string = type

      if (type === 'employee') {
        assignedRole = 'employee'
        finalAccountType = 'employee'
      } else {
        assignedRole = adminExists ? 'viewer' : 'super_admin'
        finalAccountType = type
      }

      console.log('🔍 SIGNUP DEBUG - Role assignment:', {
        type,
        adminExists,
        assignedRole,
        finalAccountType,
        userId: authData.user.id
      })

      // ── STEP 3: Save profile to database ─────────────────────────────────
      console.log('🔍 SIGNUP DEBUG - Creating user profile...')
      
      const profileData = {
        user_id:      authData.user.id,
        name,
        email,
        role:         assignedRole,
        account_type: finalAccountType,
        org_name:     finalAccountType === 'organization' ? orgForm.orgName   : undefined,
        subdomain:    finalAccountType === 'organization' ? orgForm.subdomain : undefined,
      }
      
      console.log('🔍 SIGNUP DEBUG - Profile data to save:', profileData)
      
      const { error: profileError } = await dbHelpers.createUserProfile(profileData)
      
      console.log('🔍 SIGNUP DEBUG - Profile creation result:', { profileError })

      if (profileError) {
        console.error('❌ DB Error Details:', {
          message: profileError.message,
          details: (profileError as any).details,
          hint: (profileError as any).hint,
          code: (profileError as any).code
        })
        
        // Show user-friendly error message
        setErrors({ 
          general: `Database error: ${profileError.message || 'Failed to save profile'}. Your account was created but profile needs attention.` 
        })
        
        // Don't block the user - auth account was created
        console.warn('Profile save failed, will retry on next login')
      }

      setSuccess(true)

    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // ── Success screen ────────────────────────────────────────────────────────
  if (success) {
    return (
      <AuthLayout title="Check Your Email ✅" subtitle="Confirmation link sent">
        <div className="success-container">
          <div className="success-icon-wrap">
            <Check size={40} color="#34d399" />
          </div>
          <p className="success-text">
            Almost there! Click the link in your inbox to activate your account.
            <br /><br />
            {type === 'employee' ? (
              <>
                Your account starts as <strong style={{ color: '#10b981' }}>Employee</strong> — 
                You will have access to employee section only.
              </>
            ) : (
              <>
                Your account starts as <strong style={{ color: '#f472b6' }}>Viewer</strong> — 
                an admin can upgrade your access.
              </>
            )}
          </p>
          <p className="success-note">Didn't get it? Check your spam folder.</p>
          <Link
            to="/login"
            className="submit-btn"
            style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '8px' }}
          >
            Back to Sign In <ArrowRight size={18} />
          </Link>
        </div>
      </AuthLayout>
    )
  }

  // ── Signup form ───────────────────────────────────────────────────────────
  return (
    <AuthLayout
      title={type === 'individual' ? 'Create Account' : type === 'employee' ? 'Join as Employee' : 'Create Organization'}
      subtitle={type === 'individual' ? "Join us today — it's free" : type === 'employee' ? 'Join your team as an employee' : 'Set up your team workspace'}
    >
      <div className="account-type-pills">
        <Link to="/signup?type=individual"   className={`pill ${type === 'individual'   ? 'pill-active' : ''}`}>
          👤 Individual
        </Link>
        <Link to="/signup?type=organization" className={`pill ${type === 'organization' ? 'pill-active' : ''}`}>
          🏢 Organization
        </Link>
        <Link to="/signup?type=employee" className={`pill ${type === 'employee' ? 'pill-active' : ''}`}>
          👷 Employee
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="login-form" style={{ marginTop: '1rem' }}>

        {errors.general && (
          <div className="error-banner">
            <AlertCircle size={16} /> {errors.general}
          </div>
        )}

        {dbError && (
          <div className="error-banner">
            <AlertCircle size={16} /> Database Error: {dbError}
          </div>
        )}

        {/* INDIVIDUAL FORM */}
        {type === 'individual' && (<>
          <Field label="Full Name" icon={<User size={20} />} error={errors.name}>
            <input type="text" value={indForm.name} placeholder="Jane Doe"
              className={errors.name ? 'error' : ''}
              onChange={e => { setIndForm(p => ({ ...p, name: e.target.value })); setErrors(p => ({ ...p, name: '' })) }} />
          </Field>

          <Field label="Email Address" icon={<Mail size={20} />} error={errors.email}>
            <input type="email" value={indForm.email} placeholder="you@example.com"
              className={errors.email ? 'error' : ''}
              onChange={e => { setIndForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })) }} />
          </Field>

          <Field label="Password" icon={<Lock size={20} />} error={errors.password} toggle={<ToggleBtn show={showPassword} onClick={() => setShowPassword(p => !p)} />}>
            <input type={showPassword ? 'text' : 'password'} value={indForm.password}
              placeholder="•••••" className={errors.password ? 'error' : ''}
              onChange={e => { setIndForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })) }} />
          </Field>

          <PasswordChecklist password={indForm.password} />

          <Field label="Confirm Password" icon={<Lock size={20} />} error={errors.confirm} toggle={<ToggleBtn show={showConfirm} onClick={() => setShowConfirm(p => !p)} />}>
            <input type={showConfirm ? 'text' : 'password'} value={indForm.confirm}
              placeholder="••••••" className={errors.confirm ? 'error' : ''}
              onChange={e => { setIndForm(p => ({ ...p, confirm: e.target.value })); setErrors(p => ({ ...p, confirm: '' })) }} />
          </Field>
        </>)}

        {/* ORGANIZATION FORM */}
        {type === 'organization' && (<>
          <Field label="Organization Name" icon={<Building2 size={20} />} error={errors.orgName}>
            <input type="text" value={orgForm.orgName} placeholder="Acme Corp"
              className={errors.orgName ? 'error' : ''}
              onChange={e => { setOrgForm(p => ({ ...p, orgName: e.target.value })); setErrors(p => ({ ...p, orgName: '' })) }} />
          </Field>

          <Field label="Subdomain" icon={<Globe size={20} />} error={errors.subdomain}>
            <input type="text" value={orgForm.subdomain} placeholder="acme"
              className={errors.subdomain ? 'error' : ''}
              onChange={e => { setOrgForm(p => ({ ...p, subdomain: e.target.value.toLowerCase() })); setErrors(p => ({ ...p, subdomain: '' })) }} />
            {orgForm.subdomain && <span className="subdomain-preview">{orgForm.subdomain}.yourapp.com</span>}
          </Field>

          <Field label="Admin Full Name" icon={<User size={20} />} error={errors.adminName}>
            <input type="text" value={orgForm.adminName} placeholder="John Smith"
              className={errors.adminName ? 'error' : ''}
              onChange={e => { setOrgForm(p => ({ ...p, adminName: e.target.value })); setErrors(p => ({ ...p, adminName: '' })) }} />
          </Field>

          <Field label="Admin Email" icon={<Mail size={20} />} error={errors.email}>
            <input type="email" value={orgForm.email} placeholder="admin@acme.com"
              className={errors.email ? 'error' : ''}
              onChange={e => { setOrgForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })) }} />
          </Field>

          <Field label="Password" icon={<Lock size={20} />} error={errors.password} toggle={<ToggleBtn show={showPassword} onClick={() => setShowPassword(p => !p)} />}>
            <input type={showPassword ? 'text' : 'password'} value={orgForm.password}
              placeholder="•••••" className={errors.password ? 'error' : ''}
              onChange={e => { setOrgForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })) }} />
          </Field>

          <PasswordChecklist password={orgForm.password} />

          <Field label="Confirm Password" icon={<Lock size={20} />} error={errors.confirm} toggle={<ToggleBtn show={showConfirm} onClick={() => setShowConfirm(p => !p)} />}>
            <input type={showConfirm ? 'text' : 'password'} value={orgForm.confirm}
              placeholder="••••••" className={errors.confirm ? 'error' : ''}
              onChange={e => { setOrgForm(p => ({ ...p, confirm: e.target.value })); setErrors(p => ({ ...p, confirm: '' })) }} />
          </Field>
        </>)}
        
        {/* EMPLOYEE FORM */}
        {type === 'employee' && (<>
          <Field label="Full Name" icon={<User size={20} />} error={errors.name}>
            <input type="text" value={empForm.name} placeholder="John Doe"
              className={errors.name ? 'error' : ''}
              onChange={e => { setEmpForm(p => ({ ...p, name: e.target.value })); setErrors(p => ({ ...p, name: '' })) }} />
          </Field>

          <Field label="Email Address" icon={<Mail size={20} />} error={errors.email}>
            <input type="email" value={empForm.email} placeholder="john.doe@company.com"
              className={errors.email ? 'error' : ''}
              onChange={e => { setEmpForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })) }} />
          </Field>

          <Field label="Password" icon={<Lock size={20} />} error={errors.password} toggle={<ToggleBtn show={showPassword} onClick={() => setShowPassword(p => !p)} />}>
            <input type={showPassword ? 'text' : 'password'} value={empForm.password}
              placeholder="••••••" className={errors.password ? 'error' : ''}
              onChange={e => { setEmpForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })) }} />
          </Field>

          <PasswordChecklist password={empForm.password} />

          <Field label="Confirm Password" icon={<Lock size={20} />} error={errors.confirm} toggle={<ToggleBtn show={showConfirm} onClick={() => setShowConfirm(p => !p)} />}>
            <input type={showConfirm ? 'text' : 'password'} value={empForm.confirm}
              placeholder="••••••" className={errors.confirm ? 'error' : ''}
              onChange={e => { setEmpForm(p => ({ ...p, confirm: e.target.value })); setErrors(p => ({ ...p, confirm: '' })) }} />
          </Field>

          <Field label="Department" icon={<Building2 size={20} />} error={errors.department}>
            <select value={empForm.department} className={errors.department ? 'error' : ''}
              onChange={e => { setEmpForm(p => ({ ...p, department: e.target.value })); setErrors(p => ({ ...p, department: '' })) }}>
              <option value="">Select Department</option>
              <option value="Developers">Developers</option>
              <option value="Designers">Designers</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="HR">HR</option>
              <option value="Finance">Finance</option>
            </select>
          </Field>

          <Field label="Role" icon={<User size={20} />} error={errors.role}>
            <input type="text" value={empForm.role} placeholder="e.g., Senior Developer"
              className={errors.role ? 'error' : ''}
              onChange={e => { setEmpForm(p => ({ ...p, role: e.target.value })); setErrors(p => ({ ...p, role: '' })) }} />
          </Field>
        </>)}

        <button type="submit" disabled={isLoading} className="submit-btn">
          {isLoading
            ? <><span className="spinner" />Creating account...</>
            : <>Create Account <ArrowRight size={18} /></>}
        </button>
      </form>

      <div className="toggle-auth">
        Already have an account? <Link to="/login">Sign in</Link>
      </div>
    </AuthLayout>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Field({ label, icon, error, toggle, children }: {
  label: string
  icon: React.ReactNode
  error?: string
  toggle?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="form-group">
      <label>{label}</label>
      <div className="input-wrapper">
        <span className="input-icon">{icon}</span>
        {children}
        {toggle}
      </div>
      {error && <span className="error-text">{error}</span>}
    </div>
  )
}

function ToggleBtn({ show, onClick }: { show: boolean; onClick: () => void }) {
  return (
    <button type="button" className="toggle-password" onClick={onClick}>
      {show ? <EyeOff size={20} /> : <Eye size={20} />}
    </button>
  )
}

function PasswordChecklist({ password }: { password: string }) {
  if (!password) return null
  return (
    <ul className="password-checklist">
      {checks.map(c => (
        <li key={c.label} className={c.test(password) ? 'valid' : 'invalid'}>
          {c.test(password) ? <Check size={11} /> : <X size={11} />} {c.label}
        </li>
      ))}
    </ul>
  )
}
