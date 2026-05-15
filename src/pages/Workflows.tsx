import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Grid, CheckCircle, Clock, Calendar, Search, Filter, Plus, Briefcase, User, 
  Eye, Edit, MoreVertical, Flag, Building2, DollarSign, Tag
} from 'lucide-react'
import BackButton from '../components/BackButton'
import { useSettings } from '../lib/SettingsContext'
import { supabase } from '../lib/supabase'
import '../styles/Workflows.css'
import '../styles/WorkflowsSidebar.css'

// Types
interface Project {
  id: string
  name: string
  description: string
  status: 'completed' | 'assigned' | 'upcoming' | 'pending'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignee?: string
  team: string[]
  startDate: string
  endDate: string
  progress: number
  budget?: number
  tags: string[]
  client?: string
  category: string
}

// Mock data - replace with actual API calls
const mockProjects: Project[] = [
  {
    id: '1',
    name: 'E-commerce Platform Redesign',
    description: 'Complete overhaul of the existing e-commerce platform with modern UI/UX',
    status: 'completed',
    priority: 'high',
    assignee: 'John Doe',
    team: ['John Doe', 'Jane Smith', 'Mike Johnson'],
    startDate: '2024-01-15',
    endDate: '2024-03-20',
    progress: 100,
    budget: 50000,
    tags: ['UI/UX', 'React', 'Node.js'],
    client: 'Tech Corp',
    category: 'Web Development'
  },
  {
    id: '2',
    name: 'Mobile App Development',
    description: 'Native iOS and Android app for customer engagement',
    status: 'assigned',
    priority: 'urgent',
    assignee: 'Sarah Wilson',
    team: ['Sarah Wilson', 'Tom Brown', 'Lisa Davis'],
    startDate: '2024-02-01',
    endDate: '2024-05-15',
    progress: 65,
    budget: 75000,
    tags: ['Mobile', 'React Native', 'Firebase'],
    client: 'StartupXYZ',
    category: 'Mobile Development'
  },
  {
    id: '3',
    name: 'Data Analytics Dashboard',
    description: 'Real-time analytics dashboard for business intelligence',
    status: 'assigned',
    priority: 'medium',
    assignee: 'Mike Chen',
    team: ['Mike Chen', 'Amy Lee'],
    startDate: '2024-02-10',
    endDate: '2024-04-30',
    progress: 40,
    budget: 30000,
    tags: ['Analytics', 'Python', 'PostgreSQL'],
    client: 'DataCorp',
    category: 'Data Science'
  },
  {
    id: '4',
    name: 'Cloud Migration Project',
    description: 'Migrate existing infrastructure to AWS cloud platform',
    status: 'upcoming',
    priority: 'high',
    assignee: 'David Kim',
    team: ['David Kim', 'Rachel Green', 'Chris Taylor'],
    startDate: '2024-04-01',
    endDate: '2024-07-15',
    progress: 0,
    budget: 120000,
    tags: ['AWS', 'DevOps', 'Migration'],
    client: 'Enterprise Inc',
    category: 'Infrastructure'
  },
  {
    id: '5',
    name: 'API Integration Service',
    description: 'Third-party API integration for payment processing',
    status: 'pending',
    priority: 'medium',
    assignee: 'Not assigned',
    team: [],
    startDate: '2024-03-15',
    endDate: '2024-05-30',
    progress: 0,
    budget: 25000,
    tags: ['API', 'Integration', 'Payment'],
    client: 'Finance Co',
    category: 'Backend Development'
  },
  {
    id: '6',
    name: 'Marketing Website',
    description: 'Landing page and marketing website for product launch',
    status: 'completed',
    priority: 'low',
    assignee: 'Emma Watson',
    team: ['Emma Watson', 'Oliver Brown'],
    startDate: '2024-01-01',
    endDate: '2024-02-15',
    progress: 100,
    budget: 15000,
    tags: ['Marketing', 'Web Design', 'CMS'],
    client: 'Brand Agency',
    category: 'Web Development'
  },
  {
    id: '7',
    name: 'Security Audit',
    description: 'Comprehensive security audit and vulnerability assessment',
    status: 'upcoming',
    priority: 'urgent',
    assignee: 'Security Team',
    team: ['Alex Turner', 'Sophie Martin'],
    startDate: '2024-03-20',
    endDate: '2024-04-10',
    progress: 0,
    budget: 20000,
    tags: ['Security', 'Audit', 'Compliance'],
    client: 'SecureBank',
    category: 'Security'
  },
  {
    id: '8',
    name: 'Customer Portal',
    description: 'Self-service customer portal for account management',
    status: 'pending',
    priority: 'medium',
    assignee: 'Not assigned',
    team: [],
    startDate: '2024-04-10',
    endDate: '2024-06-30',
    progress: 0,
    budget: 40000,
    tags: ['Portal', 'Customer Service', 'React'],
    client: 'Service Corp',
    category: 'Web Development'
  }
]

export default function Workflows() {
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [projects] = useState<Project[]>(mockProjects)
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'urgent'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in-progress' | 'upcoming' | 'assigned'>('all')
  const [activeStatCard, setActiveStatCard] = useState<'all' | 'completed' | 'pending' | 'upcoming'>('all')
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)

  // Get current user on component mount
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser }, error } = await supabase.auth.getUser()
        if (error) {
          console.error('Error getting user:', error)
          return
        }
        
        if (authUser) {
          setUser({
            name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
            email: authUser.email || 'user@example.com'
          })
        }
      } catch (error) {
        console.error('Error fetching user:', error)
      }
    }

    getCurrentUser()
  }, [])

  // Calculate stats
  const stats = {
    total: projects.length,
    completed: projects.filter(p => p.status === 'completed').length,
    pending: projects.filter(p => p.status === 'assigned' || p.status === 'pending').length,
    upcoming: projects.filter(p => p.status === 'upcoming').length
  }

  // Filter projects based on active stat card and filters
  const filteredProjects = projects.filter(project => {
    // Filter by stat card selection
    if (activeStatCard === 'completed' && project.status !== 'completed') return false
    if (activeStatCard === 'pending' && !['assigned', 'pending'].includes(project.status)) return false
    if (activeStatCard === 'upcoming' && project.status !== 'upcoming') return false

    // Filter by search
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      if (!project.name.toLowerCase().includes(searchLower) &&
          !project.description.toLowerCase().includes(searchLower) &&
          !project.client?.toLowerCase().includes(searchLower)) {
        return false
      }
    }

    // Filter by priority
    if (priorityFilter !== 'all' && project.priority !== priorityFilter) return false

    // Filter by status
    if (statusFilter !== 'all') {
      if (statusFilter === 'in-progress' && !['assigned', 'pending'].includes(project.status)) return false
      if (statusFilter !== 'in-progress' && project.status !== statusFilter) return false
    }

    return true
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return settings.workflowCompletedColor || '#10b981'
      case 'assigned': return settings.workflowAssignedColor || settings.primaryColor
      case 'pending': return settings.workflowPendingColor || settings.accentColor
      case 'upcoming': return settings.workflowUpcomingColor || settings.secondaryColor
      default: return '#64748b'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return settings.workflowUrgentPriorityColor || '#ef4444'
      case 'high': return settings.workflowHighPriorityColor || settings.accentColor
      case 'medium': return settings.workflowMediumPriorityColor || '#fbbf24'
      case 'low': return settings.workflowLowPriorityColor || '#64748b'
      default: return '#64748b'
    }
  }

  return (
    <div className="clicktake-workflows">
      {/* 3D Particle Effects */}
      <div className="particle-container">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-section">
            <div className="logo-wrapper">
              <img 
                src={settings.logoUrl || '/logo.png'} 
                alt={settings.orgName || 'CLICKTAKETECH'}
                className="logo-image"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                  const fallback = e.currentTarget.nextElementSibling as HTMLElement
                  if (fallback) fallback.style.display = 'flex'
                }}
              />
              <div className="logo-fallback" style={{ display: 'none' }}>
                <span className="logo-text">{settings.orgName || 'CLICKTAKETECH'}</span>
              </div>
            </div>
            <span className="admin-label">{settings.orgTagline || 'Admin Panel'}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <a href="/dashboard" className="nav-link">
            <Grid size={20} />
            <span>Dashboard</span>
          </a>
          <a href="/users" className="nav-link">
            <User size={20} />
            <span>Users</span>
          </a>
          <a href="/workflows" className="nav-link active">
            <Briefcase size={20} />
            <span>Workflows</span>
          </a>
          <a href="/rbac" className="nav-link">
            <Flag size={20} />
            <span>RBAC Access</span>
          </a>
          <a href="/settings" className="nav-link">
            <Search size={20} />
            <span>Settings</span>
          </a>
        </nav>

        <div className="sidebar-footer">
          <div className="user-section">
            <div className="user-avatar">
              <User size={24} />
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name || 'Loading...'}</div>
              <div className="user-email">{user?.email || 'Loading...'}</div>
              <div className="user-badges">
                <span className="online-badge">ONLINE</span>
                <span className="role-badge">SUPER ADMIN</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Stats Cards */}
        <div className="stats-container">
          <div 
            className={`stat-card ${activeStatCard === 'all' ? 'active' : ''}`}
            onClick={() => setActiveStatCard('all')}
            style={{ '--accent-color': settings.primaryColor } as React.CSSProperties}
          >
            <div className="stat-icon">
              <Grid size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-count">{stats.total}</div>
              <div className="stat-label">All Projects</div>
            </div>
          </div>

          <div 
            className={`stat-card ${activeStatCard === 'completed' ? 'active' : ''}`}
            onClick={() => setActiveStatCard('completed')}
            style={{ '--accent-color': settings.primaryColor } as React.CSSProperties}
          >
            <div className="stat-icon">
              <CheckCircle size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-count">{stats.completed}</div>
              <div className="stat-label">Finished</div>
            </div>
          </div>

          <div 
            className={`stat-card ${activeStatCard === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveStatCard('pending')}
            style={{ '--accent-color': settings.workflowPendingColor || settings.accentColor } as React.CSSProperties}
          >
            <div className="stat-icon">
              <Clock size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-count">{stats.pending}</div>
              <div className="stat-label">In Progress</div>
            </div>
          </div>

          <div 
            className={`stat-card ${activeStatCard === 'upcoming' ? 'active' : ''}`}
            onClick={() => setActiveStatCard('upcoming')}
            style={{ '--accent-color': settings.workflowUpcomingColor || settings.secondaryColor } as React.CSSProperties}
          >
            <div className="stat-icon">
              <Calendar size={24} />
            </div>
            <div className="stat-info">
              <div className="stat-count">{stats.upcoming}</div>
              <div className="stat-label">Scheduled</div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="search-input">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select 
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as any)}
            className="filter-select"
          >
            <option value="all">All Priority</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
            <option value="upcoming">Upcoming</option>
            <option value="assigned">Assigned</option>
          </select>

          <button className="add-project-btn">
            <Plus size={20} />
            Add Project
          </button>
        </div>

        {/* Projects Grid */}
        <div className="projects-grid">
          {filteredProjects.map((project) => (
            <div key={project.id} className="project-card">
              {/* Status and Priority Badges */}
              <div className="card-header">
                <div 
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(project.status) }}
                >
                  {project.status === 'completed' && 'Completed'}
                  {project.status === 'assigned' && 'In Progress'}
                  {project.status === 'pending' && 'In Progress'}
                  {project.status === 'upcoming' && 'Upcoming'}
                </div>
                <div 
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(project.priority) }}
                >
                  {project.priority.toUpperCase()}
                </div>
              </div>

              {/* Project Title and Description */}
              <h3 className="project-title">{project.name}</h3>
              <p className="project-description">{project.description}</p>

              <div className="divider"></div>

              {/* Client Info */}
              {project.client && (
                <div className="client-info">
                  <Building2 size={16} />
                  <span>{project.client}</span>
                </div>
              )}

              {/* Assignee and Due Date */}
              <div className="meta-row">
                <div className="assignee-info">
                  <User size={16} />
                  <span>{project.assignee || 'Unassigned'}</span>
                </div>
                <div className="due-date">
                  <Calendar size={16} />
                  <span>{project.endDate}</span>
                </div>
              </div>

              {/* Budget Badge */}
              {project.budget && (
                <div className="budget-badge">
                  <DollarSign size={16} />
                  <span>${project.budget.toLocaleString()}</span>
                </div>
              )}

              {/* Tech Stack Tags */}
              <div className="tech-tags">
                {project.tags.map((tag, index) => (
                  <span key={index} className="tech-tag">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Progress Bar */}
              <div className="progress-section">
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${project.progress}%` }}
                  ></div>
                </div>
                <span className="progress-percentage">{project.progress}%</span>
              </div>

              {/* Action Icons */}
              <div className="action-icons">
                <button className="action-btn">
                  <Eye size={18} />
                </button>
                <button className="action-btn">
                  <Edit size={18} />
                </button>
                <button className="action-btn">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
