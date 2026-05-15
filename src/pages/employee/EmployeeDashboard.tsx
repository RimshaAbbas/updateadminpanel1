import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User, Briefcase, Clock, Calendar, CheckCircle, AlertCircle,
  TrendingUp, Award, Coffee, Home, FileText, Settings,
  Bell, LogOut, Plus, Eye, Edit, Trash2, ChevronRight,
  Activity, Target, Users, BarChart3, PieChart, Download,
  DollarSign, Save, X, Upload, Link as LinkIcon, Timer, Lock
} from 'lucide-react'
import { supabase, dbHelpers } from '../../lib/supabase'
import { useSettings } from '../../lib/SettingsContext'
import TimeTimer from '../../components/TimeTimer'
import ProfileSection from './ProfileSection'
import OverviewSection from './OverviewSection'
import ProjectsSection from './Projects'
import Timetracking from './Timetracking'
import Attendance from './Attendance'
import LeaveModule from './Leave'
import '../../styles/Employee/EmployeeDashboard.css'
import '../../styles/EmployeeDashboard3D.css'

interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  department: string
  avatar?: string
  joinDate: string
  status: string
}

interface Project {
  id: string
  name: string
  description: string
  status: 'active' | 'completed' | 'pending'
  progress: number
  deadline: string
  priority: 'low' | 'medium' | 'high'
  team: string[]
}

interface AttendanceRecord {
  date: string
  checkIn: string
  checkOut: string
  status: 'present' | 'absent' | 'late' | 'half-day'
  hours: number
  location?: {
    latitude: number
    longitude: number
    accuracy: number
  }
  biometricVerified?: boolean
  geoFenced?: boolean
  privacyMode?: boolean
}

interface Shift {
  id: string
  name: string
  startTime: string
  endTime: string
  days: number[] // 0-6 for Sunday-Saturday
  recurring: boolean
  location?: {
    name: string
    latitude: number
    longitude: number
    radius: number // meters
  }
}

interface Holiday {
  date: string
  name: string
  country: string
  region?: string
  type: 'national' | 'regional' | 'company'
}

interface LeaveRequest {
  id: string
  type: 'sick' | 'vacation' | 'personal' | 'emergency' | 'maternity' | 'unpaid' | 'remote_work'
  startDate: string
  endDate: string
  reason: string
  status: 'pending' | 'manager_pending' | 'hr_pending' | 'approved' | 'rejected'
  days: number
  userId: string
  managerId?: string
  hrId?: string
  managerComment?: string
  hrComment?: string
}

interface LeaveBalance {
  userId: string
  year: number
  sick: number
  vacation: number
  personal: number
  maternity: number
  remoteWork: number
  carryOver: number
  used: {
    sick: number
    vacation: number
    personal: number
    maternity: number
    remoteWork: number
  }
}

interface Payslip {
  id: string
  month: string
  year: string
  url: string
  uploadDate: string
}

interface EmployeeProfile {
  id: string
  name: string
  email: string
  role: string
  department: string
  bio: string
  socialLinks: Array<{ platform: string; url: string }>
}

// Payslips Section Component
function PayslipsSection({ payslips, isAdmin }: any) {
  const { settings } = useSettings()
  const safeSettings = settings || {
    theme: { text: '#1f2937', background: '#ffffff', surface: '#f9fafb', border: '#e5e7eb' },
    typography: { fontFamily: 'Inter, sans-serif', fontSize: { h2: '24px', h3: '20px', h4: '18px', base: '16px', small: '14px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
    borderRadius: { medium: '8px', large: '12px', full: '9999px' },
    appName: 'Admin Panel'
  }
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleDownload = (payslip: Payslip) => {
    console.log('Downloading payslip:', payslip.month, payslip.year)
  }

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setUploading(true)
    setTimeout(() => {
      setUploading(false)
      setShowUploadModal(false)
    }, 1500)
  }

  return (
    <div className="emp-payslips" style={{ padding: safeSettings.spacing.lg }}>
      <div className="emp-section-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: safeSettings.spacing.lg
      }}>
        <h2 style={{
          color: safeSettings.theme.text,
          fontSize: safeSettings.typography.fontSize.h2,
          fontWeight: safeSettings.typography.fontWeight.bold
        }}>Payslips</h2>
        {isAdmin && (
          <button
            onClick={() => setShowUploadModal(true)}
            style={{
              background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
              border: 'none',
              borderRadius: safeSettings.borderRadius.medium,
              padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
              color: '#831843',
              cursor: 'pointer',
              fontWeight: safeSettings.typography.fontWeight.medium,
              display: 'flex',
              alignItems: 'center',
              gap: safeSettings.spacing.xs
            }}
          >
            <Upload size={16} />
            Upload Payslip
          </button>
        )}
      </div>

      <div className="emp-payslips-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: safeSettings.spacing.lg
      }}>
        {payslips.map((payslip: Payslip) => (
          <div key={payslip.id} style={{
            background: safeSettings.theme.surface,
            borderRadius: safeSettings.borderRadius.large,
            padding: safeSettings.spacing.lg,
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
            border: `1px solid ${safeSettings.theme.border}`,
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onClick={() => handleDownload(payslip)}
          >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: safeSettings.spacing.md,
              marginBottom: safeSettings.spacing.md
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: safeSettings.borderRadius.medium,
                background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ec4899'
              }}>
                <FileText size={24} />
              </div>
              <div>
                <h3 style={{
                  color: safeSettings.theme.text,
                  fontSize: safeSettings.typography.fontSize.base,
                  fontWeight: safeSettings.typography.fontWeight.medium,
                  marginBottom: '2px'
                }}>{payslip.month} {payslip.year}</h3>
                <p style={{
                  color: safeSettings.theme.text,
                  opacity: 0.6,
                  fontSize: safeSettings.typography.fontSize.small
                }}>Uploaded: {new Date(payslip.uploadDate).toLocaleDateString()}</p>
              </div>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{
                color: safeSettings.theme.text,
                opacity: 0.7,
                fontSize: safeSettings.typography.fontSize.small
              }}>PDF Document</span>
              <button style={{
                background: 'rgba(236, 72, 153, 0.1)',
                border: `1px solid rgba(236, 72, 153, 0.3)`,
                borderRadius: safeSettings.borderRadius.medium,
                padding: `${safeSettings.spacing.xs} ${safeSettings.spacing.sm}`,
                color: '#ec4899',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: safeSettings.spacing.xs,
                fontSize: safeSettings.typography.fontSize.small
              }}>
                <Download size={14} />
                Download
              </button>
            </div>
          </div>
        ))}
      </div>

      {payslips.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: safeSettings.spacing.xl,
          color: safeSettings.theme.text,
          opacity: 0.6
        }}>
          <FileText size={64} style={{ marginBottom: safeSettings.spacing.md, opacity: 0.5 }} />
          <p style={{ fontSize: safeSettings.typography.fontSize.base }}>No payslips available yet</p>
          <p style={{ fontSize: safeSettings.typography.fontSize.small, marginTop: safeSettings.spacing.xs }}>
            Payslips will appear here once uploaded by HR
          </p>
        </div>
      )}

      {showUploadModal && (
        <div className="emp-modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: safeSettings.theme.surface,
            borderRadius: safeSettings.borderRadius.large,
            padding: safeSettings.spacing.lg,
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 25px 75px rgba(0,0,0,0.3)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: safeSettings.spacing.lg
            }}>
              <h2 style={{ color: safeSettings.theme.text, fontSize: safeSettings.typography.fontSize.h3 }}>
                Upload Payslip
              </h2>
              <button onClick={() => setShowUploadModal(false)} style={{
                background: 'transparent',
                border: 'none',
                color: safeSettings.theme.text,
                cursor: 'pointer'
              }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpload}>
              <div style={{ marginBottom: safeSettings.spacing.md }}>
                <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                  Select Month
                </label>
                <select required style={{
                  width: '100%',
                  padding: safeSettings.spacing.sm,
                  border: `1px solid ${safeSettings.theme.border}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  background: safeSettings.theme.background,
                  color: safeSettings.theme.text
                }}>
                  <option value="">Select month</option>
                  <option value="January">January</option>
                  <option value="February">February</option>
                  <option value="March">March</option>
                  <option value="April">April</option>
                  <option value="May">May</option>
                  <option value="June">June</option>
                  <option value="July">July</option>
                  <option value="August">August</option>
                  <option value="September">September</option>
                  <option value="October">October</option>
                  <option value="November">November</option>
                  <option value="December">December</option>
                </select>
              </div>
              <div style={{ marginBottom: safeSettings.spacing.md }}>
                <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                  Year
                </label>
                <select required style={{
                  width: '100%',
                  padding: safeSettings.spacing.sm,
                  border: `1px solid ${safeSettings.theme.border}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  background: safeSettings.theme.background,
                  color: safeSettings.theme.text
                }}>
                  <option value="">Select year</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
              </div>
              <div style={{ marginBottom: safeSettings.spacing.lg }}>
                <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                  PDF File
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  required
                  style={{
                    width: '100%',
                    padding: safeSettings.spacing.sm,
                    border: `1px solid ${safeSettings.theme.border}`,
                    borderRadius: safeSettings.borderRadius.medium,
                    background: safeSettings.theme.background,
                    color: safeSettings.theme.text
                  }}
                />
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: safeSettings.spacing.xs
              }}>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  style={{
                    background: 'transparent',
                    border: `1px solid ${safeSettings.theme.border}`,
                    borderRadius: safeSettings.borderRadius.medium,
                    padding: `${safeSettings.spacing.xs} ${safeSettings.spacing.md}`,
                    color: safeSettings.theme.text,
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  style={{
                    background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
                    border: 'none',
                    borderRadius: safeSettings.borderRadius.medium,
                    padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
                    color: '#831843',
                    cursor: uploading ? 'not-allowed' : 'pointer',
                    fontWeight: safeSettings.typography.fontWeight.medium,
                    opacity: uploading ? 0.6 : 1
                  }}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default function EmployeeDashboard() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  
  // Safe settings fallback with deep merge
  const safeSettings = {
    theme: settings?.theme || {
      text: '#E0E0E0',
      surface: '#1B1F3B',
      border: '#9D4EDD',
      background: '#0B0E27',
      primary: '#8b5cf6',
      secondary: '#ec4899'
    },
    typography: settings?.typography || {
      fontSize: {
        h2: '24px',
        h3: '20px',
        small: '14px',
        base: '16px'
      },
      fontWeight: {
        bold: '700',
        medium: '500'
      },
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
    },
    spacing: settings?.spacing || {
      xs: '4px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px'
    },
    borderRadius: settings?.borderRadius || {
      medium: '8px',
      large: '12px',
      full: '9999px'
    },
    appName: settings?.appName || 'Admin Panel'
  }
  
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<UserProfile | null>(null)
  const [employeeProfile, setEmployeeProfile] = useState<EmployeeProfile | null>(null)
  const [activeSection, setActiveSection] = useState<'overview' | 'profile' | 'projects' | 'attendance' | 'leave' | 'payslips' | 'settings' | 'shifts' | 'holidays' | 'reports' | 'timetracking'>('overview')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  // Mock data
  const [projects] = useState<Project[]>([
    {
      id: '1',
      name: 'E-commerce Platform Redesign',
      description: 'Complete overhaul of the existing e-commerce platform',
      status: 'active',
      progress: 75,
      deadline: '2024-06-15',
      priority: 'high',
      team: ['John Doe', 'Jane Smith', 'Mike Johnson']
    },
    {
      id: '2',
      name: 'Mobile App Development',
      description: 'Native mobile app for iOS and Android',
      status: 'active',
      progress: 45,
      deadline: '2024-07-30',
      priority: 'medium',
      team: ['Sarah Wilson', 'Tom Brown']
    },
    {
      id: '3',
      name: 'API Integration',
      description: 'Third-party API integration services',
      status: 'completed',
      progress: 100,
      deadline: '2024-04-01',
      priority: 'low',
      team: ['Alex Chen']
    }
  ])

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([
    { date: '2024-05-02', checkIn: '09:00', checkOut: '18:00', status: 'present', hours: 9, biometricVerified: true, geoFenced: true, privacyMode: false },
    { date: '2024-05-01', checkIn: '09:00', checkOut: '18:00', status: 'present', hours: 9, biometricVerified: true, geoFenced: true, privacyMode: false },
    { date: '2024-04-30', checkIn: '09:15', checkOut: '18:30', status: 'late', hours: 9.25, biometricVerified: true, geoFenced: false, privacyMode: true },
    { date: '2024-04-29', checkIn: '08:45', checkOut: '17:30', status: 'present', hours: 8.75, biometricVerified: true, geoFenced: true, privacyMode: false },
    { date: '2024-04-28', checkIn: '09:00', checkOut: '14:00', status: 'half-day', hours: 5, biometricVerified: false, geoFenced: true, privacyMode: false },
  ])

  const [shifts] = useState<Shift[]>([
    {
      id: '1',
      name: 'Morning Shift',
      startTime: '09:00',
      endTime: '17:00',
      days: [1, 2, 3, 4, 5], // Monday-Friday
      recurring: true,
      location: { name: 'Office', latitude: 40.7128, longitude: -74.0060, radius: 100 }
    },
    {
      id: '2',
      name: 'Evening Shift',
      startTime: '14:00',
      endTime: '22:00',
      days: [1, 2, 3, 4, 5],
      recurring: true,
      location: { name: 'Office', latitude: 40.7128, longitude: -74.0060, radius: 100 }
    }
  ])

  const [holidays] = useState<Holiday[]>([
    { date: '2024-01-01', name: 'New Year', country: 'US', type: 'national' },
    { date: '2024-07-04', name: 'Independence Day', country: 'US', type: 'national' },
    { date: '2024-12-25', name: 'Christmas Day', country: 'US', type: 'national' }
  ])

  const [privacyMode, setPrivacyMode] = useState(false)
  const [showBiometricModal, setShowBiometricModal] = useState(false)

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    {
      id: '1',
      type: 'vacation',
      startDate: '2024-05-20',
      endDate: '2024-05-25',
      reason: 'Family vacation',
      status: 'approved',
      days: 5,
      userId: 'user-1'
    },
    {
      id: '2',
      type: 'sick',
      startDate: '2024-04-15',
      endDate: '2024-04-16',
      reason: 'Medical appointment',
      status: 'approved',
      days: 2,
      userId: 'user-1'
    }
  ])

  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    userId: 'user-1',
    year: 2024,
    sick: 10,
    vacation: 20,
    personal: 5,
    maternity: 90,
    remoteWork: 30,
    carryOver: 5,
    used: {
      sick: 2,
      vacation: 5,
      personal: 1,
      maternity: 0,
      remoteWork: 3
    }
  })

  const [payslips] = useState<Payslip[]>([
    {
      id: '1',
      month: 'January',
      year: '2024',
      url: '#',
      uploadDate: '2024-02-01'
    },
    {
      id: '2',
      month: 'February',
      year: '2024',
      url: '#',
      uploadDate: '2024-03-01'
    },
    {
      id: '3',
      month: 'March',
      year: '2024',
      url: '#',
      uploadDate: '2024-04-01'
    }
  ])

  const [showLeaveModal, setShowLeaveModal] = useState(false)
  const [newLeave, setNewLeave] = useState({
    type: 'vacation' as LeaveRequest['type'],
    startDate: '',
    endDate: '',
    reason: ''
  })

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) {
          navigate('/login')
          return
        }

        const { data: profile } = await dbHelpers.getMyProfile(authUser.id)
        if (profile) {
          setUser({
            id: profile.user_id,
            name: profile.name,
            email: profile.email,
            role: profile.role || 'employee',
            department: profile.department || 'General',
            joinDate: profile.created_at,
            status: 'active'
          })

          setEmployeeProfile({
            id: profile.user_id,
            name: profile.name,
            email: profile.email,
            role: profile.role || 'employee',
            department: profile.department || 'General',
            bio: profile.bio || '',
            socialLinks: profile.social_links || []
          })

          // Check if user is admin or super_admin
          setIsAdmin(profile.role === 'admin' || profile.role === 'super_admin')
        }
      } catch (error) {
        console.error('Error fetching user data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [navigate])

  const handleCheckIn = async () => {
    if (!privacyMode) {
      setShowBiometricModal(true)
      return
    }

    const now = new Date()
    const time = now.toTimeString().slice(0, 5)
    
    let location = undefined
    let geoFenced = false
    
    if (!privacyMode && navigator.geolocation) {
      try {
        const position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject)
        })
        
        location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        }
        
        if (shifts.length > 0 && shifts[0].location) {
          const shiftLocation = shifts[0].location
          const distance = calculateDistance(
            location.latitude,
            location.longitude,
            shiftLocation.latitude,
            shiftLocation.longitude
          )
          geoFenced = distance <= shiftLocation.radius
        }
      } catch (error) {
        console.error('Geolocation error:', error)
      }
    }
    
    const newAttendance: AttendanceRecord = {
      date: now.toISOString().split('T')[0],
      checkIn: time,
      checkOut: '',
      status: 'present',
      hours: 0,
      location,
      geoFenced,
      privacyMode,
      biometricVerified: privacyMode
    }
    
    setAttendance(prev => [...prev, newAttendance])
  }

  const handleBiometricVerification = () => {
    setShowBiometricModal(false)
    
    const now = new Date()
    const time = now.toTimeString().slice(0, 5)
    
    const newAttendance: AttendanceRecord = {
      date: now.toISOString().split('T')[0],
      checkIn: time,
      checkOut: '',
      status: 'present',
      hours: 0,
      biometricVerified: true,
      geoFenced: false,
      privacyMode: false
    }
    
    setAttendance(prev => [...prev, newAttendance])
  }

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3
    const φ1 = (lat1 * Math.PI) / 180
    const φ2 = (lat2 * Math.PI) / 180
    const Δφ = ((lat2 - lat1) * Math.PI) / 180
    const Δλ = ((lon2 - lon1) * Math.PI) / 180
    
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    
    return R * c
  }

  const handleCheckOut = async () => {
    const now = new Date()
    const time = now.toTimeString().slice(0, 5)
    const today = now.toISOString().split('T')[0]
    
    setAttendance(prev => prev.map(record => {
      if (record.date === today) {
        const checkInDate = new Date(`${record.date}T${record.checkIn}`)
        const checkOutDate = new Date(`${record.date}T${time}`)
        const hours = (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60)
        
        return {
          ...record,
          checkOut: time,
          hours: Math.round(hours * 100) / 100
        }
      }
      return record
    }))
  }

  const handleLeaveRequest = () => {
    const days = Math.ceil((new Date(newLeave.endDate).getTime() - new Date(newLeave.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1

    const request: LeaveRequest = {
      id: Date.now().toString(),
      type: newLeave.type,
      startDate: newLeave.startDate,
      endDate: newLeave.endDate,
      reason: newLeave.reason,
      status: 'manager_pending',
      days,
      userId: user?.id || 'user-1'
    }

    setLeaveRequests(prev => [request, ...prev])
    setNewLeave({ type: 'vacation', startDate: '', endDate: '', reason: '' })
    setShowLeaveModal(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="employee-dashboard-loading" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: safeSettings.theme.background,
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div className="loading-spinner" style={{
          width: '50px',
          height: '50px',
          border: `4px solid ${safeSettings.theme.border}`,
          borderTop: `4px solid ${safeSettings.theme.primary}`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{ color: safeSettings.theme.text, fontFamily: safeSettings.typography.fontFamily }}>
          Loading your dashboard...
        </p>
      </div>
    )
  }

  const navItems = [
    { id: 'overview', icon: <Home size={20} />, label: 'Overview' },
    { id: 'profile', icon: <User size={20} />, label: 'Profile' },
    { id: 'projects', icon: <Briefcase size={20} />, label: 'Projects' },
    { id: 'timetracking', icon: <Timer size={20} />, label: 'Time Tracking' },
    { id: 'attendance', icon: <Clock size={20} />, label: 'Attendance' },
    { id: 'leave', icon: <Calendar size={20} />, label: 'Leave' },
    { id: 'shifts', icon: <Briefcase size={20} />, label: 'Shifts' },
    { id: 'holidays', icon: <Calendar size={20} />, label: 'Holidays' },
    { id: 'reports', icon: <BarChart3 size={20} />, label: 'Reports' },
    { id: 'payslips', icon: <DollarSign size={20} />, label: 'Payslips' },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings' },
  ]

  const today = new Date().toISOString().split('T')[0]
  const todayAttendance = attendance.find(record => record.date === today)
  const canCheckIn = !todayAttendance || !todayAttendance.checkIn
  const canCheckOut = todayAttendance && todayAttendance.checkIn && !todayAttendance.checkOut

  return (
    <div className="employee-dashboard" style={{ 
      background: safeSettings.theme.background,
      minHeight: '100vh',
      fontFamily: safeSettings.typography.fontFamily
    }}>
      {/* Professional 3D Animated Background */}
      <div className="emp-bg-animation">
        <div className="emp-blob emp-blob-1" style={{ 
          background: `linear-gradient(135deg, #fce7f333, #dbeafe33)`,
          animation: 'float3d 8s ease-in-out infinite'
        }}></div>
        <div className="emp-blob emp-blob-2" style={{ 
          background: `linear-gradient(135deg, #c084fc33, #60a5fa33)`,
          animation: 'float3d 10s ease-in-out infinite reverse'
        }}></div>
        <div className="emp-blob emp-blob-3" style={{ 
          background: `linear-gradient(135deg, #fce7f322, #e9d5ff22)`,
          animation: 'float3d 12s ease-in-out infinite'
        }}></div>
        <div className="emp-grid" style={{
          backgroundImage: `linear-gradient(${safeSettings.theme.border}11 1px, transparent 1px), linear-gradient(90deg, ${safeSettings.theme.border}11 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }}></div>
        <div className="emp-particles">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="emp-particle"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`,
                background: '#fce7f3'
              }}
            />
          ))}
        </div>
      </div>

      {/* Professional Sidebar */}
      <aside className="emp-sidebar" style={{
        background: `linear-gradient(180deg, ${safeSettings.theme.surface}ee, ${safeSettings.theme.surface}cc)`,
        borderRight: `1px solid ${safeSettings.theme.border}`,
        boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)'
      }}>
        <div className="emp-sidebar-header">
          <div className="emp-logo-section">
            <div className="emp-logo-wrapper" style={{
              boxShadow: `0 8px 24px #fce7f333`,
              border: `2px solid #fce7f3`,
              borderRadius: safeSettings.borderRadius.medium,
              padding: '8px',
              background: 'rgba(255,255,255,0.9)'
            }}>
              <img 
                src="/logo.png" 
                alt="Company Logo" 
                style={{
                  width: '32px',
                  height: '32px',
                  objectFit: 'contain',
                  borderRadius: '4px'
                }}
              />
            </div>
            <span className="emp-org-name" style={{
              color: safeSettings.theme.text,
              fontFamily: safeSettings.typography.fontFamily,
              fontWeight: safeSettings.typography.fontWeight.bold,
              fontSize: safeSettings.typography.fontSize.base
            }}>{safeSettings.appName || 'Employee Portal'}</span>
          </div>
        </div>

        <nav className="emp-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id as any)}
              className={`emp-nav-item ${activeSection === item.id ? 'active' : ''}`}
              style={{
                background: activeSection === item.id ? 
                  `linear-gradient(135deg, #fce7f3, #dbeafe)` : 
                  'transparent',
                color: activeSection === item.id ? '#831843' : safeSettings.theme.text,
                border: `1px solid ${safeSettings.theme.border}`,
                borderRadius: safeSettings.borderRadius.medium,
                transform: activeSection === item.id ? 'translateX(4px)' : 'translateX(0)',
                boxShadow: activeSection === item.id ? 
                  `0 4px 16px #fce7f344` : 
                  `0 2px 8px rgba(0,0,0,0.05)`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                padding: safeSettings.spacing.sm,
                margin: safeSettings.spacing.xs,
                display: 'flex',
                alignItems: 'center',
                gap: safeSettings.spacing.sm,
                width: 'calc(100% - 16px)',
                justifyContent: 'flex-start'
              }}
            >
              {item.icon}
              <span style={{ fontSize: safeSettings.typography.fontSize.small }}>{item.label}</span>
              {activeSection === item.id && <ChevronRight size={16} />}
            </button>
          ))}
        </nav>

        <div className="emp-sidebar-footer">
          <div className="emp-user-section">
            <div className="emp-user-avatar" style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ec4899',
              fontWeight: 'bold',
              fontSize: '16px',
              boxShadow: '0 4px 12px rgba(231, 121, 249, 0.3)'
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="emp-user-info">
              <div className="emp-user-name" style={{
                color: safeSettings.theme.text,
                fontSize: safeSettings.typography.fontSize.small,
                fontWeight: safeSettings.typography.fontWeight.medium
              }}>{user?.name}</div>
              <div className="emp-user-role" style={{
                color: safeSettings.theme.text,
                opacity: 0.7,
                fontSize: '12px'
              }}>{user?.role}</div>
              <div className="emp-user-dept" style={{
                color: safeSettings.theme.text,
                opacity: 0.6,
                fontSize: '11px'
              }}>{user?.department}</div>
            </div>
          </div>
          <button className="emp-logout-btn" onClick={handleLogout} style={{
            background: 'transparent',
            border: `1px solid ${safeSettings.theme.border}`,
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.sm,
            color: safeSettings.theme.text,
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.xs,
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            margin: safeSettings.spacing.sm
          }}>
            <LogOut size={18} />
            <span style={{ fontSize: safeSettings.typography.fontSize.small }}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="emp-main-content" style={{ 
        background: safeSettings.theme.background,
        minHeight: '100vh',
        padding: 0,
        marginLeft: 0
      }}>
        {/* Header */}
        <header className="emp-header" style={{
          background: `linear-gradient(135deg, ${safeSettings.theme.surface}ff, ${safeSettings.theme.surface}ee)`,
          borderBottom: `1px solid ${safeSettings.theme.border}`,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          backdropFilter: 'blur(10px)',
          borderRadius: 0,
          padding: `${safeSettings.spacing.lg} ${safeSettings.spacing.xl}`,
          marginBottom: 0
        }}>
          <div className="emp-header-left">
            <h1 className="emp-header-title" style={{
              color: safeSettings.theme.text,
              fontFamily: safeSettings.typography.fontFamily,
              fontSize: safeSettings.typography.fontSize.h2,
              fontWeight: safeSettings.typography.fontWeight.bold,
              background: `linear-gradient(135deg, #fce7f3, #dbeafe)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: `0 2px 8px #fce7f333`
            }}>
              Welcome back, {user?.name?.split(' ')[0]}! 
            </h1>
            <p className="emp-header-subtitle" style={{
              color: safeSettings.theme.text,
              opacity: 0.8,
              fontFamily: safeSettings.typography.fontFamily,
              fontSize: safeSettings.typography.fontSize.base
            }}>
              Here's what's happening with your work today
            </p>
          </div>
        </header>

        {/* Content Area */}
        <div className="emp-content" style={{
          padding: `${safeSettings.spacing.lg} ${safeSettings.spacing.xl}`
        }}>
          {activeSection === 'overview' && <OverviewSection user={user} projects={projects} attendance={attendance} onNavigate={setActiveSection} />}
          {activeSection === 'profile' && <ProfileSection user={user} employeeProfile={employeeProfile} isAdmin={isAdmin} />}
          {activeSection === 'projects' && <ProjectsSection />}
          {activeSection === 'timetracking' && <Timetracking />}
          {activeSection === 'attendance' && <Attendance />}
          {activeSection === 'leave' && <LeaveModule />}
          {activeSection === 'shifts' && (
            <ShiftsSection shifts={shifts} isAdmin={isAdmin} />
          )}
          {activeSection === 'holidays' && (
            <HolidaysSection holidays={holidays} isAdmin={isAdmin} />
          )}
          {activeSection === 'reports' && (
            <ReportsSection attendance={attendance} leaveRequests={leaveRequests} />
          )}
          {activeSection === 'payslips' && (
            <PayslipsSection 
              payslips={payslips}
              isAdmin={isAdmin}
            />
          )}
          {activeSection === 'settings' && <SettingsSection />}
        </div>
      </main>

      {/* Leave Request Modal */}
      {showLeaveModal && (
        <div className="emp-modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="emp-modal" style={{
            background: safeSettings.theme.surface,
            borderRadius: safeSettings.borderRadius.large,
            padding: safeSettings.spacing.lg,
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 25px 75px rgba(0,0,0,0.3)'
          }}>
            <div className="emp-modal-header" style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: safeSettings.spacing.lg
            }}>
              <h2 style={{ color: safeSettings.theme.text, fontSize: safeSettings.typography.fontSize.h3 }}>
                Apply for Leave
              </h2>
              <button onClick={() => setShowLeaveModal(false)} style={{
                background: 'transparent',
                border: 'none',
                color: safeSettings.theme.text,
                cursor: 'pointer'
              }}>
                <AlertCircle size={20} />
              </button>
            </div>
            <div className="emp-modal-content">
              <div className="emp-form-group" style={{ marginBottom: safeSettings.spacing.md }}>
                <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                  Leave Type
                </label>
                <select 
                  value={newLeave.type} 
                  onChange={(e) => setNewLeave(prev => ({ ...prev, type: e.target.value as LeaveRequest['type'] }))}
                  style={{
                    width: '100%',
                    padding: safeSettings.spacing.sm,
                    border: `1px solid ${safeSettings.theme.border}`,
                    borderRadius: safeSettings.borderRadius.medium,
                    background: safeSettings.theme.background,
                    color: safeSettings.theme.text
                  }}
                >
                  <option value="vacation">Vacation</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal</option>
                  <option value="emergency">Emergency</option>
                  <option value="maternity">Maternity Leave</option>
                  <option value="unpaid">Unpaid Leave</option>
                  <option value="remote_work">Remote Work</option>
                </select>
              </div>
              <div className="emp-form-row" style={{ display: 'flex', gap: safeSettings.spacing.md }}>
                <div className="emp-form-group" style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                    Start Date
                  </label>
                  <input 
                    type="date" 
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, startDate: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: safeSettings.spacing.sm,
                      border: `1px solid ${safeSettings.theme.border}`,
                      borderRadius: safeSettings.borderRadius.medium,
                      background: safeSettings.theme.background,
                      color: safeSettings.theme.text
                    }}
                  />
                </div>
                <div className="emp-form-group" style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                    End Date
                  </label>
                  <input 
                    type="date" 
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, endDate: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: safeSettings.spacing.sm,
                      border: `1px solid ${safeSettings.theme.border}`,
                      borderRadius: safeSettings.borderRadius.medium,
                      background: safeSettings.theme.background,
                      color: safeSettings.theme.text
                    }}
                  />
                </div>
              </div>
              <div className="emp-form-group" style={{ marginBottom: safeSettings.spacing.lg }}>
                <label style={{ display: 'block', marginBottom: safeSettings.spacing.xs, color: safeSettings.theme.text }}>
                  Reason
                </label>
                <textarea 
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Enter reason for leave..."
                  rows={4}
                  style={{
                    width: '100%',
                    padding: safeSettings.spacing.sm,
                    border: `1px solid ${safeSettings.theme.border}`,
                    borderRadius: safeSettings.borderRadius.medium,
                    background: safeSettings.theme.background,
                    color: safeSettings.theme.text,
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>
            <div className="emp-modal-footer" style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: safeSettings.spacing.sm
            }}>
              <button 
                onClick={() => setShowLeaveModal(false)}
                style={{
                  background: 'transparent',
                  border: `1px solid ${safeSettings.theme.border}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
                  color: safeSettings.theme.text,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                onClick={handleLeaveRequest}
                style={{
                  background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
                  border: 'none',
                  borderRadius: safeSettings.borderRadius.medium,
                  padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
                  color: '#831843',
                  cursor: 'pointer',
                  fontWeight: safeSettings.typography.fontWeight.medium
                }}
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Biometric Verification Modal */}
      {showBiometricModal && (
        <div className="emp-modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="emp-modal" style={{
            background: safeSettings.theme.surface,
            borderRadius: safeSettings.borderRadius.large,
            padding: safeSettings.spacing.lg,
            width: '90%',
            maxWidth: '400px',
            boxShadow: '0 25px 75px rgba(0,0,0,0.3)',
            textAlign: 'center'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
              margin: '0 auto ' + safeSettings.spacing.md + ' auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#831843'
            }}>
              <User size={40} />
            </div>
            <h2 style={{ color: safeSettings.theme.text, fontSize: safeSettings.typography.fontSize.h3, marginBottom: safeSettings.spacing.sm }}>
              Biometric Verification
            </h2>
            <p style={{ color: safeSettings.theme.text, opacity: 0.7, fontSize: safeSettings.typography.fontSize.small, marginBottom: safeSettings.spacing.lg }}>
              Please verify your identity to check in
            </p>
            <div style={{
              display: 'flex',
              gap: safeSettings.spacing.sm,
              justifyContent: 'center'
            }}>
              <button
                onClick={handleBiometricVerification}
                style={{
                  background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
                  border: 'none',
                  borderRadius: safeSettings.borderRadius.medium,
                  padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
                  color: '#831843',
                  cursor: 'pointer',
                  fontWeight: safeSettings.typography.fontWeight.medium
                }}
              >
                Verify
              </button>
              <button
                onClick={() => setShowBiometricModal(false)}
                style={{
                  background: 'transparent',
                  border: `1px solid ${safeSettings.theme.border}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
                  color: safeSettings.theme.text,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Settings Section Component
function SettingsSection() {
  const { settings } = useSettings()
  const safeSettings = settings || {
    theme: { text: '#1f2937', background: '#ffffff', surface: '#f9fafb', border: '#e5e7eb' },
    typography: { fontFamily: 'Inter, sans-serif', fontSize: { h3: '24px', h4: '18px', base: '16px', small: '14px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
    borderRadius: { medium: '8px', large: '12px' },
    appName: 'Admin Panel'
  }
  
  return (
    <div className="emp-settings" style={{ padding: safeSettings.spacing.lg }}>
      <h2 style={{ 
        color: safeSettings.theme.text,
        fontSize: safeSettings.typography.fontSize.h3,
        fontWeight: safeSettings.typography.fontWeight.bold,
        marginBottom: safeSettings.spacing.lg
      }}>Settings</h2>
      <div className="emp-settings-card" style={{
        background: safeSettings.theme.surface,
        borderRadius: safeSettings.borderRadius.large,
        padding: safeSettings.spacing.lg,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        maxWidth: '600px'
      }}>
        <h3 style={{
          color: safeSettings.theme.text,
          fontSize: safeSettings.typography.fontSize.h4,
          fontWeight: safeSettings.typography.fontWeight.bold,
          marginBottom: safeSettings.spacing.lg
        }}>Notification Preferences</h3>
        <div className="emp-setting-item" style={{
          display: 'flex',
          alignItems: 'center',
          gap: safeSettings.spacing.sm,
          marginBottom: safeSettings.spacing.md
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.sm,
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            cursor: 'pointer'
          }}>
            <input type="checkbox" defaultChecked style={{ marginRight: safeSettings.spacing.sm }} />
            Email notifications for project updates
          </label>
        </div>
        <div className="emp-setting-item" style={{
          display: 'flex',
          alignItems: 'center',
          gap: safeSettings.spacing.sm,
          marginBottom: safeSettings.spacing.md
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.sm,
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            cursor: 'pointer'
          }}>
            <input type="checkbox" defaultChecked style={{ marginRight: safeSettings.spacing.sm }} />
            Daily attendance reminders
          </label>
        </div>
        <div className="emp-setting-item" style={{
          display: 'flex',
          alignItems: 'center',
          gap: safeSettings.spacing.sm,
          marginBottom: safeSettings.spacing.md
        }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.sm,
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            cursor: 'pointer'
          }}>
            <input type="checkbox" defaultChecked style={{ marginRight: safeSettings.spacing.sm }} />
            Leave request notifications
          </label>
        </div>
      </div>
    </div>
  )
}

// Shifts Section Component
function ShiftsSection({ shifts, isAdmin }: any) {
  const { settings } = useSettings()
  const safeSettings = settings || {
    theme: { text: '#1f2937', background: '#ffffff', surface: '#f9fafb', border: '#e5e7eb' },
    typography: { fontFamily: 'Inter, sans-serif', fontSize: { h3: '24px', h4: '18px', base: '16px', small: '14px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
    borderRadius: { medium: '8px', large: '12px' },
    appName: 'Admin Panel'
  }
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  
  return (
    <div className="emp-shifts" style={{ padding: safeSettings.spacing.lg }}>
      <div className="emp-shifts-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: safeSettings.spacing.lg
      }}>
        <h2 style={{ 
          color: safeSettings.theme.text,
          fontSize: safeSettings.typography.fontSize.h3,
          fontWeight: safeSettings.typography.fontWeight.bold
        }}>Shift Schedule</h2>
        {isAdmin && (
          <button style={{
            background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
            border: 'none',
            borderRadius: safeSettings.borderRadius.medium,
            padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
            color: '#831843',
            cursor: 'pointer',
            fontWeight: safeSettings.typography.fontWeight.medium,
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.xs
          }}>
            <Plus size={16} />
            Add Shift
          </button>
        )}
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: safeSettings.spacing.lg
      }}>
        {shifts.map((shift: Shift) => (
          <div key={shift.id} style={{
            background: safeSettings.theme.surface,
            borderRadius: safeSettings.borderRadius.large,
            padding: safeSettings.spacing.lg,
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
            border: `1px solid ${safeSettings.theme.border}`
          }}>
            <h3 style={{
              color: safeSettings.theme.text,
              fontSize: safeSettings.typography.fontSize.base,
              fontWeight: safeSettings.typography.fontWeight.bold,
              marginBottom: safeSettings.spacing.md
            }}>{shift.name}</h3>
            <div style={{
              display: 'flex',
              gap: safeSettings.spacing.md,
              marginBottom: safeSettings.spacing.sm,
              color: safeSettings.theme.text,
              fontSize: safeSettings.typography.fontSize.small
            }}>
              <Clock size={14} />
              <span>{shift.startTime} - {shift.endTime}</span>
            </div>
            <div style={{
              marginBottom: safeSettings.spacing.sm,
              color: safeSettings.theme.text,
              opacity: 0.7,
              fontSize: safeSettings.typography.fontSize.small
            }}>
              Days: {shift.days.map((day: number) => dayNames[day]).join(', ')}
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: safeSettings.spacing.xs,
              color: safeSettings.theme.text,
              fontSize: safeSettings.typography.fontSize.small
            }}>
              {shift.recurring && (
                <span style={{
                  background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
                  color: '#831843',
                  padding: `${safeSettings.spacing.xs} ${safeSettings.spacing.sm}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  fontSize: '11px'
                }}>Recurring</span>
              )}
              {shift.location && (
                <span>📍 {shift.location.name}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Holidays Section Component
function HolidaysSection({ holidays, isAdmin }: any) {
  const { settings } = useSettings()
  const safeSettings = settings || {
    theme: { text: '#1f2937', background: '#ffffff', surface: '#f9fafb', border: '#e5e7eb' },
    typography: { fontFamily: 'Inter, sans-serif', fontSize: { h3: '24px', h4: '18px', base: '16px', small: '14px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
    borderRadius: { medium: '8px', large: '12px' },
    appName: 'Admin Panel'
  }
  
  return (
    <div className="emp-holidays" style={{ padding: safeSettings.spacing.lg }}>
      <div className="emp-holidays-header" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: safeSettings.spacing.lg
      }}>
        <h2 style={{ 
          color: safeSettings.theme.text,
          fontSize: safeSettings.typography.fontSize.h3,
          fontWeight: safeSettings.typography.fontWeight.bold
        }}>Holiday Calendar</h2>
        {isAdmin && (
          <button style={{
            background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
            border: 'none',
            borderRadius: safeSettings.borderRadius.medium,
            padding: `${safeSettings.spacing.sm} ${safeSettings.spacing.lg}`,
            color: '#831843',
            cursor: 'pointer',
            fontWeight: safeSettings.typography.fontWeight.medium,
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.xs
          }}>
            <Plus size={16} />
            Add Holiday
          </button>
        )}
      </div>

      <div style={{
        background: safeSettings.theme.surface,
        borderRadius: safeSettings.borderRadius.large,
        padding: safeSettings.spacing.lg,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        border: `1px solid ${safeSettings.theme.border}`
      }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: safeSettings.spacing.md
        }}>
          {holidays.map((holiday: Holiday) => (
            <div key={holiday.date} style={{
              background: 'linear-gradient(135deg, rgba(252, 231, 243, 0.1), rgba(219, 234, 254, 0.1))',
              border: `1px solid rgba(236, 72, 153, 0.2)`,
              borderRadius: safeSettings.borderRadius.medium,
              padding: safeSettings.spacing.md
            }}>
              <div style={{
                color: safeSettings.theme.text,
                fontSize: safeSettings.typography.fontSize.base,
                fontWeight: safeSettings.typography.fontWeight.medium,
                marginBottom: safeSettings.spacing.xs
              }}>
                {holiday.name}
              </div>
              <div style={{
                color: safeSettings.theme.text,
                opacity: 0.7,
                fontSize: safeSettings.typography.fontSize.small,
                marginBottom: safeSettings.spacing.xs
              }}>
                {new Date(holiday.date).toLocaleDateString()}
              </div>
              <div style={{
                display: 'flex',
                gap: safeSettings.spacing.xs
              }}>
                <span style={{
                  background: holiday.type === 'national' ? 
                    'linear-gradient(135deg, #fce7f3, #fbcfe8)' : 
                    'linear-gradient(135deg, #dbeafe, #bfdbfe)',
                  color: holiday.type === 'national' ? '#831843' : '#1e3a8a',
                  padding: `${safeSettings.spacing.xs} ${safeSettings.spacing.sm}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  fontSize: '10px',
                  fontWeight: safeSettings.typography.fontWeight.medium
                }}>
                  {holiday.type}
                </span>
                <span style={{
                  color: safeSettings.theme.text,
                  opacity: 0.6,
                  fontSize: '11px'
                }}>
                  {holiday.country}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Reports Section Component
function ReportsSection({ attendance, leaveRequests }: any) {
  const { settings } = useSettings()
  const safeSettings = settings || {
    theme: { text: '#1f2937', background: '#ffffff', surface: '#f9fafb', border: '#e5e7eb' },
    typography: { fontFamily: 'Inter, sans-serif', fontSize: { h3: '24px', h4: '18px', base: '16px', small: '14px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
    borderRadius: { medium: '8px', large: '12px' },
    appName: 'Admin Panel'
  }
  
  const punctualityRate = attendance.length > 0 
    ? (attendance.filter((a: any) => a.status === 'present').length / attendance.length) * 100 
    : 0
  const absenteeismRate = attendance.length > 0 
    ? (attendance.filter((a: any) => a.status === 'absent').length / attendance.length) * 100 
    : 0
  const totalHours = attendance.reduce((acc: number, a: any) => acc + (a.hours || 0), 0)
  const overtimeHours = attendance.filter((a: any) => a.hours > 8).reduce((acc: number, a: any) => acc + (a.hours - 8), 0)

  return (
    <div className="emp-reports" style={{ padding: safeSettings.spacing.lg }}>
      <div className="emp-reports-header" style={{
        marginBottom: safeSettings.spacing.lg
      }}>
        <h2 style={{ 
          color: safeSettings.theme.text,
          fontSize: safeSettings.typography.fontSize.h3,
          fontWeight: safeSettings.typography.fontWeight.bold
        }}>Attendance Reports</h2>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: safeSettings.spacing.lg,
        marginBottom: safeSettings.spacing.lg
      }}>
        <div style={{
          background: safeSettings.theme.surface,
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          border: `1px solid ${safeSettings.theme.border}`,
          textAlign: 'center'
        }}>
          <div style={{
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            opacity: 0.7,
            marginBottom: safeSettings.spacing.xs
          }}>Punctuality Rate</div>
          <div style={{
            color: '#831843',
            fontSize: safeSettings.typography.fontSize.h2,
            fontWeight: safeSettings.typography.fontWeight.bold
          }}>{punctualityRate.toFixed(1)}%</div>
        </div>
        <div style={{
          background: safeSettings.theme.surface,
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          border: `1px solid ${safeSettings.theme.border}`,
          textAlign: 'center'
        }}>
          <div style={{
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            opacity: 0.7,
            marginBottom: safeSettings.spacing.xs
          }}>Absenteeism Rate</div>
          <div style={{
            color: '#991b1b',
            fontSize: safeSettings.typography.fontSize.h2,
            fontWeight: safeSettings.typography.fontWeight.bold
          }}>{absenteeismRate.toFixed(1)}%</div>
        </div>
        <div style={{
          background: safeSettings.theme.surface,
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          border: `1px solid ${safeSettings.theme.border}`,
          textAlign: 'center'
        }}>
          <div style={{
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            opacity: 0.7,
            marginBottom: safeSettings.spacing.xs
          }}>Total Hours</div>
          <div style={{
            color: '#1e3a8a',
            fontSize: safeSettings.typography.fontSize.h2,
            fontWeight: safeSettings.typography.fontWeight.bold
          }}>{totalHours.toFixed(1)}h</div>
        </div>
        <div style={{
          background: safeSettings.theme.surface,
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
          border: `1px solid ${safeSettings.theme.border}`,
          textAlign: 'center'
        }}>
          <div style={{
            color: safeSettings.theme.text,
            fontSize: safeSettings.typography.fontSize.small,
            opacity: 0.7,
            marginBottom: safeSettings.spacing.xs
          }}>Overtime Hours</div>
          <div style={{
            color: '#92400e',
            fontSize: safeSettings.typography.fontSize.h2,
            fontWeight: safeSettings.typography.fontWeight.bold
          }}>{overtimeHours.toFixed(1)}h</div>
        </div>
      </div>

      <div style={{
        background: safeSettings.theme.surface,
        borderRadius: safeSettings.borderRadius.large,
        padding: safeSettings.spacing.lg,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        border: `1px solid ${safeSettings.theme.border}`
      }}>
        <h3 style={{
          color: safeSettings.theme.text,
          fontSize: safeSettings.typography.fontSize.h4,
          fontWeight: safeSettings.typography.fontWeight.bold,
          marginBottom: safeSettings.spacing.md
        }}>Leave Summary</h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: safeSettings.spacing.md
        }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(252, 231, 243, 0.1), rgba(219, 234, 254, 0.1))',
            border: `1px solid rgba(236, 72, 153, 0.2)`,
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.md,
            textAlign: 'center'
          }}>
            <div style={{ color: safeSettings.theme.text, fontSize: safeSettings.typography.fontSize.small, opacity: 0.7 }}>
              Approved
            </div>
            <div style={{ color: '#831843', fontSize: safeSettings.typography.fontSize.h3, fontWeight: safeSettings.typography.fontWeight.bold }}>
              {leaveRequests.filter((r: any) => r.status === 'approved').length}
            </div>
          </div>
          <div style={{
            background: 'linear-gradient(135deg, rgba(252, 231, 243, 0.1), rgba(219, 234, 254, 0.1))',
            border: `1px solid rgba(236, 72, 153, 0.2)`,
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.md,
            textAlign: 'center'
          }}>
            <div style={{ color: safeSettings.theme.text, fontSize: safeSettings.typography.fontSize.small, opacity: 0.7 }}>
              Pending
            </div>
            <div style={{ color: '#92400e', fontSize: safeSettings.typography.fontSize.h3, fontWeight: safeSettings.typography.fontWeight.bold }}>
              {leaveRequests.filter((r: any) => r.status.includes('pending')).length}
            </div>
          </div>
          <div style={{
            background: 'linear-gradient(135deg, rgba(252, 231, 243, 0.1), rgba(219, 234, 254, 0.1))',
            border: `1px solid rgba(236, 72, 153, 0.2)`,
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.md,
            textAlign: 'center'
          }}>
            <div style={{ color: safeSettings.theme.text, fontSize: safeSettings.typography.fontSize.small, opacity: 0.7 }}>
              Total Leave Days
            </div>
            <div style={{ color: '#581c87', fontSize: safeSettings.typography.fontSize.h3, fontWeight: safeSettings.typography.fontWeight.bold }}>
              {leaveRequests.reduce((acc: number, r: any) => acc + r.days, 0)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
