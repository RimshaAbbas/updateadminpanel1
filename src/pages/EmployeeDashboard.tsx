import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User, Briefcase, Clock, Calendar, CheckCircle, AlertCircle,
  TrendingUp, Award, Coffee, Home, FileText, Settings,
  Bell, LogOut, Plus, Eye, Edit, Trash2, ChevronRight,
  Activity, Target, Users, BarChart3, PieChart, Download
} from 'lucide-react'
import { supabase, dbHelpers } from '../lib/supabase'
import { useSettings } from '../lib/SettingsContext'
import '../styles/EmployeeDashboard.css'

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
}

interface LeaveRequest {
  id: string
  type: 'sick' | 'vacation' | 'personal' | 'emergency'
  startDate: string
  endDate: string
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  days: number
}

export default function EmployeeDashboard() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('overview')

  console.log('🎯 EMPLOYEE DASHBOARD - Component loading...')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  // Mock data - in real app, fetch from database
  const [projects, setProjects] = useState<Project[]>([
    {
      id: '1',
      name: 'E-commerce Platform Redesign',
      description: 'Complete redesign of the e-commerce platform with modern UI/UX',
      status: 'active',
      progress: 75,
      deadline: '2024-06-15',
      priority: 'high',
      team: ['John Doe', 'Jane Smith', 'Mike Johnson']
    },
    {
      id: '2',
      name: 'Mobile App Development',
      description: 'Native mobile app for iOS and Android platforms',
      status: 'active',
      progress: 45,
      deadline: '2024-07-20',
      priority: 'medium',
      team: ['Sarah Wilson', 'Tom Brown']
    },
    {
      id: '3',
      name: 'API Integration Project',
      description: 'Integration with third-party payment and shipping APIs',
      status: 'completed',
      progress: 100,
      deadline: '2024-04-30',
      priority: 'low',
      team: ['Alex Chen']
    }
  ])

  const [attendance, setAttendance] = useState<AttendanceRecord[]>([
    { date: '2024-05-01', checkIn: '09:00', checkOut: '18:00', status: 'present', hours: 9 },
    { date: '2024-04-30', checkIn: '09:15', checkOut: '18:30', status: 'late', hours: 9.25 },
    { date: '2024-04-29', checkIn: '08:45', checkOut: '17:30', status: 'present', hours: 8.75 },
    { date: '2024-04-28', checkIn: '09:00', checkOut: '14:00', status: 'half-day', hours: 5 },
  ])

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([
    {
      id: '1',
      type: 'vacation',
      startDate: '2024-05-20',
      endDate: '2024-05-25',
      reason: 'Family vacation',
      status: 'approved',
      days: 5
    },
    {
      id: '2',
      type: 'sick',
      startDate: '2024-04-15',
      endDate: '2024-04-16',
      reason: 'Medical appointment',
      status: 'approved',
      days: 2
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
            role: profile.role,
            department: profile.department || 'General',
            joinDate: profile.created_at,
            status: profile.is_online ? 'Active' : 'Offline'
          })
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
    const now = new Date()
    const today = now.toISOString().split('T')[0]
    const time = now.toTimeString().split(' ')[0].substring(0, 5)
    
    setAttendance(prev => [
      { date: today, checkIn: time, checkOut: '', status: 'present', hours: 0 },
      ...prev.filter(record => record.date !== today)
    ])
  }

  const handleCheckOut = async () => {
    const now = new Date()
    const today = now.toISOString().split('T')[0]
    const time = now.toTimeString().split(' ')[0].substring(0, 5)
    
    setAttendance(prev => prev.map(record => {
      if (record.date === today) {
        const checkInTime = new Date(`${today} ${record.checkIn}`)
        const checkOutTime = new Date(`${today} ${time}`)
        const hours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60)
        return { ...record, checkOut: time, hours: Math.round(hours * 100) / 100 }
      }
      return record
    }))
  }

  const handleLeaveRequest = () => {
    if (!newLeave.startDate || !newLeave.endDate || !newLeave.reason) return

    const start = new Date(newLeave.startDate)
    const end = new Date(newLeave.endDate)
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1

    const request: LeaveRequest = {
      id: Date.now().toString(),
      type: newLeave.type,
      startDate: newLeave.startDate,
      endDate: newLeave.endDate,
      reason: newLeave.reason,
      status: 'pending',
      days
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
      <div className="employee-dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    )
  }

  const navItems = [
    { id: 'overview', icon: <Home size={20} />, label: 'Overview' },
    { id: 'profile', icon: <User size={20} />, label: 'Profile' },
    { id: 'projects', icon: <Briefcase size={20} />, label: 'Projects' },
    { id: 'attendance', icon: <Clock size={20} />, label: 'Attendance' },
    { id: 'leave', icon: <Calendar size={20} />, label: 'Leave' },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings' },
  ]

  const today = new Date().toISOString().split('T')[0]
  const todayAttendance = attendance.find(record => record.date === today)
  const canCheckIn = !todayAttendance || !todayAttendance.checkIn
  const canCheckOut = todayAttendance && todayAttendance.checkIn && !todayAttendance.checkOut

  return (
    <div className="employee-dashboard">
      {/* Animated Background */}
      <div className="emp-bg-animation">
        <div className="emp-blob emp-blob-1"></div>
        <div className="emp-blob emp-blob-2"></div>
        <div className="emp-blob emp-blob-3"></div>
        <div className="emp-grid"></div>
        <div className="emp-particles"></div>
      </div>

      {/* Sidebar */}
      <aside className="emp-sidebar">
        <div className="emp-sidebar-header">
          <div className="emp-logo-section">
            <div className="emp-logo-wrapper">
              <img 
                src={settings.logoUrl || '/logo.png'} 
                alt={settings.orgName}
                className="emp-logo-image"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </div>
            <span className="emp-org-name">{settings.orgName}</span>
          </div>
        </div>

        <nav className="emp-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`emp-nav-item ${activeSection === item.id ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
              {activeSection === item.id && <ChevronRight size={16} />}
            </button>
          ))}
        </nav>

        <div className="emp-sidebar-footer">
          <div className="emp-user-section">
            <div className="emp-user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="emp-user-info">
              <div className="emp-user-name">{user?.name}</div>
              <div className="emp-user-role">{user?.role}</div>
              <div className="emp-user-dept">{user?.department}</div>
            </div>
          </div>
          <button className="emp-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="emp-main-content">
        {/* Header */}
        <header className="emp-header">
          <div className="emp-header-left">
            <h1 className="emp-header-title">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="emp-header-subtitle">
              Here's what's happening with your work today
            </p>
          </div>
          <div className="emp-header-right">
            <button className="emp-notification-btn" onClick={() => setShowNotifications(!showNotifications)}>
              <Bell size={20} />
              <span className="emp-notification-dot"></span>
            </button>
            <div className="emp-profile-menu">
              <button className="emp-profile-btn" onClick={() => setShowProfileMenu(!showProfileMenu)}>
                <div className="emp-avatar-small">{user?.name?.charAt(0).toUpperCase()}</div>
              </button>
              {showProfileMenu && (
                <div className="emp-dropdown">
                  <button onClick={() => setActiveSection('profile')}>
                    <User size={16} /> Profile
                  </button>
                  <button onClick={() => setActiveSection('settings')}>
                    <Settings size={16} /> Settings
                  </button>
                  <hr />
                  <button onClick={handleLogout}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="emp-content">
          {activeSection === 'overview' && <OverviewSection user={user} projects={projects} attendance={attendance} />}
          {activeSection === 'profile' && <ProfileSection user={user} />}
          {activeSection === 'projects' && <ProjectsSection projects={projects} />}
          {activeSection === 'attendance' && (
            <AttendanceSection 
              attendance={attendance} 
              onCheckIn={handleCheckIn} 
              onCheckOut={handleCheckOut}
              canCheckIn={canCheckIn}
              canCheckOut={canCheckOut}
            />
          )}
          {activeSection === 'leave' && (
            <LeaveSection 
              leaveRequests={leaveRequests}
              onNewLeave={() => setShowLeaveModal(true)}
            />
          )}
          {activeSection === 'settings' && <SettingsSection />}
        </div>
      </main>

      {/* Leave Request Modal */}
      {showLeaveModal && (
        <div className="emp-modal-overlay">
          <div className="emp-modal">
            <div className="emp-modal-header">
              <h2>Apply for Leave</h2>
              <button onClick={() => setShowLeaveModal(false)}>
                <AlertCircle size={20} />
              </button>
            </div>
            <div className="emp-modal-content">
              <div className="emp-form-group">
                <label>Leave Type</label>
                <select 
                  value={newLeave.type} 
                  onChange={(e) => setNewLeave(prev => ({ ...prev, type: e.target.value as LeaveRequest['type'] }))}
                >
                  <option value="vacation">Vacation</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              <div className="emp-form-row">
                <div className="emp-form-group">
                  <label>Start Date</label>
                  <input 
                    type="date" 
                    value={newLeave.startDate}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, startDate: e.target.value }))}
                  />
                </div>
                <div className="emp-form-group">
                  <label>End Date</label>
                  <input 
                    type="date" 
                    value={newLeave.endDate}
                    onChange={(e) => setNewLeave(prev => ({ ...prev, endDate: e.target.value }))}
                  />
                </div>
              </div>
              <div className="emp-form-group">
                <label>Reason</label>
                <textarea 
                  value={newLeave.reason}
                  onChange={(e) => setNewLeave(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Enter reason for leave..."
                  rows={4}
                />
              </div>
            </div>
            <div className="emp-modal-footer">
              <button className="emp-btn-secondary" onClick={() => setShowLeaveModal(false)}>
                Cancel
              </button>
              <button className="emp-btn-primary" onClick={handleLeaveRequest}>
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Overview Section Component
function OverviewSection({ user, projects, attendance }: any) {
  const activeProjects = projects.filter(p => p.status === 'active').length
  const completedProjects = projects.filter(p => p.status === 'completed').length
  const thisMonthAttendance = attendance.filter(a => {
    const recordDate = new Date(a.date)
    const now = new Date()
    return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear()
  })
  const presentDays = thisMonthAttendance.filter(a => a.status === 'present').length

  return (
    <div className="emp-overview">
      {/* Stats Cards */}
      <div className="emp-stats-grid">
        <div className="emp-stat-card emp-stat-primary">
          <div className="emp-stat-icon">
            <Briefcase size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value">{activeProjects}</div>
            <div className="emp-stat-label">Active Projects</div>
          </div>
          <div className="emp-stat-bg-icon">
            <Briefcase size={40} />
          </div>
        </div>

        <div className="emp-stat-card emp-stat-success">
          <div className="emp-stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value">{completedProjects}</div>
            <div className="emp-stat-label">Completed</div>
          </div>
          <div className="emp-stat-bg-icon">
            <CheckCircle size={40} />
          </div>
        </div>

        <div className="emp-stat-card emp-stat-warning">
          <div className="emp-stat-icon">
            <Calendar size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value">{presentDays}</div>
            <div className="emp-stat-label">Days Present</div>
          </div>
          <div className="emp-stat-bg-icon">
            <Calendar size={40} />
          </div>
        </div>

        <div className="emp-stat-card emp-stat-info">
          <div className="emp-stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value">92%</div>
            <div className="emp-stat-label">Performance</div>
          </div>
          <div className="emp-stat-bg-icon">
            <TrendingUp size={40} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="emp-recent-activity">
        <h2>Recent Activity</h2>
        <div className="emp-activity-list">
          <div className="emp-activity-item">
            <div className="emp-activity-icon emp-icon-success">
              <CheckCircle size={16} />
            </div>
            <div className="emp-activity-content">
              <div className="emp-activity-title">Project milestone completed</div>
              <div className="emp-activity-desc">E-commerce Platform Redesign - Phase 1</div>
              <div className="emp-activity-time">2 hours ago</div>
            </div>
          </div>
          <div className="emp-activity-item">
            <div className="emp-activity-icon emp-icon-info">
              <Clock size={16} />
            </div>
            <div className="emp-activity-content">
              <div className="emp-activity-title">Checked in</div>
              <div className="emp-activity-desc">Today at 9:00 AM</div>
              <div className="emp-activity-time">Today</div>
            </div>
          </div>
          <div className="emp-activity-item">
            <div className="emp-activity-icon emp-icon-warning">
              <Award size={16} />
            </div>
            <div className="emp-activity-content">
              <div className="emp-activity-title">Achievement unlocked</div>
              <div className="emp-activity-desc">5 projects completed this month</div>
              <div className="emp-activity-time">Yesterday</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Profile Section Component
function ProfileSection({ user }: any) {
  return (
    <div className="emp-profile">
      <div className="emp-profile-card">
        <div className="emp-profile-header">
          <div className="emp-profile-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="emp-profile-info">
            <h2>{user?.name}</h2>
            <p>{user?.role}</p>
            <div className="emp-profile-badge">Active</div>
          </div>
        </div>
        <div className="emp-profile-details">
          <div className="emp-detail-row">
            <span className="emp-detail-label">Email</span>
            <span className="emp-detail-value">{user?.email}</span>
          </div>
          <div className="emp-detail-row">
            <span className="emp-detail-label">Department</span>
            <span className="emp-detail-value">{user?.department}</span>
          </div>
          <div className="emp-detail-row">
            <span className="emp-detail-label">Join Date</span>
            <span className="emp-detail-value">{user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div className="emp-detail-row">
            <span className="emp-detail-label">Status</span>
            <span className="emp-detail-value">{user?.status}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Projects Section Component
function ProjectsSection({ projects }: any) {
  const [filter, setFilter] = useState('all')
  
  const filteredProjects = projects.filter(project => {
    if (filter === 'all') return true
    return project.status === filter
  })

  return (
    <div className="emp-projects">
      <div className="emp-section-header">
        <h2>My Projects</h2>
        <div className="emp-project-filters">
          <button 
            className={`emp-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`emp-filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button 
            className={`emp-filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>
      
      <div className="emp-projects-grid">
        {filteredProjects.map((project: any) => (
          <div key={project.id} className={`emp-project-card emp-project-${project.status}`}>
            <div className="emp-project-header">
              <h3>{project.name}</h3>
              <span className={`emp-project-status emp-status-${project.status}`}>
                {project.status}
              </span>
            </div>
            <p className="emp-project-desc">{project.description}</p>
            <div className="emp-project-progress">
              <div className="emp-progress-bar">
                <div 
                  className="emp-progress-fill" 
                  style={{ width: `${project.progress}%` }}
                ></div>
              </div>
              <span className="emp-progress-text">{project.progress}%</span>
            </div>
            <div className="emp-project-meta">
              <div className="emp-project-deadline">
                <Calendar size={14} />
                <span>{project.deadline}</span>
              </div>
              <div className={`emp-project-priority emp-priority-${project.priority}`}>
                {project.priority}
              </div>
            </div>
            <div className="emp-project-team">
              <Users size={14} />
              <span>{project.team.join(', ')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Attendance Section Component
function AttendanceSection({ attendance, onCheckIn, onCheckOut, canCheckIn, canCheckOut }: any) {
  return (
    <div className="emp-attendance">
      <div className="emp-attendance-header">
        <h2>Attendance Tracking</h2>
        <div className="emp-attendance-actions">
          {canCheckIn && (
            <button className="emp-btn-primary emp-btn-checkin" onClick={onCheckIn}>
              <Clock size={16} />
              Check In
            </button>
          )}
          {canCheckOut && (
            <button className="emp-btn-secondary emp-btn-checkout" onClick={onCheckOut}>
              <Clock size={16} />
              Check Out
            </button>
          )}
        </div>
      </div>

      <div className="emp-attendance-stats">
        <div className="emp-attendance-stat">
          <div className="emp-stat-number">{attendance.filter(a => a.status === 'present').length}</div>
          <div className="emp-stat-text">Days Present</div>
        </div>
        <div className="emp-attendance-stat">
          <div className="emp-stat-number">{attendance.filter(a => a.status === 'late').length}</div>
          <div className="emp-stat-text">Late Arrivals</div>
        </div>
        <div className="emp-attendance-stat">
          <div className="emp-stat-number">{attendance.reduce((acc: number, a: any) => acc + a.hours, 0).toFixed(1)}</div>
          <div className="emp-stat-text">Total Hours</div>
        </div>
      </div>

      <div className="emp-attendance-table">
        <h3>Recent Attendance</h3>
        <div className="emp-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th>Hours</th>
              </tr>
            </thead>
            <tbody>
              {attendance.slice(0, 10).map((record: any, index: number) => (
                <tr key={index}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>{record.checkIn || '-'}</td>
                  <td>{record.checkOut || '-'}</td>
                  <td>
                    <span className={`emp-status-badge emp-status-${record.status}`}>
                      {record.status}
                    </span>
                  </td>
                  <td>{record.hours || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// Leave Section Component
function LeaveSection({ leaveRequests, onNewLeave }: any) {
  return (
    <div className="emp-leave">
      <div className="emp-leave-header">
        <h2>Leave Management</h2>
        <button className="emp-btn-primary" onClick={onNewLeave}>
          <Plus size={16} />
          Apply for Leave
        </button>
      </div>

      <div className="emp-leave-stats">
        <div className="emp-leave-stat">
          <div className="emp-stat-number">{leaveRequests.filter(r => r.status === 'approved').length}</div>
          <div className="emp-stat-text">Approved</div>
        </div>
        <div className="emp-leave-stat">
          <div className="emp-stat-number">{leaveRequests.filter(r => r.status === 'pending').length}</div>
          <div className="emp-stat-text">Pending</div>
        </div>
        <div className="emp-leave-stat">
          <div className="emp-stat-number">{leaveRequests.reduce((acc: number, r: any) => acc + r.days, 0)}</div>
          <div className="emp-stat-text">Total Days</div>
        </div>
      </div>

      <div className="emp-leave-list">
        {leaveRequests.map((request: any) => (
          <div key={request.id} className="emp-leave-card">
            <div className="emp-leave-header">
              <div className="emp-leave-type">
                <Calendar size={16} />
                <span className={`emp-type-badge emp-type-${request.type}`}>
                  {request.type.charAt(0).toUpperCase() + request.type.slice(1)}
                </span>
              </div>
              <span className={`emp-leave-status emp-status-${request.status}`}>
                {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
              </span>
            </div>
            <div className="emp-leave-dates">
              <span>{new Date(request.startDate).toLocaleDateString()}</span>
              <span> - </span>
              <span>{new Date(request.endDate).toLocaleDateString()}</span>
              <span className="emp-days-count">({request.days} days)</span>
            </div>
            <p className="emp-leave-reason">{request.reason}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

// Settings Section Component
function SettingsSection() {
  return (
    <div className="emp-settings">
      <h2>Settings</h2>
      <div className="emp-settings-card">
        <h3>Notification Preferences</h3>
        <div className="emp-setting-item">
          <label>
            <input type="checkbox" defaultChecked />
            Email notifications for project updates
          </label>
        </div>
        <div className="emp-setting-item">
          <label>
            <input type="checkbox" defaultChecked />
            Daily attendance reminders
          </label>
        </div>
        <div className="emp-setting-item">
          <label>
            <input type="checkbox" />
            Weekly performance reports
          </label>
        </div>
      </div>
      
      <div className="emp-settings-card">
        <h3>Account Settings</h3>
        <div className="emp-setting-item">
          <label>Change Password</label>
          <button className="emp-btn-secondary">Update Password</button>
        </div>
        <div className="emp-setting-item">
          <label>Two-Factor Authentication</label>
          <button className="emp-btn-secondary">Enable 2FA</button>
        </div>
      </div>
    </div>
  )
}
