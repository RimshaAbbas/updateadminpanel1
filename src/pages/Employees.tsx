import React, { useState, useMemo, useEffect } from 'react'
import { 
  Users, Code, PenTool, Clipboard, Megaphone, TrendingUp, Heart, DollarSign,
  Search, Plus, Grid, List, Mail, Phone, MapPin, Calendar, Eye, Edit, Trash2, Star, X
} from 'lucide-react'
import { useSettings } from '../lib/SettingsContext'
import { supabase, dbHelpers } from '../lib/supabase'
import '../styles/Workflows.css'

// Types
interface Certification {
  name: string
  expiryDate: string
}

interface SocialLink {
  platform: string
  url: string
}

interface Employee {
  id: number
  name: string
  role: string
  department: string
  email: string
  phone: string
  location: string
  joinDate: string
  salary: string
  status: 'Active' | 'On Leave' | 'Probation' | 'Terminated'
  performance: number
  projects: number
  tasksDone: number
  experience: string
  skills: string[]
  bio: string
  certifications: Certification[]
  socialLinks: SocialLink[]
  avatar: null
  initials: string
  color: string
}

// Function to transform user profile to employee format
const transformUserToEmployee = (user: any, index: number): Employee => {
  const colors = ['#3b82f6', '#e91e8c', '#7c3aed', '#f59e0b', '#10b981', '#06b6d4', '#ef4444', '#eab308']
  const departments = ['Developers', 'Designers', 'Project Managers', 'Marketing', 'Sales', 'HR', 'Finance']
  
  return {
    id: user.id || index + 1,
    name: user.name || 'Unknown User',
    role: user.account_type === 'employee' ? 'Employee' : user.role || 'Team Member',
    department: user.department || departments[index % departments.length],
    email: user.email || '',
    phone: user.phone || '+1 (555) 000-0000',
    location: user.location || 'Remote',
    joinDate: user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent',
    salary: user.salary || '$60,000',
    status: user.status || 'Active',
    performance: 4,
    projects: 0,
    tasksDone: 0,
    experience: 'Entry',
    skills: user.skills || [],
    bio: user.bio || '',
    certifications: user.certifications || [],
    socialLinks: user.social_links || [],
    avatar: null,
    initials: user.name ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'U',
    color: colors[index % colors.length]
  }
}

export default function Employees() {
  const { settings } = useSettings()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('Name A-Z')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [activeCategory, setActiveCategory] = useState('All')
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([])
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null)

  // Fetch employees from database
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true)
        const { data, error } = await dbHelpers.getAllProfiles()
        
        if (error) {
          console.error('Error fetching employees:', error)
          setEmployees([])
        } else {
          // Filter only employee accounts and transform to employee format
          const employeeUsers = data?.filter(user => user.account_type === 'employee') || []
          const transformedEmployees = employeeUsers.map((user, index) => transformUserToEmployee(user, index))
          setEmployees(transformedEmployees)
        }
      } catch (err) {
        console.error('Error fetching employees:', err)
        setEmployees([])
      } finally {
        setLoading(false)
      }
    }

    fetchEmployees()
  }, [])

  // Calculate stats
  const stats = useMemo(() => {
    return {
      'All Employees': employees.length,
      'Developers': employees.filter(e => e.department === 'Developers').length,
      'Designers': employees.filter(e => e.department === 'Designers').length,
      'Project Managers': employees.filter(e => e.department === 'Project Managers').length,
      'Marketing': employees.filter(e => e.department === 'Marketing').length,
      'Sales': employees.filter(e => e.department === 'Sales').length,
      'HR': employees.filter(e => e.department === 'HR').length,
      'Finance': employees.filter(e => e.department === 'Finance').length
    }
  }, [])

  // Filter and sort employees
  const filteredEmployees = useMemo(() => {
    let filtered = employees

    // Category filter
    if (activeCategory !== 'All Employees') {
      filtered = filtered.filter(e => e.department === activeCategory)
    }

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase()
      filtered = filtered.filter(e => 
        e.name.toLowerCase().includes(searchLower) ||
        e.role.toLowerCase().includes(searchLower) ||
        e.department.toLowerCase().includes(searchLower) ||
        e.skills.some(skill => skill.toLowerCase().includes(searchLower))
      )
    }

    // Department filter
    if (departmentFilter !== 'All') {
      filtered = filtered.filter(e => e.department === departmentFilter)
    }

    // Status filter
    if (statusFilter !== 'All') {
      filtered = filtered.filter(e => e.status === statusFilter)
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'Name A-Z':
          return a.name.localeCompare(b.name)
        case 'Name Z-A':
          return b.name.localeCompare(a.name)
        case 'Newest First':
          return new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime()
        case 'Oldest First':
          return new Date(a.joinDate).getTime() - new Date(b.joinDate).getTime()
        case 'Salary High-Low':
          return parseInt(b.salary.replace(/[$,]/g, '')) - parseInt(a.salary.replace(/[$,]/g, ''))
        default:
          return 0
      }
    })

    return filtered
  }, [activeCategory, searchTerm, departmentFilter, statusFilter, sortBy])

  // Get department color for banner
  const getDepartmentGradient = (department: string) => {
    const gradients: Record<string, string> = {
      'Developers': 'from #1e3a8a to #3b82f6',
      'Designers': 'from #831843 to #e91e8c',
      'Project Managers': 'from #78350f to #f59e0b',
      'Marketing': 'from #064e3b to #10b981',
      'Sales': 'from #164e63 to #06b6d4',
      'HR': 'from #7f1d1d to #ef4444',
      'Finance': 'from #713f12 to #eab308'
    }
    return gradients[department] || 'from #374151 to #6b7280'
  }

  // Get status dot color
  const getStatusDotColor = (status: string) => {
    const colors: Record<string, string> = {
      'Active': '#10b981',
      'On Leave': '#f59e0b',
      'Probation': '#fb923c',
      'Terminated': '#ef4444'
    }
    return colors[status] || '#6b7280'
  }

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

  // Handle employee actions
  const handleViewEmployee = (employee: Employee) => {
    setCurrentEmployee(employee)
    setShowViewModal(true)
  }

  const handleEditEmployee = (employee: Employee) => {
    setCurrentEmployee(employee)
    setShowEditModal(true)
  }

  const handleDeleteEmployee = (employee: Employee) => {
    setCurrentEmployee(employee)
    setShowDeleteModal(true)
  }

  const handleSelectEmployee = (id: number) => {
    setSelectedEmployees(prev => 
      prev.includes(id) 
        ? prev.filter(empId => empId !== id)
        : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedEmployees.length === filteredEmployees.length) {
      setSelectedEmployees([])
    } else {
      setSelectedEmployees(filteredEmployees.map(e => e.id))
    }
  }

  // Stat card configuration
  const statCards = [
    { name: 'All Employees', icon: Users, color: '#7c3aed', count: stats['All Employees'] },
    { name: 'Developers', icon: Code, color: '#3b82f6', count: stats['Developers'] },
    { name: 'Designers', icon: PenTool, color: '#e91e8c', count: stats['Designers'] },
    { name: 'Project Managers', icon: Clipboard, color: '#f59e0b', count: stats['Project Managers'] },
    { name: 'Marketing', icon: Megaphone, color: '#10b981', count: stats['Marketing'] },
    { name: 'Sales', icon: TrendingUp, color: '#06b6d4', count: stats['Sales'] },
    { name: 'HR', icon: Heart, color: '#ef4444', count: stats['HR'] },
    { name: 'Finance', icon: DollarSign, color: '#eab308', count: stats['Finance'] }
  ]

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
              <div className="user-name">Admin User</div>
              <div className="user-email">admin@clicktake.tech</div>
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
        <div className="stats-container-horizontal">
          {statCards.map((card) => (
            <div
              key={card.name}
              className={`stat-card-horizontal ${activeCategory === card.name ? 'active' : ''}`}
              onClick={() => setActiveCategory(card.name)}
              style={{ '--accent-color': card.color } as React.CSSProperties}
            >
              <div className="stat-icon-horizontal" style={{ background: card.color }}>
                <card.icon size={20} />
              </div>
              <div className="stat-info-horizontal">
                <div className="stat-count-horizontal">{card.count}</div>
                <div className="stat-label-horizontal">{card.name}</div>
              </div>
            </div>
          ))}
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

          <select 
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="filter-select"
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

          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Probation">Probation</option>
            <option value="Terminated">Terminated</option>
          </select>

          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="Name A-Z">Name A-Z</option>
            <option value="Name Z-A">Name Z-A</option>
            <option value="Newest First">Newest First</option>
            <option value="Oldest First">Oldest First</option>
            <option value="Salary High-Low">Salary High-Low</option>
          </select>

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
                  style={{ background: `linear-gradient(135deg, ${getDepartmentGradient(employee.department)})` }}
                />
                
                {/* Avatar */}
                <div className="employee-avatar-section">
                  <div className="employee-avatar">
                    <div className="avatar-initials" style={{ background: employee.color }}>
                      {employee.initials}
                    </div>
                    <div 
                      className="status-dot"
                      style={{ backgroundColor: getStatusDotColor(employee.status) }}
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
                  <div className="status-badge" style={{ backgroundColor: `${getStatusDotColor(employee.status)}20`, color: getStatusDotColor(employee.status) }}>
                    {employee.status}
                  </div>
                  <div className="action-icons">
                    <button className="action-btn" onClick={() => handleViewEmployee(employee)}>
                      <MessageCircle size={16} />
                    </button>
                    <button className="action-btn" onClick={() => handleViewEmployee(employee)}>
                      <Eye size={16} />
                    </button>
                    <button className="action-btn" onClick={() => handleEditEmployee(employee)}>
                      <Edit size={16} />
                    </button>
                    <button className="action-btn" onClick={() => handleDeleteEmployee(employee)}>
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
                  <th>
                    <input
                      type="checkbox"
                      checked={selectedEmployees.length === filteredEmployees.length && filteredEmployees.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Employee</th>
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
                      <input
                        type="checkbox"
                        checked={selectedEmployees.includes(employee.id)}
                        onChange={() => handleSelectEmployee(employee.id)}
                      />
                    </td>
                    <td>
                      <div className="table-employee">
                        <div className="table-avatar">
                          <div className="avatar-initials" style={{ background: employee.color }}>
                            {employee.initials}
                          </div>
                          <div 
                            className="status-dot"
                            style={{ backgroundColor: getStatusDotColor(employee.status) }}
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
                      <div className="status-badge" style={{ backgroundColor: `${getStatusDotColor(employee.status)}20`, color: getStatusDotColor(employee.status) }}>
                        {employee.status}
                      </div>
                    </td>
                    <td>{employee.projects}</td>
                    <td>{employee.salary}</td>
                    <td>{employee.joinDate}</td>
                    <td>
                      <div className="table-actions">
                        <button className="action-btn" onClick={() => handleViewEmployee(employee)}>
                          <Eye size={16} />
                        </button>
                        <button className="action-btn" onClick={() => handleEditEmployee(employee)}>
                          <Edit size={16} />
                        </button>
                        <button className="action-btn" onClick={() => handleDeleteEmployee(employee)}>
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

        {/* Loading State */}
        {loading && (
          <div className="empty-state">
            <div className="loading-spinner"></div>
            <h3>Loading employees...</h3>
            <p>Please wait while we fetch the data</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredEmployees.length === 0 && (
          <div className="empty-state">
            <Users size={64} className="empty-icon" />
            <h3>No employees found</h3>
            <p>Try adjusting your search or filters</p>
          </div>
        )}
      </main>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Add New Employee</h2>
              <button onClick={() => setShowAddModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              <form className="employee-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" placeholder="Enter full name" />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <input type="text" placeholder="Enter job role" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department</label>
                    <select>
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
                    <label>Status</label>
                    <select>
                      <option value="Active">Active</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Probation">Probation</option>
                      <option value="Terminated">Terminated</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" placeholder="Enter email address" />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" placeholder="Enter phone number" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Location</label>
                    <input type="text" placeholder="Enter location" />
                  </div>
                  <div className="form-group">
                    <label>Salary</label>
                    <input type="text" placeholder="Enter salary" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Join Date</label>
                    <input type="date" />
                  </div>
                  <div className="form-group">
                    <label>Skills (comma separated)</label>
                    <input type="text" placeholder="React, TypeScript, Node.js" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Bio</label>
                    <textarea placeholder="Enter employee bio..." rows={3} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Certifications (JSON format)</label>
                    <textarea placeholder='[{"name": "AWS Certified", "expiryDate": "2024-12-31"}]' rows={2} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Social Links (JSON format)</label>
                    <textarea placeholder='[{"platform": "LinkedIn", "url": "https://linkedin.com/in/username"}]' rows={2} />
                  </div>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button className="btn-primary">
                Add Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Employee Modal */}
      {showViewModal && currentEmployee && (
        <div className="modal-overlay">
          <div className="modal modal-large">
            <div className="modal-header">
              <h2>Employee Profile</h2>
              <button onClick={() => setShowViewModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              <div className="profile-header">
                <div 
                  className="profile-banner"
                  style={{ background: `linear-gradient(135deg, ${getDepartmentGradient(currentEmployee.department)})` }}
                />
                <div className="profile-avatar">
                  <div className="avatar-initials large" style={{ background: currentEmployee.color }}>
                    {currentEmployee.initials}
                  </div>
                  <div 
                    className="status-dot large"
                    style={{ backgroundColor: getStatusDotColor(currentEmployee.status) }}
                  />
                </div>
                <div className="profile-info">
                  <h2>{currentEmployee.name}</h2>
                  <p>{currentEmployee.role}</p>
                  <div className="department-badge" style={{ background: `${currentEmployee.color}20`, borderColor: currentEmployee.color }}>
                    {currentEmployee.department}
                  </div>
                  <div className="performance-stars">
                    {renderStars(currentEmployee.performance)}
                  </div>
                </div>
              </div>
              
              <div className="profile-details">
                <div className="detail-section">
                  <h3>Contact Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <Mail size={16} />
                      <span>{currentEmployee.email}</span>
                    </div>
                    <div className="detail-item">
                      <Phone size={16} />
                      <span>{currentEmployee.phone}</span>
                    </div>
                    <div className="detail-item">
                      <MapPin size={16} />
                      <span>{currentEmployee.location}</span>
                    </div>
                    <div className="detail-item">
                      <Calendar size={16} />
                      <span>{currentEmployee.joinDate}</span>
                    </div>
                  </div>
                </div>
                
                <div className="detail-section">
                  <h3>Work Statistics</h3>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-value">{currentEmployee.projects}</div>
                      <div className="stat-label">Projects</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">{currentEmployee.tasksDone}</div>
                      <div className="stat-label">Tasks Done</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">{currentEmployee.experience}</div>
                      <div className="stat-label">Experience</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-value">{currentEmployee.salary}</div>
                      <div className="stat-label">Salary</div>
                    </div>
                  </div>
                </div>
                
                <div className="detail-section">
                  <h3>Skills</h3>
                  <div className="skills-grid">
                    {currentEmployee.skills.map((skill, index) => (
                      <span key={index} className="skill-tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Bio</h3>
                  <p className="profile-bio">{currentEmployee.bio || 'No bio provided'}</p>
                </div>

                <div className="detail-section">
                  <h3>Certifications</h3>
                  {currentEmployee.certifications && currentEmployee.certifications.length > 0 ? (
                    <div className="certifications-grid">
                      {currentEmployee.certifications.map((cert, index) => (
                        <div key={index} className="certification-card">
                          <div className="certification-name">{cert.name}</div>
                          <div className="certification-expiry">Expires: {cert.expiryDate}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="no-data">No certifications provided</p>
                  )}
                </div>

                <div className="detail-section">
                  <h3>Social Links</h3>
                  {currentEmployee.socialLinks && currentEmployee.socialLinks.length > 0 ? (
                    <div className="social-links-grid">
                      {currentEmployee.socialLinks.map((link, index) => (
                        <a key={index} href={link.url} target="_blank" rel="noopener noreferrer" className="social-link">
                          {link.platform}
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="no-data">No social links provided</p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowViewModal(false)}>
                Close
              </button>
              <button className="btn-primary" onClick={() => {
                setShowViewModal(false)
                handleEditEmployee(currentEmployee)
              }}>
                Edit Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEditModal && currentEmployee && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Edit Employee</h2>
              <button onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              <form className="employee-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input type="text" defaultValue={currentEmployee.name} />
                  </div>
                  <div className="form-group">
                    <label>Role</label>
                    <input type="text" defaultValue={currentEmployee.role} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department</label>
                    <select defaultValue={currentEmployee.department}>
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
                    <label>Status</label>
                    <select defaultValue={currentEmployee.status}>
                      <option value="Active">Active</option>
                      <option value="Remote">Remote</option>
                      <option value="On Leave">On Leave</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" defaultValue={currentEmployee.email} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input type="tel" defaultValue={currentEmployee.phone} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Location</label>
                    <input type="text" defaultValue={currentEmployee.location} />
                  </div>
                  <div className="form-group">
                    <label>Salary</label>
                    <input type="text" defaultValue={currentEmployee.salary} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Join Date</label>
                    <input type="date" defaultValue={currentEmployee.joinDate} />
                  </div>
                  <div className="form-group">
                    <label>Skills (comma separated)</label>
                    <input type="text" defaultValue={currentEmployee.skills.join(', ')} />
                  </div>
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && currentEmployee && (
        <div className="modal-overlay">
          <div className="modal modal-small">
            <div className="modal-header">
              <h2>Delete Employee</h2>
              <button onClick={() => setShowDeleteModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              <div className="delete-confirmation">
                <Trash2 size={48} className="delete-icon" />
                <h3>Are you sure?</h3>
                <p>This action cannot be undone. This will permanently delete {currentEmployee.name}'s profile and all associated data.</p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="btn-danger">
                Delete Employee
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
