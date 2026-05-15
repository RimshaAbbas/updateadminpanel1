import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  Mail, Lock, Eye, EyeOff, User, Building2, Camera,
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
  const type = searchParams.get('type') === 'employee' ? 'employee' : 'individual'

  const [indForm, setIndForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [empForm, setEmpForm] = useState({ name: '', email: '', password: '', confirm: '', department: '', role: '' })
  const [errors, setErrors]             = useState<Record<string, string>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm]   = useState(false)
  const [isLoading, setIsLoading]       = useState(false)
  const [success, setSuccess]           = useState(false)
  const [dbError, setDbError]           = useState<string | null>(null)
  
  // Face verification states
  const [showInstructionModal, setShowInstructionModal] = useState(false)
  const [showCameraModal, setShowCameraModal] = useState(false)
  const [cameraStep, setCameraStep] = useState<'front' | 'right' | 'left' | null>(null)
  const [capturedImages, setCapturedImages] = useState<{ front: string | null, right: string | null, left: string | null }>({ front: null, right: null, left: null })
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [directionError, setDirectionError] = useState<string | null>(null)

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
      if (!capturedImages.front || !capturedImages.right || !capturedImages.left) e.faceVerification = 'Face verification required'
    }
    return e
  }

  // Camera functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      setVideoStream(stream)
      setCameraError(null)
    } catch (err) {
      setCameraError('Unable to access camera. Please allow camera permissions.')
      console.error('Camera error:', err)
    }
  }

  const stopCamera = () => {
    if (videoStream) {
      videoStream.getTracks().forEach(track => track.stop())
      setVideoStream(null)
    }
  }

  const captureImage = () => {
    // Clear any previous errors
    setCameraError(null)
    setDirectionError(null)
    
    const video = document.getElementById('camera-video') as HTMLVideoElement
    
    if (!video || !videoStream) {
      setCameraError('Camera not ready. Please wait for the camera to load.')
      return
    }
    
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Camera not initialized. Please try again.')
      return
    }
    
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      setCameraError('Failed to capture image. Please try again.')
      return
    }
    
    ctx?.drawImage(video, 0, 0)
    
    // Improved face position detection using pixel analysis
    let imageData
    try {
      imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height)
    } catch (err) {
      setCameraError('Failed to analyze image. Please try again.')
      console.error('getImageData error:', err)
      return
    }
    let leftBrightness = 0
    let rightBrightness = 0
    let centerBrightness = 0
    let leftCount = 0
    let rightCount = 0
    let centerCount = 0
    
    if (imageData) {
      const data = imageData.data
      const width = canvas.width
      const height = canvas.height
      
      // Analyze left, center, and right regions with better sampling
      // Focus on the center 60% of the image vertically (where face typically is)
      const startY = Math.floor(height * 0.2)
      const endY = Math.floor(height * 0.8)
      
      for (let y = startY; y < endY; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4
          const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3
          
          // Only count pixels that are bright enough (skin tones, etc.)
          if (brightness > 50) {
            if (x < width / 3) {
              leftBrightness += brightness
              leftCount++
            } else if (x > (2 * width) / 3) {
              rightBrightness += brightness
              rightCount++
            } else {
              centerBrightness += brightness
              centerCount++
            }
          }
        }
      }
    }
    
    // Calculate average brightness for each region
    const leftAvg = leftCount > 0 ? leftBrightness / leftCount : 0
    const rightAvg = rightCount > 0 ? rightBrightness / rightCount : 0
    const centerAvg = centerCount > 0 ? centerBrightness / centerCount : 0
    
    // Validate face direction based on current step with better thresholds
    const threshold = 15 // Minimum difference to detect direction
    
    if (cameraStep === 'front') {
      // For front face, center should be brightest and balanced with sides
      if (centerAvg < leftAvg - threshold || centerAvg < rightAvg - threshold) {
        setDirectionError('Please face the camera directly. Your face should be centered.')
        return
      }
      if (Math.abs(leftAvg - rightAvg) > threshold * 2) {
        setDirectionError('Please center your face. It appears to be tilted to one side.')
        return
      }
    } else if (cameraStep === 'right') {
      // For right profile, right side should be brighter than left
      if (rightAvg < leftAvg + threshold) {
        setDirectionError('Please turn your head to the RIGHT. You are currently facing left or center.')
        return
      }
    } else if (cameraStep === 'left') {
      // For left profile, left side should be brighter than right
      if (leftAvg < rightAvg + threshold) {
        setDirectionError('Please turn your head to the LEFT. You are currently facing right or center.')
        return
      }
    }
    
    setDirectionError(null)
    let capturedData
    try {
      capturedData = canvas.toDataURL('image/jpeg')
    } catch (err) {
      setCameraError('Failed to save image. Please try again.')
      console.error('toDataURL error:', err)
      return
    }
    
    if (cameraStep === 'front') {
      setCapturedImages(prev => ({ ...prev, front: capturedData }))
      setCameraStep('right')
    } else if (cameraStep === 'right') {
      setCapturedImages(prev => ({ ...prev, right: capturedData }))
      setCameraStep('left')
    } else if (cameraStep === 'left') {
      setCapturedImages(prev => ({ ...prev, left: capturedData }))
      stopCamera()
      setShowCameraModal(false)
      setCameraStep(null)
    }
  }

  const handleStartFaceVerification = () => {
    setShowInstructionModal(true)
  }

  const handleAgreeInstructions = () => {
    setShowInstructionModal(false)
    setShowCameraModal(true)
    setCameraStep('front')
    startCamera()
  }

  const handleRetake = () => {
    if (cameraStep === 'front') {
      setCapturedImages(prev => ({ ...prev, front: null }))
    } else if (cameraStep === 'right') {
      setCapturedImages(prev => ({ ...prev, right: null }))
      setCameraStep('front')
    } else if (cameraStep === 'left') {
      setCapturedImages(prev => ({ ...prev, left: null }))
      setCameraStep('right')
    }
  }

  const handleCloseCamera = () => {
    stopCamera()
    setShowCameraModal(false)
    setCameraStep(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setDbError(null)

    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setIsLoading(true)

    try {
      const email    = type === 'individual' ? indForm.email : empForm.email
      const password = type === 'individual' ? indForm.password : empForm.password
      const name     = type === 'individual' ? indForm.name : empForm.name

      // ── STEP 1: Create Supabase Auth account ─────────────────────────────
      console.log('🔍 SIGNUP DEBUG - Starting signup for:', { email, type, name })
      
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name:    name,
            account_type: type,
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
      title={type === 'individual' ? 'Create Account' : 'Join as Employee'}
      subtitle={type === 'individual' ? "Join us today — it's free" : 'Join your team as an employee'}
    >
      <div className="account-type-pills">
        <Link to="/signup?type=individual"   className={`pill ${type === 'individual'   ? 'pill-active' : ''}`}>
          👤 Individual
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

          {/* Face Verification Section */}
          <div style={{ 
            marginTop: '20px', 
            padding: '16px', 
            border: '1px solid rgba(244, 114, 182, 0.3)', 
            borderRadius: '12px', 
            background: 'rgba(255, 255, 255, 0.04)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  borderRadius: '50%', 
                  background: 'linear-gradient(135deg, #ec4899, #a855f7)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)'
                }}>
                  <Camera size={20} style={{ color: 'white' }} />
                </div>
                <div>
                  <span style={{ fontWeight: '600', color: '#f0e6ff', display: 'block' }}>Face Verification</span>
                  <span style={{ fontSize: '12px', color: '#a78bbd' }}>Required for employee signup</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {capturedImages.front && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#34d399', fontWeight: '500' }}>
                    <Check size={14} /> Front
                  </div>
                )}
                {capturedImages.right && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#34d399', fontWeight: '500' }}>
                    <Check size={14} /> Right
                  </div>
                )}
                {capturedImages.left && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#34d399', fontWeight: '500' }}>
                    <Check size={14} /> Left
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleStartFaceVerification}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: capturedImages.front && capturedImages.right && capturedImages.left 
                  ? 'linear-gradient(135deg, #10b981, #059669)' 
                  : 'linear-gradient(135deg, #ec4899, #a855f7, #6366f1)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)'
              }}
            >
              <Camera size={18} />
              {capturedImages.front && capturedImages.right && capturedImages.left ? '✓ Complete - Retake Photos' : 'Start Face Verification'}
            </button>
            {errors.faceVerification && (
              <div style={{ 
                color: '#f87171', 
                fontSize: '12px', 
                marginTop: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '4px' 
              }}>
                <AlertCircle size={14} />
                {errors.faceVerification}
              </div>
            )}
          </div>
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

      {/* Instruction Modal */}
      {showInstructionModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Camera size={32} style={{ color: '#6366f1' }} />
              <h2 style={{ margin: 0, color: '#1f2937', fontSize: '24px' }}>Face Verification</h2>
            </div>
            <div style={{ marginBottom: '24px', color: '#4b5563', lineHeight: '1.6' }}>
              <p style={{ margin: '0 0 12px 0', fontWeight: '600', color: '#1f2937' }}>Please follow these instructions:</p>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                <li>No glasses</li>
                <li>No mask</li>
                <li>No uploaded photos</li>
                <li>Please take a live photo in good lighting with your face clearly visible</li>
              </ul>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowInstructionModal(false)}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  background: 'white',
                  color: '#374151',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAgreeInstructions}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#6366f1',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600'
                }}
              >
                I Agree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Modal */}
      {showCameraModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#1f2937',
            borderRadius: '16px',
            padding: '24px',
            width: '90%',
            maxWidth: '600px',
            boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: 'white', fontSize: '20px' }}>
                {cameraStep === 'front' && '📷 Face front'}
                {cameraStep === 'right' && '📷 Turn right'}
                {cameraStep === 'left' && '📷 Turn left'}
              </h3>
              <button
                onClick={handleCloseCamera}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  padding: '8px'
                }}
              >
                <X size={24} />
              </button>
            </div>

            {cameraError && (
              <div style={{
                background: '#ef4444',
                color: 'white',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '14px'
              }}>
                {cameraError}
              </div>
            )}

            {directionError && (
              <div style={{
                background: '#f59e0b',
                color: 'white',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                {directionError}
              </div>
            )}

            <div style={{
              position: 'relative',
              background: '#000',
              borderRadius: '12px',
              overflow: 'hidden',
              marginBottom: '16px',
              aspectRatio: '4/3'
            }}>
              {videoStream && (
                <video
                  id="camera-video"
                  autoPlay
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              )}
              {!videoStream && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#9ca3af'
                }}>
                  Loading camera...
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={handleRetake}
                style={{
                  padding: '12px 24px',
                  borderRadius: '8px',
                  border: '1px solid #4b5563',
                  background: 'transparent',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
              >
                Retake
              </button>
              <button
                onClick={captureImage}
                disabled={!videoStream}
                style={{
                  padding: '12px 32px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#6366f1',
                  color: 'white',
                  cursor: videoStream ? 'pointer' : 'not-allowed',
                  fontSize: '14px',
                  fontWeight: '600',
                  opacity: videoStream ? 1 : 0.5
                }}
              >
                Capture
              </button>
            </div>

            <div style={{ marginTop: '20px', display: 'flex', gap: '16px', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: cameraStep === 'front' ? '#ec4899' : '#4b5563',
                  boxShadow: cameraStep === 'front' ? '0 0 12px rgba(236,72,153,0.6)' : 'none'
                }} />
                <span style={{ fontSize: '11px', color: cameraStep === 'front' ? '#ec4899' : '#6b7280', fontWeight: '600' }}>FRONT</span>
              </div>
              <div style={{ width: '20px', height: '2px', background: '#374151' }} />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: cameraStep === 'right' ? '#a855f7' : '#4b5563',
                  boxShadow: cameraStep === 'right' ? '0 0 12px rgba(168,85,247,0.6)' : 'none'
                }} />
                <span style={{ fontSize: '11px', color: cameraStep === 'right' ? '#a855f7' : '#6b7280', fontWeight: '600' }}>RIGHT</span>
              </div>
              <div style={{ width: '20px', height: '2px', background: '#374151' }} />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: cameraStep === 'left' ? '#3b82f6' : '#4b5563',
                  boxShadow: cameraStep === 'left' ? '0 0 12px rgba(59,130,246,0.6)' : 'none'
                }} />
                <span style={{ fontSize: '11px', color: cameraStep === 'left' ? '#3b82f6' : '#6b7280', fontWeight: '600' }}>LEFT</span>
              </div>
            </div>
          </div>
        </div>
      )}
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
