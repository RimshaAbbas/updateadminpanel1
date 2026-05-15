import React from 'react'
import { useSettings } from '../../lib/SettingsContext'
import { Briefcase, CheckCircle, Calendar, TrendingUp, Clock } from 'lucide-react'

function OverviewSection({ user, projects, attendance, onNavigate }: any) {
  const { settings } = useSettings()
  const safeSettings = {
    theme: settings?.theme || { text: '#1f2937', background: '#ffffff', surface: '#f9fafb', border: '#e5e7eb' },
    typography: settings?.typography || { fontFamily: 'Inter, sans-serif', fontSize: { h2: '24px', h3: '20px', h4: '18px', base: '16px', small: '14px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: settings?.spacing || { xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px' },
    borderRadius: settings?.borderRadius || { medium: '8px', large: '12px', full: '9999px' },
    appName: settings?.appName || 'Admin Panel'
  }
  const activeProjects = projects.filter(p => p.status === 'active').length
  const completedProjects = projects.filter(p => p.status === 'completed').length
  const thisMonthAttendance = attendance.filter(a => {
    const recordDate = new Date(a.date)
    const now = new Date()
    return recordDate.getMonth() === now.getMonth() && recordDate.getFullYear() === now.getFullYear()
  })
  const presentDays = thisMonthAttendance.filter(a => a.status === 'present').length

  return (
    <div className="emp-overview" style={{ 
      padding: safeSettings.spacing.lg,
      perspective: '1000px'
    }}>
      {/* Professional Stats Cards */}
      <div className="emp-stats-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: safeSettings.spacing.lg,
        transformStyle: 'preserve-3d',
        marginBottom: safeSettings.spacing.xl
      }}>
        {/* Block 1: Light Pink */}
        <div className="emp-stat-card" style={{
          background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)',
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 8px 32px rgba(231, 121, 249, 0.3), 0 16px 64px rgba(0,0,0,0.1)',
          border: '1px solid #f9a8d4',
          transform: 'translateZ(20px) rotateX(2deg)',
          transformStyle: 'preserve-3d',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer'
        }}>
          <div className="emp-stat-icon" style={{
            color: '#ec4899',
            background: 'rgba(255,255,255,0.8)',
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.sm,
            backdropFilter: 'blur(10px)',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: safeSettings.spacing.sm
          }}>
            <Briefcase size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value" style={{
              color: '#831843',
              fontSize: safeSettings.typography.fontSize.h2,
              fontWeight: safeSettings.typography.fontWeight.bold,
              textShadow: '0 2px 8px rgba(231, 121, 249, 0.2)',
              marginBottom: safeSettings.spacing.xs
            }}>{activeProjects}</div>
            <div className="emp-stat-label" style={{
              color: '#9f1239',
              fontSize: safeSettings.typography.fontSize.small,
              fontWeight: safeSettings.typography.fontWeight.medium
            }}>Active Projects</div>
          </div>
          <div className="emp-stat-bg-icon" style={{
            position: 'absolute',
            right: safeSettings.spacing.md,
            bottom: safeSettings.spacing.md,
            opacity: 0.1,
            transform: 'scale(1.5) translateZ(10px)',
            color: '#ec4899'
          }}>
            <Briefcase size={40} />
          </div>
        </div>

        {/* Block 2: Light Blue */}
        <div className="emp-stat-card" onClick={() => onNavigate?.('projects')} style={{
          background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 8px 32px rgba(96, 165, 250, 0.3), 0 16px 64px rgba(0,0,0,0.1)',
          border: '1px solid #93c5fd',
          transform: 'translateZ(20px) rotateX(-2deg)',
          transformStyle: 'preserve-3d',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer'
        }}>
          <div className="emp-stat-icon" style={{
            color: '#3b82f6',
            background: 'rgba(255,255,255,0.8)',
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.sm,
            backdropFilter: 'blur(10px)',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: safeSettings.spacing.sm
          }}>
            <CheckCircle size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value" style={{
              color: '#1e3a8a',
              fontSize: safeSettings.typography.fontSize.h2,
              fontWeight: safeSettings.typography.fontWeight.bold,
              textShadow: '0 2px 8px rgba(96, 165, 250, 0.2)',
              marginBottom: safeSettings.spacing.xs
            }}>{completedProjects}</div>
            <div className="emp-stat-label" style={{
              color: '#1e40af',
              fontSize: safeSettings.typography.fontSize.small,
              fontWeight: safeSettings.typography.fontWeight.medium
            }}>Completed</div>
          </div>
          <div className="emp-stat-bg-icon" style={{
            position: 'absolute',
            right: safeSettings.spacing.md,
            bottom: safeSettings.spacing.md,
            opacity: 0.1,
            transform: 'scale(1.5) translateZ(10px)',
            color: '#3b82f6'
          }}>
            <CheckCircle size={40} />
          </div>
        </div>

        {/* Block 3: Purple */}
        <div className="emp-stat-card" onClick={() => onNavigate?.('attendance')} style={{
          background: 'linear-gradient(135deg, #e9d5ff, #d8b4fe)',
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 8px 32px rgba(167, 139, 250, 0.3), 0 16px 64px rgba(0,0,0,0.1)',
          border: '1px solid #c084fc',
          transform: 'translateZ(20px) rotateY(2deg)',
          transformStyle: 'preserve-3d',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer'
        }}>
          <div className="emp-stat-icon" style={{
            color: '#9333ea',
            background: 'rgba(255,255,255,0.8)',
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.sm,
            backdropFilter: 'blur(10px)',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: safeSettings.spacing.sm
          }}>
            <Calendar size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value" style={{
              color: '#581c87',
              fontSize: safeSettings.typography.fontSize.h2,
              fontWeight: safeSettings.typography.fontWeight.bold,
              textShadow: '0 2px 8px rgba(167, 139, 250, 0.2)',
              marginBottom: safeSettings.spacing.xs
            }}>{presentDays}</div>
            <div className="emp-stat-label" style={{
              color: '#6b21a8',
              fontSize: safeSettings.typography.fontSize.small,
              fontWeight: safeSettings.typography.fontWeight.medium
            }}>Days Present</div>
          </div>
          <div className="emp-stat-bg-icon" style={{
            position: 'absolute',
            right: safeSettings.spacing.md,
            bottom: safeSettings.spacing.md,
            opacity: 0.1,
            transform: 'scale(1.5) translateZ(10px)',
            color: '#9333ea'
          }}>
            <Calendar size={40} />
          </div>
        </div>

        {/* Block 4: Black/Dark */}
        <div className="emp-stat-card" onClick={() => onNavigate?.('reports')} style={{
          background: 'linear-gradient(135deg, #1f2937, #374151)',
          borderRadius: safeSettings.borderRadius.large,
          padding: safeSettings.spacing.lg,
          boxShadow: '0 8px 32px rgba(31, 41, 55, 0.4), 0 16px 64px rgba(0,0,0,0.2)',
          border: '1px solid #4b5563',
          transform: 'translateZ(20px) rotateY(-2deg)',
          transformStyle: 'preserve-3d',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer'
        }}>
          <div className="emp-stat-icon" style={{
            color: '#f3f4f6',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.sm,
            backdropFilter: 'blur(10px)',
            width: '48px',
            height: '48px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: safeSettings.spacing.sm
          }}>
            <TrendingUp size={24} />
          </div>
          <div className="emp-stat-info">
            <div className="emp-stat-value" style={{
              color: '#f9fafb',
              fontSize: safeSettings.typography.fontSize.h2,
              fontWeight: safeSettings.typography.fontWeight.bold,
              textShadow: '0 2px 8px rgba(0,0,0,0.3)',
              marginBottom: safeSettings.spacing.xs
            }}>92%</div>
            <div className="emp-stat-label" style={{
              color: '#d1d5db',
              fontSize: safeSettings.typography.fontSize.small,
              fontWeight: safeSettings.typography.fontWeight.medium
            }}>Performance</div>
          </div>
          <div className="emp-stat-bg-icon" style={{
            position: 'absolute',
            right: safeSettings.spacing.md,
            bottom: safeSettings.spacing.md,
            opacity: 0.1,
            transform: 'scale(1.5) translateZ(10px)',
            color: '#f3f4f6'
          }}>
            <TrendingUp size={40} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="emp-recent-activity" style={{
        background: safeSettings.theme.surface,
        borderRadius: safeSettings.borderRadius.large,
        padding: safeSettings.spacing.lg,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)'
      }}>
        <h2 style={{ 
          color: safeSettings.theme.text, 
          fontSize: safeSettings.typography.fontSize.h3,
          fontWeight: safeSettings.typography.fontWeight.bold,
          marginBottom: safeSettings.spacing.lg 
        }}>Recent Activity</h2>
        <div className="emp-activity-list">
          <div className="emp-activity-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.md,
            padding: safeSettings.spacing.md,
            borderBottom: `1px solid ${safeSettings.theme.border}`,
            transition: 'all 0.3s ease'
          }}>
            <div className="emp-activity-icon" style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ec4899'
            }}>
              <CheckCircle size={16} />
            </div>
            <div className="emp-activity-content">
              <div className="emp-activity-title" style={{
                color: safeSettings.theme.text,
                fontWeight: safeSettings.typography.fontWeight.medium,
                marginBottom: '2px'
              }}>Project milestone completed</div>
              <div className="emp-activity-desc" style={{
                color: safeSettings.theme.text,
                opacity: 0.7,
                fontSize: safeSettings.typography.fontSize.small
              }}>E-commerce Platform Redesign - Phase 1</div>
              <div className="emp-activity-time" style={{
                color: safeSettings.theme.text,
                opacity: 0.5,
                fontSize: '12px',
                marginTop: '2px'
              }}>2 hours ago</div>
            </div>
          </div>
          
          <div className="emp-activity-item" style={{
            display: 'flex',
            alignItems: 'center',
            gap: safeSettings.spacing.md,
            padding: safeSettings.spacing.md,
            borderBottom: `1px solid ${safeSettings.theme.border}`,
            transition: 'all 0.3s ease'
          }}>
            <div className="emp-activity-icon" style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#3b82f6'
            }}>
              <Clock size={16} />
            </div>
            <div className="emp-activity-content">
              <div className="emp-activity-title" style={{
                color: safeSettings.theme.text,
                fontWeight: safeSettings.typography.fontWeight.medium,
                marginBottom: '2px'
              }}>Checked in</div>
              <div className="emp-activity-desc" style={{
                color: safeSettings.theme.text,
                opacity: 0.7,
                fontSize: safeSettings.typography.fontSize.small
              }}>Today at 9:00 AM</div>
              <div className="emp-activity-time" style={{
                color: safeSettings.theme.text,
                opacity: 0.5,
                fontSize: '12px',
                marginTop: '2px'
              }}>Today</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OverviewSection
