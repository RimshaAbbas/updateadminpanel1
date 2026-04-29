import { useState, useMemo, useEffect } from 'react'
import { 
  Users, Code, PenTool, Clipboard, Megaphone, TrendingUp, Heart, DollarSign,
  Search, Plus, Grid, List, Mail, Phone, MapPin, Calendar, Eye, Edit, Trash2, Star, X
} from 'lucide-react'
import { useSettings } from '../lib/SettingsContext'
import { supabase } from '../lib/supabase'
import '../styles/Workflows.css'

// Sample employee data
const employees = [
  {
    id: 1,
    name: "Alex Johnson",
    role: "Senior Frontend Developer",
    department: "Developers",
    email: "alex.johnson@clicktaketech.com",
    phone: "+1 (555) 001-0001",
    location: "New York, USA",
    joinDate: "Jan 15, 2021",
    salary: "$95,000",
    status: "Active",
    performance: 5,
    projects: 12,
    tasksDone: 148,
    experience: "6 yrs",
    skills: ["React", "TypeScript", "Node.js", "GraphQL"],
    initials: "AJ",
    color: "#3b82f6"
  },
  {
    id: 2,
    name: "Sarah Williams",
    role: "UI/UX Lead Designer",
    department: "Designers",
    email: "sarah.w@clicktaketech.com",
    phone: "+1 (555) 002-0002",
    location: "Los Angeles, USA",
    joinDate: "Mar 8, 2020",
    salary: "$88,000",
    status: "Active",
    performance: 5,
    projects: 9,
    tasksDone: 203,
    experience: "7 yrs",
    skills: ["Figma", "Adobe XD", "Illustrator", "Prototyping"],
    initials: "SW",
    color: "#e91e8c"
  },
  {
    id: 3,
    name: "Michael Chen",
    role: "Backend Developer",
    department: "Developers",
    email: "m.chen@clicktaketech.com",
    phone: "+1 (555) 003-0003",
    location: "San Francisco, USA",
    joinDate: "Jun 22, 2022",
    salary: "$85,000",
    status: "Remote",
    performance: 4,
    projects: 8,
    tasksDone: 97,
    experience: "4 yrs",
    skills: ["Python", "Django", "PostgreSQL", "Docker"],
    initials: "MC",
    color: "#7c3aed"
  },
  {
    id: 4,
    name: "Emily Rodriguez",
    role: "Project Manager",
    department: "Project Managers",
    email: "emily.r@clicktaketech.com",
    phone: "+1 (555) 004-0004",
    location: "Chicago, USA",
    joinDate: "Feb 10, 2019",
    salary: "$92,000",
    status: "Active",
    performance: 5,
    projects: 21,
    tasksDone: 312,
    experience: "8 yrs",
    skills: ["Agile", "Scrum", "Jira", "Risk Management"],
    initials: "ER",
    color: "#f59e0b"
  },
  {
    id: 5,
    name: "David Kim",
    role: "Digital Marketing Manager",
    department: "Marketing",
    email: "d.kim@clicktaketech.com",
    phone: "+1 (555) 005-0005",
    location: "Seattle, USA",
    joinDate: "Sep 5, 2021",
    salary: "$78,000",
    status: "Active",
    performance: 4,
    projects: 15,
    tasksDone: 189,
    experience: "5 yrs",
    skills: ["SEO", "Google Ads", "Analytics", "Content"],
    initials: "DK",
    color: "#10b981"
  },
  {
    id: 6,
    name: "Priya Sharma",
    role: "DevOps Engineer",
    department: "Developers",
    email: "priya.s@clicktaketech.com",
    phone: "+1 (555) 006-0006",
    location: "Austin, USA",
    joinDate: "Apr 18, 2022",
    salary: "$98,000",
    status: "Active",
    performance: 5,
    projects: 10,
    tasksDone: 134,
    experience: "5 yrs",
    skills: ["AWS", "Kubernetes", "CI/CD", "Terraform"],
    initials: "PS",
    color: "#06b6d4"
  },
  {
    id: 7,
    name: "James Wilson",
    role: "Sales Executive",
    department: "Sales",
    email: "j.wilson@clicktaketech.com",
    phone: "+1 (555) 007-0007",
    location: "Miami, USA",
    joinDate: "Jul 30, 2020",
    salary: "$72,000",
    status: "Active",
    performance: 4,
    projects: 6,
    tasksDone: 245,
    experience: "6 yrs",
    skills: ["CRM", "Negotiation", "B2B Sales", "HubSpot"],
    initials: "JW",
    color: "#06b6d4"
  },
  {
    id: 8,
    name: "Lisa Thompson",
    role: "HR Manager",
    department: "HR",
    email: "lisa.t@clicktaketech.com",
    phone: "+1 (555) 008-0008",
    location: "Boston, USA",
    joinDate: "Nov 12, 2018",
    salary: "$82,000",
    status: "Active",
    performance: 5,
    projects: 4,
    tasksDone: 421,
    experience: "9 yrs",
    skills: ["Recruitment", "Payroll", "Labor Law", "Training"],
    initials: "LT",
    color: "#ef4444"
  },
  {
    id: 9,
    name: "Ryan Park",
    role: "React Native Developer",
    department: "Developers",
    email: "ryan.p@clicktaketech.com",
    phone: "+1 (555) 009-0009",
    location: "Denver, USA",
    joinDate: "Aug 14, 2023",
    salary: "$80,000",
    status: "On Leave",
    performance: 3,
    projects: 5,
    tasksDone: 62,
    experience: "3 yrs",
    skills: ["React Native", "iOS", "Android", "Redux"],
    initials: "RP",
    color: "#3b82f6"
  },
  {
    id: 10,
    name: "Amanda Foster",
    role: "Brand Designer",
    department: "Designers",
    email: "amanda.f@clicktaketech.com",
    phone: "+1 (555) 010-0010",
    location: "Portland, USA",
    joinDate: "May 22, 2022",
    salary: "$75,000",
    status: "Remote",
    performance: 4,
    projects: 7,
    tasksDone: 118,
    experience: "4 yrs",
    skills: ["Branding", "Photoshop", "Motion Design", "Canva"],
    initials: "AF",
    color: "#e91e8c"
  },
  {
    id: 11,
    name: "Carlos Mendez",
    role: "Finance Analyst",
    department: "Finance",
    email: "carlos.m@clicktaketech.com",
    phone: "+1 (555) 011-0011",
    location: "Houston, USA",
    joinDate: "Jan 9, 2021",
    salary: "$87,000",
    status: "Active",
    performance: 4,
    projects: 3,
    tasksDone: 89,
    experience: "5 yrs",
    skills: ["Excel", "SAP", "Forecasting", "Budgeting"],
    initials: "CM",
    color: "#eab308"
  },
  {
    id: 12,
    name: "Nina Patel",
    role: "Social Media Specialist",
    department: "Marketing",
    email: "nina.p@clicktaketech.com",
    phone: "+1 (555) 012-0012",
    location: "Phoenix, USA",
    joinDate: "Oct 3, 2022",
    salary: "$65,000",
    status: "Part-Time",
    performance: 3,
    projects: 8,
    tasksDone: 156,
    experience: "3 yrs",
    skills: ["Instagram", "TikTok", "Copywriting", "Analytics"],
    initials: "NP",
    color: "#10b981"
  }
]

export default function Employees() {
  const { settings } = useSettings()
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [showAddModal, setShowAddModal] = useState(false)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    department: '',
    role: '',
    status: 'Active',
    projects: 0,
    salary: '',
    joinDate: '',
    email: '',
    phone: '',
    location: ''
  })

  // Handle stat card click
  const handleStatCardClick = (category: string) => {
    setDepartmentFilter(category)
  }

  // Get department count
  const getDepartmentCount = (dept: string) => {
    return employees.filter(e => e.department === dept).length
  }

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

  // Filter employees
  const filteredEmployees = useMemo(() => {
    let filtered = employees

    // Department filter
    if (departmentFilter !== 'All Employees') {
      filtered = filtered.filter(e => e.department === departmentFilter)
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(e => 
        e.name.toLowerCase().includes(searchLower) ||
        e.role.toLowerCase().includes(searchLower) ||
        e.department.toLowerCase().includes(searchLower)
      )
    }

    return filtered
  }, [searchTerm, departmentFilter])

  // Render performance stars
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < rating ? 'fill-current' : ''}
        style={{ color: i < rating ? '#e91e8c' : '#4b5563' }}
      />
    ))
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
            <Users size={20} />
            <span>Users</span>
          </a>
          <a href="/workflows" className="nav-link">
            <Clipboard size={20} />
            <span>Workflows</span>
          </a>
          <a href="/employees" className="nav-link active">
            <Users size={20} />
            <span>Employees</span>
          </a>
          <a href="/rbac" className="nav-link">
            <Heart size={20} />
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
              <Users size={24} />
            </div>
            <div className="user-info">
              <div className="user-name">{user?.name || 'Admin User'}</div>
              <div className="user-email">{user?.email || 'admin@clicktake.tech'}</div>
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
        {/* Header */}
        <div className="page-header">
          <h1>Employees Management</h1>
          <p>Manage your team members and their information</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-container-horizontal">
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'All Employees' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('All Employees')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#7c3aed' }}>
              <Users size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{employees.length}</div>
              <div className="stat-label-horizontal">All Employees</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'Developers' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('Developers')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#3b82f6' }}>
              <Code size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('Developers')}</div>
              <div className="stat-label-horizontal">Developers</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'Designers' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('Designers')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#e91e8c' }}>
              <PenTool size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('Designers')}</div>
              <div className="stat-label-horizontal">Designers</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'Project Managers' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('Project Managers')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#f59e0b' }}>
              <Clipboard size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('Project Managers')}</div>
              <div className="stat-label-horizontal">Project Managers</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'Marketing' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('Marketing')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#10b981' }}>
              <Megaphone size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('Marketing')}</div>
              <div className="stat-label-horizontal">Marketing</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'Sales' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('Sales')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#06b6d4' }}>
              <TrendingUp size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('Sales')}</div>
              <div className="stat-label-horizontal">Sales</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'HR' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('HR')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#ef4444' }}>
              <Heart size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('HR')}</div>
              <div className="stat-label-horizontal">HR</div>
            </div>
          </div>
          <div 
            className={`stat-card-horizontal ${departmentFilter === 'Finance' ? 'active' : ''}`}
            onClick={() => handleStatCardClick('Finance')}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-icon-horizontal" style={{ background: '#eab308' }}>
              <DollarSign size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{getDepartmentCount('Finance')}</div>
              <div className="stat-label-horizontal">Finance</div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="search-input">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search employees by name, role, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="department-filter">
            <select 
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="department-select"
            >
              <option value="All">All Departments</option>
              <option value="Developers">Developers</option>
              <option value="Designers">Designers</option>
              <option value="Project Managers">Project Managers</option>
              <option value="Marketing">Marketing</option>
              <option value="Sales">Sales</option>
              <option value="HR">HR</option>
              <option value="Finance">Finance</option>
            </select>
          </div>

          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={18} />
            </button>
            <button 
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={18} />
            </button>
          </div>

          <button className="add-employee-btn" onClick={() => setShowAddModal(true)}>
            <Plus size={20} />
            Add Employee
          </button>
        </div>

        {/* Results Count */}
        <div className="results-count">
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>

        {/* Grid View */}
        {viewMode === 'grid' && (
          <div className="employees-grid">
            {filteredEmployees.map((employee) => (
              <div key={employee.id} className="employee-card">
                {/* Banner */}
                <div 
                  className="employee-banner"
                  style={{ background: `linear-gradient(135deg, ${employee.color}88, ${employee.color})` }}
                />
                
                {/* Avatar */}
                <div className="employee-avatar-section">
                  <div className="employee-avatar">
                    <div className="avatar-initials" style={{ background: employee.color }}>
                      {employee.initials}
                    </div>
                    <div 
                      className="status-dot"
                      style={{ 
                        backgroundColor: 
                          employee.status === 'Active' ? '#10b981' : 
                          employee.status === 'Remote' ? '#3b82f6' : 
                          employee.status === 'On Leave' ? '#f59e0b' : 
                          employee.status === 'Part-Time' ? '#fb923c' : '#6b7280'
                      }}
                    />
                  </div>
                </div>

                {/* Info */}
                <div className="employee-info">
                  <h3 className="employee-name">{employee.name}</h3>
                  <p className="employee-role">{employee.role}</p>
                  <div className="department-badge" style={{ background: `${employee.color}20`, borderColor: employee.color }}>
                    {employee.department}
                  </div>
                  <div className="performance-stars">
                    {renderStars(employee.performance)}
                  </div>
                </div>

                {/* Stats */}
                <div className="employee-stats">
                  <div className="stat-item">
                    <span className="stat-value">{employee.projects}</span>
                    <span className="stat-label">Projects</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">{employee.tasksDone}</span>
                    <span className="stat-label">Tasks Done</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">{employee.experience}</span>
                    <span className="stat-label">Experience</span>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="employee-contact">
                  <div className="contact-item">
                    <Mail size={14} />
                    <span>{employee.email}</span>
                  </div>
                  <div className="contact-item">
                    <Phone size={14} />
                    <span>{employee.phone}</span>
                  </div>
                  <div className="contact-item">
                    <MapPin size={14} />
                    <span>{employee.location}</span>
                  </div>
                  <div className="contact-item">
                    <Calendar size={14} />
                    <span>{employee.joinDate}</span>
                  </div>
                </div>

                {/* Skills */}
                <div className="employee-skills">
                  {employee.skills.slice(0, 4).map((skill, index) => (
                    <span key={index} className="skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="employee-actions">
                  <div className="status-badge" style={{ 
                    backgroundColor: 
                      employee.status === 'Active' ? '#10b98120' : 
                      employee.status === 'Remote' ? '#3b82f620' : 
                      employee.status === 'On Leave' ? '#f59e0b20' : 
                      employee.status === 'Part-Time' ? '#fb923c20' : '#6b728020',
                    color: 
                      employee.status === 'Active' ? '#10b981' : 
                      employee.status === 'Remote' ? '#3b82f6' : 
                      employee.status === 'On Leave' ? '#f59e0b' : 
                      employee.status === 'Part-Time' ? '#fb923c' : '#6b7280'
                  }}>
                    {employee.status}
                  </div>
                  <div className="action-icons">
                    <button className="action-btn">
                      <Eye size={16} />
                    </button>
                    <button className="action-btn">
                      <Edit size={16} />
                    </button>
                    <button className="action-btn">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {viewMode === 'list' && (
          <div className="employees-table-container">
            <table className="employees-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Projects</th>
                  <th>Salary</th>
                  <th>Join Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="table-employee">
                        <div className="table-avatar">
                          <div className="avatar-initials" style={{ background: employee.color }}>
                            {employee.initials}
                          </div>
                          <div 
                            className="status-dot"
                            style={{ 
                              backgroundColor: 
                                employee.status === 'Active' ? '#10b981' : 
                                employee.status === 'Remote' ? '#3b82f6' : 
                                employee.status === 'On Leave' ? '#f59e0b' : 
                                employee.status === 'Part-Time' ? '#fb923c' : '#6b7280'
                            }}
                          />
                        </div>
                        <span>{employee.name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="department-badge" style={{ background: `${employee.color}20`, borderColor: employee.color }}>
                        {employee.department}
                      </div>
                    </td>
                    <td>{employee.role}</td>
                    <td>
                      <div className="status-badge" style={{ 
                        backgroundColor: 
                          employee.status === 'Active' ? '#10b98120' : 
                          employee.status === 'Remote' ? '#3b82f620' : 
                          employee.status === 'On Leave' ? '#f59e0b20' : 
                          employee.status === 'Part-Time' ? '#fb923c20' : '#6b728020',
                        color: 
                          employee.status === 'Active' ? '#10b981' : 
                          employee.status === 'Remote' ? '#3b82f6' : 
                          employee.status === 'On Leave' ? '#f59e0b' : 
                          employee.status === 'Part-Time' ? '#fb923c' : '#6b7280'
                      }}>
                        {employee.status}
                      </div>
                    </td>
                    <td>{employee.projects}</td>
                    <td>{employee.salary}</td>
                    <td>{employee.joinDate}</td>
                    <td>
                      <div className="table-actions">
                        <button className="action-btn">
                          <Eye size={16} />
                        </button>
                        <button className="action-btn">
                          <Edit size={16} />
                        </button>
                        <button className="action-btn">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {filteredEmployees.length === 0 && (
          <div className="empty-state">
            <Users size={64} className="empty-icon" />
            <h3>No employees found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}

        {/* Add Employee Modal */}
        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Add New Employee</h2>
                <button className="modal-close" onClick={() => setShowAddModal(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Employee Name</label>
                    <input
                      type="text"
                      value={newEmployee.name}
                      onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                      placeholder="Enter employee name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Department</label>
                    <select
                      value={newEmployee.department}
                      onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                    >
                      <option value="">Select Department</option>
                      <option value="Developers">Developers</option>
                      <option value="Designers">Designers</option>
                      <option value="Project Managers">Project Managers</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Sales">Sales</option>
                      <option value="HR">HR</option>
                      <option value="Finance">Finance</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Role</label>
                    <input
                      type="text"
                      value={newEmployee.role}
                      onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                      placeholder="Enter job role"
                    />
                  </div>

                  <div className="form-group">
                    <label>Status</label>
                    <select
                      value={newEmployee.status}
                      onChange={(e) => setNewEmployee({...newEmployee, status: e.target.value})}
                    >
                      <option value="Active">Active</option>
                      <option value="Remote">Remote</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Projects</label>
                    <input
                      type="number"
                      value={newEmployee.projects}
                      onChange={(e) => setNewEmployee({...newEmployee, projects: parseInt(e.target.value) || 0})}
                      placeholder="Number of projects"
                    />
                  </div>

                  <div className="form-group">
                    <label>Salary</label>
                    <input
                      type="text"
                      value={newEmployee.salary}
                      onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})}
                      placeholder="e.g., $80,000"
                    />
                  </div>

                  <div className="form-group">
                    <label>Join Date</label>
                    <input
                      type="date"
                      value={newEmployee.joinDate}
                      onChange={(e) => setNewEmployee({...newEmployee, joinDate: e.target.value})}
                    />
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={newEmployee.email}
                      onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                      placeholder="employee@company.com"
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      value={newEmployee.phone}
                      onChange={(e) => setNewEmployee({...newEmployee, phone: e.target.value})}
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>

                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      value={newEmployee.location}
                      onChange={(e) => setNewEmployee({...newEmployee, location: e.target.value})}
                      placeholder="City, Country"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn-cancel" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button className="btn-primary" onClick={() => {
                  // Handle form submission
                  console.log('New Employee:', newEmployee)
                  setShowAddModal(false)
                  // Reset form
                  setNewEmployee({
                    name: '',
                    department: '',
                    role: '',
                    status: 'Active',
                    projects: 0,
                    salary: '',
                    joinDate: '',
                    email: '',
                    phone: '',
                    location: ''
                  })
                }}>
                  Add Employee
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
