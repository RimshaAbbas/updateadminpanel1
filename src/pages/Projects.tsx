import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Briefcase, Users, Calendar, Clock, Target, 
  Plus, Edit, Trash2, Search, Filter, 
  ChevronRight, UserPlus, CheckCircle, AlertCircle
} from 'lucide-react'
import ProtectedRoute from '../components/ProtectedRoute'
import { useSettings } from '../lib/SettingsContext'
import { supabase } from '../lib/supabase'
import '../styles/Projects.css'

interface Project {
  id: string
  name: string
  description: string
  status: 'planning' | 'in-progress' | 'completed' | 'on-hold'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  assignedTo: string[]
  startDate: string
  endDate: string
  progress: number
  modules: string[]
  templates: string[]
  createdBy: string
  createdAt: string
}

interface ProjectTemplate {
  id: string
  name: string
  description: string
  category: 'development' | 'design' | 'marketing' | 'sales' | 'hr' | 'finance'
  modules: string[]
  isDefault: boolean
}

export default function Projects() {
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [templates, setTemplates] = useState<ProjectTemplate[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'planning' | 'in-progress' | 'completed' | 'on-hold'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'urgent'>('all')

  // Sample data
  const sampleProjects: Project[] = [
    {
      id: '1',
      name: 'Website Redesign',
      description: 'Complete redesign of company website with modern UI/UX',
      status: 'in-progress',
      priority: 'high',
      assignedTo: ['john.doe@company.com', 'jane.smith@company.com'],
      startDate: '2024-01-15',
      endDate: '2024-02-15',
      progress: 65,
      modules: ['Design', 'Development', 'Content'],
      templates: ['Website Template', 'Landing Page'],
      createdBy: 'admin@company.com',
      createdAt: '2024-01-10'
    },
    {
      id: '2',
      name: 'Mobile App Development',
      description: 'Native mobile application for iOS and Android',
      status: 'planning',
      priority: 'medium',
      assignedTo: ['dev.team@company.com'],
      startDate: '2024-02-01',
      endDate: '2024-04-30',
      progress: 0,
      modules: ['Development', 'Testing'],
      templates: ['Mobile Template', 'App Template'],
      createdBy: 'admin@company.com',
      createdAt: '2024-01-20'
    }
  ]

  const sampleTemplates: ProjectTemplate[] = [
    {
      id: '1',
      name: 'Website Template',
      description: 'Complete website template with responsive design',
      category: 'development',
      modules: ['Design', 'Development', 'SEO'],
      isDefault: true
    },
    {
      id: '2',
      name: 'Mobile App Template',
      description: 'Mobile application template with navigation',
      category: 'development',
      modules: ['Development', 'Testing', 'Deployment'],
      isDefault: false
    },
    {
      id: '3',
      name: 'Marketing Campaign',
      description: 'Digital marketing campaign template',
      category: 'marketing',
      modules: ['Social Media', 'Email Marketing', 'Analytics'],
      isDefault: false
    }
  ]

  // Load projects from database
  useEffect(() => {
    const loadProjects = async () => {
      try {
        // Simulate database call - replace with actual Supabase call
        setProjects(sampleProjects)
        setTemplates(sampleTemplates)
      } catch (error) {
        console.error('Error loading projects:', error)
      }
    }

    loadProjects()
  }, [])

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || project.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const handleCreateProject = () => {
    setShowCreateModal(true)
  }

  const handleAssignProject = () => {
    if (selectedProject) {
      setShowAssignModal(true)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return '#f59e0b'
      case 'in-progress': return '#3b82f6'
      case 'completed': return '#10b981'
      case 'on-hold': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return '#10b981'
      case 'medium': return '#f59e0b'
      case 'high': return '#ef4444'
      case 'urgent': return '#dc2626'
      default: return '#6b7280'
    }
  }

  return (
    <div className="projects-container">
      {/* 3D Background */}
      <div className="global-3d-background">
        <div className="bg-3d-element-enhanced"></div>
        <div className="bg-3d-element-enhanced"></div>
        <div className="bg-3d-element-enhanced"></div>
        <div className="bg-3d-orb"></div>
        <div className="bg-3d-orb"></div>
        <div className="bg-3d-grid"></div>
      </div>

      {/* Header */}
      <div className="projects-header">
        <h1>Projects Management</h1>
        <p>Assign projects to team members and track progress</p>
      </div>

      {/* Actions Bar */}
      <div className="projects-actions">
        <div className="search-filter">
          <div className="search-input">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="planning">Planning</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="on-hold">On Hold</option>
            </select>

            <select 
              value={priorityFilter} 
              onChange={(e) => setPriorityFilter(e.target.value as any)}
              className="filter-select"
            >
              <option value="all">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        <button className="create-project-btn" onClick={handleCreateProject}>
          <Plus size={20} />
          Create Project
        </button>
      </div>

      {/* Projects Grid */}
      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <div key={project.id} className="project-card">
            <div className="project-header">
              <h3>{project.name}</h3>
              <div className="project-status">
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: getStatusColor(project.status) }}
                >
                  {project.status}
                </span>
                <span 
                  className="priority-badge" 
                  style={{ backgroundColor: getPriorityColor(project.priority) }}
                >
                  {project.priority}
                </span>
              </div>
            </div>

            <p className="project-description">{project.description}</p>
            
            <div className="project-meta">
              <div className="meta-item">
                <Calendar size={16} />
                <span>Start: {project.startDate}</span>
              </div>
              <div className="meta-item">
                <Target size={16} />
                <span>End: {project.endDate}</span>
              </div>
              <div className="meta-item">
                <Users size={16} />
                <span>Assigned to: {project.assignedTo.length} members</span>
              </div>
              <div className="meta-item">
                <Briefcase size={16} />
                <span>Progress: {project.progress}%</span>
              </div>
            </div>

            <div className="project-modules">
              <h4>Modules</h4>
              <div className="module-tags">
                {project.modules.map((module, index) => (
                  <span key={index} className="module-tag">{module}</span>
                ))}
              </div>
            </div>

            <div className="project-actions">
              <button 
                className="action-btn edit-btn"
                onClick={() => setSelectedProject(project)}
              >
                <Edit size={16} />
              </button>
              <button 
                className="action-btn assign-btn"
                onClick={handleAssignProject}
              >
                <UserPlus size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>
                <Trash2 size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Project Name</label>
                <input type="text" placeholder="Enter project name" />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea placeholder="Enter project description" rows={4}></textarea>
              </div>

              <div className="form-group">
                <label>Priority</label>
                <select>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div className="form-group">
                <label>Modules</label>
                <div className="module-selection">
                  {['Development', 'Design', 'Marketing', 'Sales', 'HR', 'Finance'].map((module) => (
                    <label key={module}>
                      <input type="checkbox" /> {module}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Templates</label>
                <select>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} {template.isDefault && '(Default)'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn-primary">
                Create Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Project Modal */}
      {showAssignModal && selectedProject && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content">
            <div className="modal-header">
              <h2>Assign Project: {selectedProject.name}</h2>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}>
                <Trash2 size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="assignment-section">
                <h3>Team Members</h3>
                <div className="team-members">
                  {['john.doe@company.com', 'jane.smith@company.com', 'dev.team@company.com'].map((member) => (
                    <label key={member}>
                      <input type="checkbox" /> {member}
                      <span>{member}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="assignment-section">
                <h3>Project Details</h3>
                <div className="project-details">
                  <div className="detail-item">
                    <strong>Status:</strong> {selectedProject.status}
                  </div>
                  <div className="detail-item">
                    <strong>Priority:</strong> {selectedProject.priority}
                  </div>
                  <div className="detail-item">
                    <strong>Modules:</strong> 
                    <div className="module-tags">
                      {selectedProject.modules.map((module, index) => (
                        <span key={index} className="module-tag">{module}</span>
                      ))}
                    </div>
                  </div>
                  <div className="detail-item">
                    <strong>Timeline:</strong> {selectedProject.startDate} - {selectedProject.endDate}
                  </div>
                </div>
              </div>

              <div className="assignment-section">
                <h3>Available Templates</h3>
                <div className="template-selection">
                  {templates.filter(t => t.category === 'development' || selectedProject.modules.includes('Development')).map((template) => (
                    <label key={template.id}>
                      <input type="radio" name="template" /> {template.name}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => setShowAssignModal(false)}>
                Cancel
              </button>
              <button className="btn-primary">
                Assign Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
