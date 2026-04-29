import React, { useState, useMemo } from 'react'
import { 
  Users, Code, PenTool, Clipboard, Megaphone, TrendingUp, Heart, DollarSign,
  Search, Plus, Grid, List, Mail, Phone, MapPin, Calendar, Eye, Edit, Trash2, Star, X
} from 'lucide-react'
import { useSettings } from '../lib/SettingsContext'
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
  }
]

export default function Employees() {
  const { settings } = useSettings()
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  // Filter employees
  const filteredEmployees = useMemo(() => {
    if (!searchTerm) return employees
    const searchLower = searchTerm.toLowerCase()
    return employees.filter(e => 
      e.name.toLowerCase().includes(searchLower) ||
      e.role.toLowerCase().includes(searchLower) ||
      e.department.toLowerCase().includes(searchLower)
    )
  }, [searchTerm])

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
            <Grid size={20} />
            <span>Workflows</span>
          </a>
          <a href="/employees" className="nav-link active">
            <Users size={20} />
            <span>Employees</span>
          </a>
          <a href="/rbac" className="nav-link">
            <Grid size={20} />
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
        {/* Header */}
        <div className="page-header">
          <h1>Employees Management</h1>
          <p>Manage your team members and their information</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-container-horizontal">
          <div className="stat-card-horizontal active">
            <div className="stat-icon-horizontal" style={{ background: '#7c3aed' }}>
              <Users size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{employees.length}</div>
              <div className="stat-label-horizontal">All Employees</div>
            </div>
          </div>
          <div className="stat-card-horizontal">
            <div className="stat-icon-horizontal" style={{ background: '#3b82f6' }}>
              <Code size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{employees.filter(e => e.department === 'Developers').length}</div>
              <div className="stat-label-horizontal">Developers</div>
            </div>
          </div>
          <div className="stat-card-horizontal">
            <div className="stat-icon-horizontal" style={{ background: '#e91e8c' }}>
              <PenTool size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal">{employees.filter(e => e.department === 'Designers').length}</div>
              <div className="stat-label-horizontal">Designers</div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="search-input">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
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

          <button className="add-employee-btn">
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
                      style={{ backgroundColor: employee.status === 'Active' ? '#10b981' : '#f59e0b' }}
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
                  <div className="status-badge" style={{ backgroundColor: '#10b98120', color: '#10b981' }}>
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
                      <div className="status-badge" style={{ backgroundColor: '#10b98120', color: '#10b981' }}>
                        {employee.status}
                      </div>
                    </td>
                    <td>{employee.projects}</td>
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
            <p>Try adjusting your search</p>
          </div>
        )}
      </main>
    </div>
  )
}
