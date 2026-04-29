import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User, Briefcase, Clock, Calendar, CheckCircle, AlertCircle,
  TrendingUp, Award, Home, FileText, Settings, Bell, LogOut,
  Plus, Eye, Edit, Trash2, ChevronRight, Activity, Target,
  BarChart3, PieChart, Download, Star, Zap, Shield
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/SettingsContext'
import '../styles/IndividualDashboard.css'

interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  account_type: string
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
}

interface Activity {
  id: string
  type: 'project' | 'task' | 'achievement' | 'milestone'
  title: string
  description: string
  date: string
  icon: string
}

export default function IndividualDashboard() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('overview')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  // Mock data for individual user
  const [projects, setProjects] = useState<Project[]>([
    {
      id: '1',
      name: 'Personal Portfolio Website',
      description: 'Building a modern portfolio website to showcase my work',
      status: 'active',
      progress: 65,
      deadline: '2024-06-30',
      priority: 'high'
    },
    {
      id: '2',
      name: 'Freelance Mobile App',
      description: 'Mobile app development for a client project',
      status: 'active',
      progress: 40,
      deadline: '2024-07-15',
      priority: 'medium'
    },
    {
      id: '3',
      name: 'E-commerce Platform',
      description: 'Completed e-commerce platform for local business',
      status: 'completed',
      progress: 100,
      deadline: '2024-04-15',
      priority: 'low'
    }
  ])

  const [activities, setActivities] = useState<Activity[]>([
    {
      id: '1',
      type: 'project',
      title: 'Portfolio Milestone',
      description: 'Completed homepage design and navigation',
      date: '2 hours ago',
      icon: 'project'
    },
    {
      id: '2',
      type: 'achievement',
      title: 'New Client',
      description: 'Signed contract for mobile app development',
      date: '1 day ago',
      icon: 'achievement'
    },
    {
      id: '3',
      type: 'task',
      title: 'Code Review',
      description: 'Completed peer review for open source project',
      date: '2 days ago',
      icon: 'task'
    }
  ])

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (!authUser) {
          navigate('/login')
          return
        }

        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', authUser.id)
          .single()

        if (profile) {
          setUser({
            id: profile.user_id,
            name: profile.name,
            email: profile.email,
            role: profile.role,
            account_type: profile.account_type,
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

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="individual-dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your workspace...</p>
      </div>
    )
  }

  const navItems = [
    { id: 'overview', icon: <Home size={20} />, label: 'Overview' },
    { id: 'profile', icon: <User size={20} />, label: 'Profile' },
    { id: 'projects', icon: <Briefcase size={20} />, label: 'Projects' },
    { id: 'activity', icon: <Activity size={20} />, label: 'Activity' },
    { id: 'settings', icon: <Settings size={20} />, label: 'Settings' },
  ]

  const activeProjects = projects.filter(p => p.status === 'active').length
  const completedProjects = projects.filter(p => p.status === 'completed').length

  return (
    <div className="individual-dashboard">
      {/* Animated Background */}
      <div className="ind-bg-animation">
        <div className="ind-blob ind-blob-1"></div>
        <div className="ind-blob ind-blob-2"></div>
        <div className="ind-blob ind-blob-3"></div>
        <div className="ind-grid"></div>
        <div className="ind-particles"></div>
      </div>

      {/* Sidebar */}
      <aside className="ind-sidebar">
        <div className="ind-sidebar-header">
          <div className="ind-logo-section">
            <div className="ind-logo-wrapper">
              <img 
                src={settings.logoUrl || '/logo.png'} 
                alt={settings.orgName}
                className="ind-logo-image"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </div>
            <span className="ind-org-name">{settings.orgName}</span>
          </div>
        </div>

        <nav className="ind-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`ind-nav-item ${activeSection === item.id ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
              {activeSection === item.id && <ChevronRight size={16} />}
            </button>
          ))}
        </nav>

        <div className="ind-sidebar-footer">
          <div className="ind-user-section">
            <div className="ind-user-avatar">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="ind-user-info">
              <div className="ind-user-name">{user?.name}</div>
              <div className="ind-user-role">{user?.account_type}</div>
              <div className="ind-user-type">Individual</div>
            </div>
          </div>
          <button className="ind-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ind-main-content">
        {/* Header */}
        <header className="ind-header">
          <div className="ind-header-left">
            <h1 className="ind-header-title">
              Welcome back, {user?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="ind-header-subtitle">
              Manage your personal projects and track your progress
            </p>
          </div>
          <div className="ind-header-right">
            <button className="ind-notification-btn" onClick={() => setShowNotifications(!showNotifications)}>
              <Bell size={20} />
              <span className="ind-notification-dot"></span>
            </button>
            <div className="ind-profile-menu">
              <button className="ind-profile-btn" onClick={() => setShowProfileMenu(!showProfileMenu)}>
                <div className="ind-avatar-small">{user?.name?.charAt(0).toUpperCase()}</div>
              </button>
              {showProfileMenu && (
                <div className="ind-dropdown">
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
        <div className="ind-content">
          {activeSection === 'overview' && (
            <OverviewSection user={user} projects={projects} activities={activities} />
          )}
          {activeSection === 'profile' && <ProfileSection user={user} />}
          {activeSection === 'projects' && <ProjectsSection projects={projects} />}
          {activeSection === 'activity' && <ActivitySection activities={activities} />}
          {activeSection === 'settings' && <SettingsSection />}
        </div>
      </main>
    </div>
  )
}

// Overview Section Component
function OverviewSection({ user, projects, activities }: any) {
  const activeProjects = projects.filter(p => p.status === 'active').length
  const completedProjects = projects.filter(p => p.status === 'completed').length

  return (
    <div className="ind-overview">
      {/* Stats Cards */}
      <div className="ind-stats-grid">
        <div className="ind-stat-card ind-stat-primary">
          <div className="ind-stat-icon">
            <Briefcase size={24} />
          </div>
          <div className="ind-stat-info">
            <div className="ind-stat-value">{activeProjects}</div>
            <div className="ind-stat-label">Active Projects</div>
          </div>
          <div className="ind-stat-bg-icon">
            <Briefcase size={40} />
          </div>
        </div>

        <div className="ind-stat-card ind-stat-success">
          <div className="ind-stat-icon">
            <CheckCircle size={24} />
          </div>
          <div className="ind-stat-info">
            <div className="ind-stat-value">{completedProjects}</div>
            <div className="ind-stat-label">Completed</div>
          </div>
          <div className="ind-stat-bg-icon">
            <CheckCircle size={40} />
          </div>
        </div>

        <div className="ind-stat-card ind-stat-warning">
          <div className="ind-stat-icon">
            <Zap size={24} />
          </div>
          <div className="ind-stat-info">
            <div className="ind-stat-value">85%</div>
            <div className="ind-stat-label">Productivity</div>
          </div>
          <div className="ind-stat-bg-icon">
            <Zap size={40} />
          </div>
        </div>

        <div className="ind-stat-card ind-stat-info">
          <div className="ind-stat-icon">
            <Star size={24} />
          </div>
          <div className="ind-stat-info">
            <div className="ind-stat-value">4.8</div>
            <div className="ind-stat-label">Rating</div>
          </div>
          <div className="ind-stat-bg-icon">
            <Star size={40} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="ind-recent-activity">
        <h2>Recent Activity</h2>
        <div className="ind-activity-list">
          {activities.slice(0, 5).map((activity: any) => (
            <div key={activity.id} className="ind-activity-item">
              <div className={`ind-activity-icon ind-icon-${activity.type}`}>
                {activity.type === 'project' && <Briefcase size={16} />}
                {activity.type === 'achievement' && <Award size={16} />}
                {activity.type === 'task' && <CheckCircle size={16} />}
                {activity.type === 'milestone' && <Target size={16} />}
              </div>
              <div className="ind-activity-content">
                <div className="ind-activity-title">{activity.title}</div>
                <div className="ind-activity-desc">{activity.description}</div>
                <div className="ind-activity-time">{activity.date}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Profile Section Component
function ProfileSection({ user }: any) {
  return (
    <div className="ind-profile">
      <div className="ind-profile-card">
        <div className="ind-profile-header">
          <div className="ind-profile-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="ind-profile-info">
            <h2>{user?.name}</h2>
            <p>{user?.account_type} Account</p>
            <div className="ind-profile-badge">Verified</div>
          </div>
        </div>
        <div className="ind-profile-details">
          <div className="ind-detail-row">
            <span className="ind-detail-label">Email</span>
            <span className="ind-detail-value">{user?.email}</span>
          </div>
          <div className="ind-detail-row">
            <span className="ind-detail-label">Account Type</span>
            <span className="ind-detail-value">{user?.account_type}</span>
          </div>
          <div className="ind-detail-row">
            <span className="ind-detail-label">Member Since</span>
            <span className="ind-detail-value">{user?.joinDate ? new Date(user.joinDate).toLocaleDateString() : 'N/A'}</span>
          </div>
          <div className="ind-detail-row">
            <span className="ind-detail-label">Status</span>
            <span className="ind-detail-value">{user?.status}</span>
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
    <div className="ind-projects">
      <div className="ind-section-header">
        <h2>My Projects</h2>
        <div className="ind-project-filters">
          <button 
            className={`ind-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`ind-filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button 
            className={`ind-filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completed
          </button>
        </div>
      </div>
      
      <div className="ind-projects-grid">
        {filteredProjects.map((project: any) => (
          <div key={project.id} className={`ind-project-card ind-project-${project.status}`}>
            <div className="ind-project-header">
              <h3>{project.name}</h3>
              <span className={`ind-project-status ind-status-${project.status}`}>
                {project.status}
              </span>
            </div>
            <p className="ind-project-desc">{project.description}</p>
            <div className="ind-project-progress">
              <div className="ind-progress-bar">
                <div 
                  className="ind-progress-fill" 
                  style={{ width: `${project.progress}%` }}
                ></div>
              </div>
              <span className="ind-progress-text">{project.progress}%</span>
            </div>
            <div className="ind-project-meta">
              <div className="ind-project-deadline">
                <Calendar size={14} />
                <span>{project.deadline}</span>
              </div>
              <div className={`ind-project-priority ind-priority-${project.priority}`}>
                {project.priority}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Activity Section Component
function ActivitySection({ activities }: any) {
  return (
    <div className="ind-activity">
      <h2>Activity Timeline</h2>
      <div className="ind-timeline">
        {activities.map((activity: any, index: number) => (
          <div key={activity.id} className="ind-timeline-item">
            <div className="ind-timeline-marker">
              <div className={`ind-timeline-icon ind-icon-${activity.type}`}>
                {activity.type === 'project' && <Briefcase size={16} />}
                {activity.type === 'achievement' && <Award size={16} />}
                {activity.type === 'task' && <CheckCircle size={16} />}
                {activity.type === 'milestone' && <Target size={16} />}
              </div>
            </div>
            <div className="ind-timeline-content">
              <div className="ind-timeline-header">
                <h3>{activity.title}</h3>
                <span className="ind-timeline-date">{activity.date}</span>
              </div>
              <p className="ind-timeline-desc">{activity.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Settings Section Component
function SettingsSection() {
  return (
    <div className="ind-settings">
      <h2>Settings</h2>
      <div className="ind-settings-card">
        <h3>Preferences</h3>
        <div className="ind-setting-item">
          <label>
            <input type="checkbox" defaultChecked />
            Enable email notifications
          </label>
        </div>
        <div className="ind-setting-item">
          <label>
            <input type="checkbox" defaultChecked />
            Show project reminders
          </label>
        </div>
        <div className="ind-setting-item">
          <label>
            <input type="checkbox" />
            Public profile visibility
          </label>
        </div>
      </div>
      
      <div className="ind-settings-card">
        <h3>Account Settings</h3>
        <div className="ind-setting-item">
          <label>Change Password</label>
          <button className="ind-btn-secondary">Update Password</button>
        </div>
        <div className="ind-setting-item">
          <label>Two-Factor Authentication</label>
          <button className="ind-btn-secondary">Enable 2FA</button>
        </div>
      </div>
    </div>
  )
}
