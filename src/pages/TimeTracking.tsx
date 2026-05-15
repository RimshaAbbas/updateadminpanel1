import React, { useState, useEffect } from 'react'
import {
  Clock, Users, Download, CheckCircle, XCircle,
  Search, Timer, TrendingUp, AlertCircle,
  DollarSign, Eye, Edit, X
} from 'lucide-react'
import { dbHelpers, supabase } from '../lib/supabase'
import { useSettings } from '../lib/SettingsContext'
import '../styles/Workflows.css'

const DEPARTMENTS = [
  'All Employees',
  'Developers',
  'Designers',
  'Project Managers',
  'Marketing',
  'Sales',
  'HR',
  'Finance'
]

export default function TimeTracking() {
  const { settings } = useSettings()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  
  const [departmentFilter, setDepartmentFilter] = useState('All Employees')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })
  
  const [timeLogs, setTimeLogs] = useState<any[]>([])
  const [stats, setStats] = useState<{
    totalHoursToday: number
    totalHoursWeek: number
    pendingApprovals: number
    activeTimers: number
  }>({
    totalHoursToday: 0,
    totalHoursWeek: 0,
    pendingApprovals: 0,
    activeTimers: 0
  })
  const [selectedLogs, setSelectedLogs] = useState<string[]>([])
  
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectingLogId, setRejectingLogId] = useState<string | null>(null)

  // Load current user
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser()
        if (authUser) {
          setCurrentUser(authUser)
          setUser({
            name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Admin',
            email: authUser.email || 'admin@company.com'
          })
        }
      } catch (error) {
        console.error('Error fetching user:', error)
      }
    }

    getCurrentUser()
  }, [])

  // Load time logs and stats
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        // Load time logs
        const filters: any = {
          start_date: dateRange.start || undefined,
          end_date: dateRange.end || undefined,
          status: statusFilter === 'all' ? undefined : statusFilter,
          department: departmentFilter === 'All Employees' ? undefined : departmentFilter,
        }

        const { data: logs } = await dbHelpers.getAllTimeLogs(filters)
        setTimeLogs(logs || [])

        // Load stats
        const [statsResult, activeTimersResult] = await Promise.all([
          dbHelpers.getTimeLogsStats({
            department: departmentFilter === 'All Employees' ? undefined : departmentFilter,
            start_date: dateRange.start,
            end_date: dateRange.end,
          }),
          dbHelpers.getActiveTimersCount()
        ])

        if (statsResult.stats) {
          setStats({
            totalHoursToday: statsResult.stats.total_hours || 0,
            totalHoursWeek: statsResult.stats.total_hours || 0,
            pendingApprovals: statsResult.stats.pending_count || 0,
            activeTimers: (activeTimersResult as any)?.count || 0
          })
        }
      } catch (error) {
        console.error('Error loading data:', error)
        setError('Failed to load time tracking data. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [departmentFilter, statusFilter, dateRange])

  // Filter logs by search
  const filteredLogs = timeLogs.filter(log => {
    if (!searchTerm) return true
    const searchLower = searchTerm.toLowerCase()
    return (
      log.user_profiles?.name?.toLowerCase().includes(searchLower) ||
      log.user_profiles?.email?.toLowerCase().includes(searchLower) ||
      log.projects?.name?.toLowerCase().includes(searchLower)
    )
  })

  // Handle approve
  const handleApprove = async (logId: string) => {
    try {
      if (!currentUser) return

      await dbHelpers.approveTimeLog(logId, currentUser.id)
      
      // Reload data
      const { data: logs } = await dbHelpers.getAllTimeLogs({
        department: departmentFilter === 'All Employees' ? undefined : departmentFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
      })
      setTimeLogs(logs || [])
    } catch (error) {
      console.error('Error approving time log:', error)
      alert('Failed to approve time log')
    }
  }

  // Handle reject
  const handleReject = (logId: string) => {
    setRejectingLogId(logId)
    setShowRejectModal(true)
  }

  // Confirm reject
  const confirmReject = async () => {
    if (!rejectingLogId || !rejectReason.trim() || !currentUser) return

    try {
      await dbHelpers.rejectTimeLog(rejectingLogId, currentUser.id, rejectReason)
      
      setShowRejectModal(false)
      setRejectReason('')
      setRejectingLogId(null)
      
      // Reload data
      const { data: logs } = await dbHelpers.getAllTimeLogs({
        department: departmentFilter === 'All Employees' ? undefined : departmentFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
      })
      setTimeLogs(logs || [])
    } catch (error) {
      console.error('Error rejecting time log:', error)
      alert('Failed to reject time log')
    }
  }

  // Handle bulk approve
  const handleBulkApprove = async () => {
    if (selectedLogs.length === 0 || !currentUser) return

    try {
      for (const logId of selectedLogs) {
        await dbHelpers.approveTimeLog(logId, currentUser.id)
      }

      setSelectedLogs([])
      
      // Reload data
      const { data: logs } = await dbHelpers.getAllTimeLogs({
        department: departmentFilter === 'All Employees' ? undefined : departmentFilter,
        status: statusFilter === 'all' ? undefined : statusFilter,
      })
      setTimeLogs(logs || [])
    } catch (error) {
      console.error('Error bulk approving:', error)
      alert('Failed to bulk approve time logs')
    }
  }

  // Handle export
  const handleExport = () => {
    const headers = ['Employee', 'Department', 'Project', 'Task', 'Date', 'Hours', 'Status', 'Activity Score']
    const rows = filteredLogs.map(log => [
      log.user_profiles?.name || 'N/A',
      log.user_profiles?.department || 'N/A',
      log.projects?.name || 'N/A',
      log.task_description || 'N/A',
      new Date(log.start_time).toLocaleDateString(),
      log.duration_hours,
      log.status,
      log.activity_score || 'N/A'
    ])

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `time-tracking-${departmentFilter}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return '#22c55e'
      case 'pending': return '#f59e0b'
      case 'rejected': return '#ef4444'
      default: return '#6b7280'
    }
  }

  const getDepartmentIcon = (dept: string) => {
    const icons: Record<string, any> = {
      'All Employees': Users,
      'Developers': Timer,
      'Designers': Edit,
      'Project Managers': TrendingUp,
      'Marketing': DollarSign,
      'Sales': TrendingUp,
      'HR': Users,
      'Finance': DollarSign
    }
    return icons[dept] || Users
  }

  const getDepartmentColor = (dept: string) => {
    const colors: Record<string, string> = {
      'All Employees': '#7c3aed',
      'Developers': '#3b82f6',
      'Designers': '#e91e8c',
      'Project Managers': '#f59e0b',
      'Marketing': '#10b981',
      'Sales': '#06b6d4',
      'HR': '#ef4444',
      'Finance': '#eab308'
    }
    return colors[dept] || '#6b7280'
  }

  if (loading) {
    return (
      <div className="clicktake-workflows" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: settings.theme.background
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: `4px solid ${settings.theme.border}`,
          borderTop: `4px solid ${settings.theme.primary}`,
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: settings.theme.background,
        color: settings.theme.text,
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ef4444, #dc2626)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <AlertCircle size={30} color="#fff" />
        </div>
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 24px',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Reload Page
        </button>
      </div>
    )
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
            <Timer size={20} />
            <span>Dashboard</span>
          </a>
          <a href="/users" className="nav-link">
            <Users size={20} />
            <span>Users</span>
          </a>
          <a href="/workflows" className="nav-link">
            <Timer size={20} />
            <span>Workflows</span>
          </a>
          <a href="/employees" className="nav-link">
            <Users size={20} />
            <span>Employees</span>
          </a>
          <a href="/time-tracking" className="nav-link active">
            <Clock size={20} />
            <span>Time Tracking</span>
          </a>
          <a href="/rbac" className="nav-link">
            <Timer size={20} />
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
              <div className="user-email">{user?.email || 'admin@company.com'}</div>
              <div className="user-badges">
                <span className="online-badge">ONLINE</span>
                <span className="role-badge">ADMIN</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <h1>Time Tracking Management</h1>
          <p>Monitor and manage employee work hours across all departments</p>
        </div>

        {/* Stats Cards */}
        <div className="stats-container-horizontal">
          {DEPARTMENTS.map((dept, index) => (
            <div
              key={dept}
              className={`stat-card-horizontal ${departmentFilter === dept ? 'active' : ''}`}
              onClick={() => setDepartmentFilter(dept)}
              style={{
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                transform: departmentFilter === dept ? 'translateY(-8px)' : 'translateY(0)',
                boxShadow: departmentFilter === dept
                  ? `0 12px 30px ${getDepartmentColor(dept)}40`
                  : '0 4px 15px rgba(0,0,0,0.1)',
                border: departmentFilter === dept
                  ? `2px solid ${getDepartmentColor(dept)}`
                  : '1px solid #1e2d45',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: `fadeInUp 0.5s ease ${index * 0.1}s both`,
              }}
            >
              {departmentFilter === dept && (
                <div style={{
                  position: 'absolute',
                  top: '-50%',
                  left: '-50%',
                  width: '200%',
                  height: '200%',
                  background: `conic-gradient(from 0deg, transparent, ${getDepartmentColor(dept)}20, transparent 30%)`,
                  animation: 'rotate 4s linear infinite',
                  pointerEvents: 'none',
                }} />
              )}
              <div
                className="stat-icon-horizontal"
                style={{
                  background: `linear-gradient(135deg, ${getDepartmentColor(dept)}, ${getDepartmentColor(dept)}80)`,
                  transform: departmentFilter === dept ? 'scale(1.1)' : 'scale(1)',
                  transition: 'transform 0.3s ease',
                  boxShadow: departmentFilter === dept
                    ? `0 4px 15px ${getDepartmentColor(dept)}50`
                    : 'none',
                }}
              >
                {React.createElement(getDepartmentIcon(dept) as any, { size: 20 })}
              </div>
              <div className="stat-info-horizontal">
                <div className="stat-count-horizontal" style={{
                  background: departmentFilter === dept
                    ? `linear-gradient(135deg, ${getDepartmentColor(dept)}, ${getDepartmentColor(dept)}cc)`
                    : 'none',
                  WebkitBackgroundClip: departmentFilter === dept ? 'text' : 'border-box',
                  WebkitTextFillColor: departmentFilter === dept ? 'transparent' : 'inherit',
                  backgroundClip: departmentFilter === dept ? 'text' : 'border-box',
                }}>
                  {dept === 'All Employees'
                    ? timeLogs.length
                    : timeLogs.filter(l => l.user_profiles?.department === dept).length}
                </div>
                <div className="stat-label-horizontal" style={{
                  fontWeight: departmentFilter === dept ? '700' : '500',
                }}>
                  {dept}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add CSS animations */}
        <style>{`
          @keyframes rotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>

        {/* Quick Stats */}
        <div className="stats-container-horizontal" style={{ marginTop: '24px' }}>
          <div className="stat-card-horizontal" style={{
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            animation: 'fadeInUp 0.6s ease 0.2s both',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)'
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.3)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <div className="stat-icon-horizontal" style={{
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
            }}>
              <Clock size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal" style={{
                background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: '800',
              }}>{stats.totalHoursToday}h</div>
              <div className="stat-label-horizontal">Today's Hours</div>
            </div>
          </div>
          <div className="stat-card-horizontal" style={{
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            animation: 'fadeInUp 0.6s ease 0.3s both',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)'
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(139, 92, 246, 0.3)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <div className="stat-icon-horizontal" style={{
              background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
              boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1) rotate(-5deg)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
            }}>
              <TrendingUp size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal" style={{
                background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: '800',
              }}>{stats.totalHoursWeek}h</div>
              <div className="stat-label-horizontal">Week Hours</div>
            </div>
          </div>
          <div className="stat-card-horizontal" style={{
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            animation: 'fadeInUp 0.6s ease 0.4s both',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)'
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(245, 158, 11, 0.3)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <div className="stat-icon-horizontal" style={{
              background: 'linear-gradient(135deg, #f59e0b, #d97706)',
              boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1) rotate(5deg)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
            }}>
              <AlertCircle size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal" style={{
                background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: '800',
              }}>{stats.pendingApprovals}</div>
              <div className="stat-label-horizontal">Pending</div>
            </div>
          </div>
          <div className="stat-card-horizontal" style={{
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            animation: 'fadeInUp 0.6s ease 0.5s both',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)'
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(34, 197, 94, 0.3)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <div className="stat-icon-horizontal" style={{
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.1) rotate(-5deg)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)'
            }}>
              <Timer size={20} />
            </div>
            <div className="stat-info-horizontal">
              <div className="stat-count-horizontal" style={{
                background: 'linear-gradient(135deg, #22c55e, #06b6d4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                fontWeight: '800',
              }}>{stats.activeTimers}</div>
              <div className="stat-label-horizontal">Active Timers</div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="filter-bar" style={{ marginTop: '24px' }}>
          <div className="search-input">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder="Search by employee, project..."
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
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="filter-group">
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="filter-select"
            />
          </div>

          <div className="filter-group">
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="filter-select"
            />
          </div>

          {selectedLogs.length > 0 && (
            <button
              onClick={handleBulkApprove}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              <CheckCircle size={16} />
              Approve Selected ({selectedLogs.length})
            </button>
          )}

          <button
            onClick={handleExport}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: 'linear-gradient(135deg, #fce7f3, #dbeafe)',
              border: 'none',
              borderRadius: '8px',
              color: '#831843',
              cursor: 'pointer',
              fontWeight: 500
            }}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        {/* Results Count */}
        <div className="results-count">
          Showing {filteredLogs.length} of {timeLogs.length} time logs
        </div>

        {/* Time Logs Table */}
        <div className="employees-table-container" style={{
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          borderRadius: '12px',
          overflow: 'hidden',
          animation: 'fadeInUp 0.7s ease 0.6s both',
        }}>
          <table className="employees-table" style={{
            width: '100%',
            borderCollapse: 'collapse',
          }}>
            <thead>
              <tr style={{
                background: 'linear-gradient(135deg, #0a0f1e, #1e2d45)',
              }}>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  <input
                    type="checkbox"
                    checked={selectedLogs.length === filteredLogs.length && filteredLogs.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedLogs(filteredLogs.map(l => l.id))
                      } else {
                        setSelectedLogs([])
                      }
                    }}
                    style={{
                      cursor: 'pointer',
                      transform: 'scale(1.2)',
                    }}
                  />
                </th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Employee</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Department</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Project</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Task</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Date</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Hours</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Status</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Activity</th>
                <th style={{
                  padding: '16px',
                  textAlign: 'left',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log, index) => (
                <tr key={log.id} style={{
                  borderBottom: '1px solid #1e2d45',
                  background: index % 2 === 0 ? '#0a0f1e' : '#0f1425',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#1e2d45'
                  e.currentTarget.style.transform = 'translateX(4px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = index % 2 === 0 ? '#0a0f1e' : '#0f1425'
                  e.currentTarget.style.transform = 'translateX(0)'
                }}>
                  <td style={{ padding: '16px' }}>
                    <input
                      type="checkbox"
                      checked={selectedLogs.includes(log.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLogs([...selectedLogs, log.id])
                        } else {
                          setSelectedLogs(selectedLogs.filter(id => id !== log.id))
                        }
                      }}
                      disabled={log.status !== 'pending'}
                      style={{
                        cursor: log.status === 'pending' ? 'pointer' : 'not-allowed',
                        transform: 'scale(1.2)',
                      }}
                    />
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        boxShadow: '0 4px 15px rgba(236, 72, 153, 0.3)',
                      }}>
                        {log.user_profiles?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#fff' }}>{log.user_profiles?.name || 'N/A'}</div>
                        <div style={{ fontSize: '12px', opacity: 0.7 }}>{log.user_profiles?.email || ''}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      background: `${getDepartmentColor(log.user_profiles?.department || '')}20`,
                      color: getDepartmentColor(log.user_profiles?.department || ''),
                      border: `1px solid ${getDepartmentColor(log.user_profiles?.department || '')}30`,
                    }}>
                      {log.user_profiles?.department || 'N/A'}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#fff' }}>{log.projects?.name || 'N/A'}</td>
                  <td style={{ padding: '16px', color: '#fff', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {log.task_description || 'N/A'}
                  </td>
                  <td style={{ padding: '16px', color: '#fff' }}>{new Date(log.start_time).toLocaleDateString()}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      fontWeight: '700',
                      background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                    }}>{log.duration_hours}h</span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      background: `${getStatusColor(log.status)}15`,
                      color: getStatusColor(log.status),
                      border: `1px solid ${getStatusColor(log.status)}30`,
                    }}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#fff', fontWeight: '600' }}>
                    {log.activity_score ? `${log.activity_score}%` : 'N/A'}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {log.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(log.id)}
                            style={{
                              padding: '8px 16px',
                              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                              border: 'none',
                              borderRadius: '8px',
                              color: '#fff',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: '600',
                              transition: 'all 0.3s ease',
                              transform: 'translateY(0)',
                              boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)'
                              e.currentTarget.style.boxShadow = '0 4px 12px rgba(34, 197, 94, 0.4)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)'
                              e.currentTarget.style.boxShadow = '0 2px 8px rgba(34, 197, 94, 0.3)'
                            }}
                          >
                            <CheckCircle size={14} />
                          </button>
                          <button
                            onClick={() => handleReject(log.id)}
                            style={{
                              padding: '8px 16px',
                              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                              border: 'none',
                              borderRadius: '8px',
                              color: '#fff',
                              cursor: 'pointer',
                              fontSize: '12px',
                              fontWeight: '600',
                              transition: 'all 0.3s ease',
                              transform: 'translateY(0)',
                              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)'
                              e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.4)'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)'
                              e.currentTarget.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.3)'
                            }}
                          >
                            <XCircle size={14} />
                          </button>
                        </>
                      )}
                      <button
                        style={{
                          padding: '8px 16px',
                          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '12px',
                          fontWeight: '600',
                          transition: 'all 0.3s ease',
                          transform: 'translateY(0)',
                          boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)'
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.4)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)'
                          e.currentTarget.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.3)'
                        }}
                      >
                        <Eye size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredLogs.length === 0 && (
          <div className="empty-state" style={{
            padding: '80px 24px',
            textAlign: 'center',
            animation: 'fadeInUp 0.7s ease both',
          }}>
            <div style={{
              width: '100px',
              height: '100px',
              margin: '0 auto 24px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fce7f3, #f3e8ff)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Clock size={50} style={{ color: '#ec4899' }} />
            </div>
            <h3 style={{ color: '#fff', fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>No time logs found</h3>
            <p style={{ color: '#fff', opacity: 0.7 }}>Try adjusting your filters or search terms</p>
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="modal-overlay" onClick={() => setShowRejectModal(false)} style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.3s ease',
          }}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
              background: 'linear-gradient(135deg, #0a0f1e, #1e2d45)',
              borderRadius: '20px',
              padding: '32px',
              width: '90%',
              maxWidth: '500px',
              boxShadow: '0 25px 75px rgba(0,0,0,0.5)',
              border: '1px solid #1e2d45',
              animation: 'scaleIn 0.3s ease',
              transform: 'scale(1)',
            }}>
              <div className="modal-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
              }}>
                <h2 style={{
                  color: '#fff',
                  fontSize: '24px',
                  fontWeight: '700',
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>Reject Time Log</h2>
                <button
                  onClick={() => {
                    setShowRejectModal(false)
                    setRejectReason('')
                    setRejectingLogId(null)
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#fff',
                    cursor: 'pointer',
                    padding: '8px',
                    borderRadius: '8px',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#1e2d45'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <X size={24} />
                </button>
              </div>

              <div className="modal-body" style={{ marginBottom: '24px' }}>
                <div className="form-group">
                  <label style={{
                    display: 'block',
                    marginBottom: '12px',
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}>Rejection Reason</label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Please provide a reason for rejection..."
                    rows={4}
                    style={{
                      width: '100%',
                      padding: '16px',
                      background: '#0f1425',
                      border: '2px solid #1e2d45',
                      borderRadius: '12px',
                      color: '#fff',
                      resize: 'vertical',
                      fontSize: '14px',
                      transition: 'all 0.3s ease',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#ef4444'
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.1)'
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#1e2d45'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  />
                </div>
              </div>

              <div className="modal-footer" style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '12px',
              }}>
                <button
                  onClick={() => {
                    setShowRejectModal(false)
                    setRejectReason('')
                    setRejectingLogId(null)
                  }}
                  style={{
                    padding: '12px 24px',
                    background: 'transparent',
                    border: '2px solid #1e2d45',
                    borderRadius: '12px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: '600',
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#3b82f6'
                    e.currentTarget.style.background = '#3b82f6'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#1e2d45'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmReject}
                  style={{
                    padding: '12px 24px',
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontWeight: '700',
                    transition: 'all 0.3s ease',
                    transform: 'translateY(0)',
                    boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)'
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(239, 68, 68, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 4px 15px rgba(239, 68, 68, 0.3)'
                  }}
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add modal animations */}
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes scaleIn {
            from {
              opacity: 0;
              transform: scale(0.9);
            }
            to {
              opacity: 1;
              transform: scale(1);
            }
          }
        `}</style>
      </main>
    </div>
  )
}
