import React, { useState, useEffect, useCallback } from 'react'
import { Play, Pause, Square, Clock, DollarSign, TrendingUp } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { dbHelpers } from '../lib/supabase'
import { useActivityMonitoring } from '../hooks/useActivityMonitoring'
import { useSettings } from '../lib/SettingsContext'

interface TimeTimerProps {
  userId: string
  onTimeLogCreated?: () => void
}

interface Project {
  id: string
  name: string
}

export default function TimeTimer({ userId, onTimeLogCreated }: TimeTimerProps) {
  const { settings } = useSettings()
  const [isRunning, setIsRunning] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [selectedProject, setSelectedProject] = useState<string>('')
  const [taskDescription, setTaskDescription] = useState<string>('')
  const [projects, setProjects] = useState<Project[]>([])
  const [activeSession, setActiveSession] = useState<any>(null)
  const [billableRate, setBillableRate] = useState<number>(50)
  const [todayHours, setTodayHours] = useState<number>(0)
  const [weekHours, setWeekHours] = useState<number>(0)
  const [loading, setLoading] = useState(false)

  // Activity monitoring
  const { activityScore, isActive, triggerActivity } = useActivityMonitoring({
    userId,
    sessionId: activeSession?.id,
    inactivityThreshold: 5, // 5 minutes
    onInactivity: () => {
      if (isRunning && !isPaused) {
        handlePause()
      }
    },
  })

  // Format time as HH:MM:SS
  const formatTime = useCallback((seconds: number): string => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }, [])

  // Convert seconds to decimal hours
  const toDecimalHours = useCallback((seconds: number): number => {
    return Math.round((seconds / 3600) * 100) / 100
  }, [])

  // Load projects
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const { data } = await supabase
          .from('projects')
          .select('id, name')
          .eq('status', 'in-progress')
        
        if (data) {
          setProjects(data)
        }
      } catch (error) {
        console.error('Error loading projects:', error)
      }
    }

    loadProjects()
  }, [])

  // Load user's billable rate
  useEffect(() => {
    const loadBillableRate = async () => {
      const { rate } = await dbHelpers.getUserBillableRate(userId)
      setBillableRate(rate)
    }

    loadBillableRate()
  }, [userId])

  // Load time summary
  useEffect(() => {
    const loadTimeSummary = async () => {
      const { summary } = await dbHelpers.getEmployeeTimeSummary(userId)
      if (summary) {
        setTodayHours(summary.today_hours)
        setWeekHours(summary.week_hours)
      }
    }

    loadTimeSummary()
  }, [userId])

  // Check for active session on mount
  useEffect(() => {
    const checkActiveSession = async () => {
      const { data: session } = await dbHelpers.getActiveTimerSession(userId)
      if (session) {
        setActiveSession(session)
        setIsRunning(true)
        setIsPaused(false)
        setSelectedProject(session.project_id || '')
        setTaskDescription(session.task_description || '')
        
        // Calculate elapsed time
        const startTime = new Date(session.start_time).getTime()
        const elapsed = Math.floor((Date.now() - startTime) / 1000)
        setElapsedSeconds(elapsed)
      }
    }

    checkActiveSession()
  }, [userId])

  // Timer interval
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null

    if (isRunning && !isPaused) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1)
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, isPaused])

  // Persist timer state to localStorage
  useEffect(() => {
    if (isRunning) {
      localStorage.setItem('timerState', JSON.stringify({
        isRunning,
        isPaused,
        elapsedSeconds,
        selectedProject,
        taskDescription,
        startTime: activeSession?.start_time,
      }))
    } else {
      localStorage.removeItem('timerState')
    }
  }, [isRunning, isPaused, elapsedSeconds, selectedProject, taskDescription, activeSession])

  // Handle start
  const handleStart = async () => {
    if (!selectedProject) {
      alert('Please select a project')
      return
    }

    setLoading(true)
    try {
      const { data: session } = await dbHelpers.startTimerSession({
        user_id: userId,
        project_id: selectedProject,
        task_description: taskDescription || undefined,
      })

      if (session) {
        setActiveSession(session)
        setIsRunning(true)
        setIsPaused(false)
        setElapsedSeconds(0)
      }
    } catch (error) {
      console.error('Error starting timer:', error)
      alert('Failed to start timer')
    } finally {
      setLoading(false)
    }
  }

  // Handle pause
  const handlePause = () => {
    setIsPaused(true)
  }

  // Handle resume
  const handleResume = () => {
    setIsPaused(false)
    triggerActivity()
  }

  // Handle stop
  const handleStop = async () => {
    if (!activeSession) return

    setLoading(true)
    try {
      const durationHours = toDecimalHours(elapsedSeconds)
      const { data } = await dbHelpers.stopTimerSession(
        activeSession.id,
        durationHours,
        activityScore
      )

      if (data) {
        // Reset state
        setIsRunning(false)
        setIsPaused(false)
        setElapsedSeconds(0)
        setActiveSession(null)
        setSelectedProject('')
        setTaskDescription('')
        
        // Refresh time summary
        const { summary } = await dbHelpers.getEmployeeTimeSummary(userId)
        if (summary) {
          setTodayHours(summary.today_hours)
          setWeekHours(summary.week_hours)
        }

        if (onTimeLogCreated) {
          onTimeLogCreated()
        }
      }
    } catch (error) {
      console.error('Error stopping timer:', error)
      alert('Failed to stop timer')
    } finally {
      setLoading(false)
    }
  }

  // Handle reset
  const handleReset = () => {
    setIsRunning(false)
    setIsPaused(false)
    setElapsedSeconds(0)
    setSelectedProject('')
    setTaskDescription('')
    setActiveSession(null)
    localStorage.removeItem('timerState')
  }

  // Get activity score color
  const getActivityColor = () => {
    if (activityScore >= 80) return '#22c55e' // Green
    if (activityScore >= 60) return '#f59e0b' // Yellow
    return '#ef4444' // Red
  }

  // Get activity label
  const getActivityLabel = () => {
    if (activityScore >= 80) return 'Very Active'
    if (activityScore >= 60) return 'Moderately Active'
    return 'Low Activity'
  }

  return (
    <div className="time-timer-container" style={{
      background: `linear-gradient(135deg, ${settings.theme.surface}, ${settings.theme.background})`,
      border: `1px solid ${settings.theme.border}`,
      borderRadius: settings.borderRadius?.large || '16px',
      padding: '24px',
      marginBottom: '24px',
      boxShadow: isRunning ? '0 8px 32px rgba(236, 72, 153, 0.3)' : '0 4px 24px rgba(0,0,0,0.1)',
      transition: 'box-shadow 0.3s ease, transform 0.3s ease',
      transform: isRunning ? 'translateY(-4px)' : 'translateY(0)',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* 3D Animated Background Effect */}
      {isRunning && (
        <div style={{
          position: 'absolute',
          top: '-50%',
          left: '-50%',
          width: '200%',
          height: '200%',
          background: 'conic-gradient(from 0deg, transparent, rgba(236, 72, 153, 0.1), transparent 30%)',
          animation: 'rotate 4s linear infinite',
          pointerEvents: 'none',
        }} />
      )}

      {/* Timer Display */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '24px',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ flex: 1 }}>
          <h2 style={{
            fontSize: settings.typography?.fontSize?.h2 || '24px',
            fontWeight: settings.typography?.fontWeight?.bold || '700',
            color: settings.theme.text,
            marginBottom: '8px',
            textShadow: isRunning ? '0 0 20px rgba(236, 72, 153, 0.5)' : 'none',
            transition: 'text-shadow 0.3s ease',
          }}>
            Time Tracker
          </h2>
          <p style={{
            fontSize: settings.typography?.fontSize?.small || '14px',
            color: settings.theme.text,
            opacity: 0.7,
          }}>
            Track your work hours on projects
          </p>
        </div>

        <div style={{
          textAlign: 'right',
        }}>
          <div style={{
            fontSize: '56px',
            fontWeight: 'bold',
            background: `linear-gradient(135deg, ${isRunning ? '#ec4899' : '#8b5cf6'}, ${isRunning ? '#8b5cf6' : '#ec4899'})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            fontFamily: 'monospace',
            letterSpacing: '2px',
            textShadow: isRunning ? '0 0 30px rgba(236, 72, 153, 0.6)' : 'none',
            transition: 'all 0.3s ease',
            animation: isRunning ? 'pulse 2s ease-in-out infinite' : 'none',
          }}>
            {formatTime(elapsedSeconds)}
          </div>
          <div style={{
            fontSize: settings.typography?.fontSize?.small || '14px',
            color: settings.theme.text,
            opacity: 0.7,
            marginTop: '4px',
            fontWeight: isRunning ? '600' : 'normal',
            transition: 'font-weight 0.3s ease',
          }}>
            {toDecimalHours(elapsedSeconds)}h {isRunning && '• Active'}
          </div>
        </div>
      </div>

      {/* Project Selection */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block',
          fontSize: settings.typography?.fontSize?.small || '14px',
          color: settings.theme.text,
          marginBottom: '8px',
          fontWeight: settings.typography?.fontWeight?.medium || '500',
        }}>
          Select Project
        </label>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value)}
          disabled={isRunning}
          style={{
            width: '100%',
            padding: '12px',
            background: settings.theme.background,
            border: `1px solid ${settings.theme.border}`,
            borderRadius: settings.borderRadius?.medium || '8px',
            color: settings.theme.text,
            fontSize: settings.typography?.fontSize?.base || '16px',
            cursor: isRunning ? 'not-allowed' : 'pointer',
            opacity: isRunning ? 0.6 : 1,
          }}
        >
          <option value="">Select a project...</option>
          {projects.map(project => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Task Description */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{
          display: 'block',
          fontSize: settings.typography?.fontSize?.small || '14px',
          color: settings.theme.text,
          marginBottom: '8px',
          fontWeight: settings.typography?.fontWeight?.medium || '500',
        }}>
          Task Description
        </label>
        <input
          type="text"
          value={taskDescription}
          onChange={(e) => setTaskDescription(e.target.value)}
          disabled={isRunning}
          placeholder="What are you working on?"
          style={{
            width: '100%',
            padding: '12px',
            background: settings.theme.background,
            border: `1px solid ${settings.theme.border}`,
            borderRadius: settings.borderRadius?.medium || '8px',
            color: settings.theme.text,
            fontSize: settings.typography?.fontSize?.base || '16px',
            cursor: isRunning ? 'not-allowed' : 'text',
            opacity: isRunning ? 0.6 : 1,
          }}
        />
      </div>

      {/* Activity Score */}
      {isRunning && (
        <div style={{
          marginBottom: '16px',
          padding: '16px',
          background: `${getActivityColor()}15`,
          border: `2px solid ${getActivityColor()}30`,
          borderRadius: settings.borderRadius?.medium || '12px',
          position: 'relative',
          zIndex: 1,
          backdropFilter: 'blur(10px)',
          animation: 'fadeIn 0.5s ease',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
          }}>
            <span style={{
              fontSize: settings.typography?.fontSize?.small || '14px',
              color: settings.theme.text,
              fontWeight: settings.typography?.fontWeight?.bold || '700',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <span style={{
                display: 'inline-block',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: getActivityColor(),
                animation: 'blink 1.5s ease-in-out infinite',
              }} />
              Activity Score
            </span>
            <span style={{
              fontSize: settings.typography?.fontSize?.base || '16px',
              color: getActivityColor(),
              fontWeight: settings.typography?.fontWeight?.bold || '800',
              textShadow: `0 0 10px ${getActivityColor()}60`,
            }}>
              {activityScore}% - {getActivityLabel()}
            </span>
          </div>
          <div style={{
            width: '100%',
            height: '12px',
            background: settings.theme.border,
            borderRadius: '6px',
            overflow: 'hidden',
            position: 'relative',
          }}>
            <div style={{
              width: `${activityScore}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${getActivityColor()}80, ${getActivityColor()})`,
              borderRadius: '6px',
              transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: `0 0 15px ${getActivityColor()}60`,
            }} />
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              animation: 'shimmer 2s infinite',
            }} />
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '24px',
        position: 'relative',
        zIndex: 1,
      }}>
        {!isRunning ? (
          <button
            onClick={handleStart}
            disabled={loading}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '14px 28px',
              background: 'linear-gradient(135deg, #22c55e, #16a34a)',
              border: 'none',
              borderRadius: settings.borderRadius?.medium || '12px',
              color: '#fff',
              fontSize: settings.typography?.fontSize?.base || '16px',
              fontWeight: settings.typography?.fontWeight?.bold || '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.6 : 1,
              boxShadow: '0 4px 15px rgba(34, 197, 94, 0.4)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: 'translateY(0)',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.currentTarget.style.transform = 'translateY(-2px)'
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(34, 197, 94, 0.5)'
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(34, 197, 94, 0.4)'
            }}
          >
            <Play size={20} />
            Start
          </button>
        ) : (
          <>
            {!isPaused ? (
              <button
                onClick={handlePause}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '14px 28px',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  border: 'none',
                  borderRadius: settings.borderRadius?.medium || '12px',
                  color: '#fff',
                  fontSize: settings.typography?.fontSize?.base || '16px',
                  fontWeight: settings.typography?.fontWeight?.bold || '700',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(245, 158, 11, 0.4)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: 'translateY(0)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(245, 158, 11, 0.5)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(245, 158, 11, 0.4)'
                }}
              >
                <Pause size={20} />
                Pause
              </button>
            ) : (
              <button
                onClick={handleResume}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '14px 28px',
                  background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                  border: 'none',
                  borderRadius: settings.borderRadius?.medium || '12px',
                  color: '#fff',
                  fontSize: settings.typography?.fontSize?.base || '16px',
                  fontWeight: settings.typography?.fontWeight?.bold || '700',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  transform: 'translateY(0)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.5)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.4)'
                }}
              >
                <Play size={20} />
                Resume
              </button>
            )}
            <button
              onClick={handleStop}
              disabled={loading}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '14px 28px',
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                border: 'none',
                borderRadius: settings.borderRadius?.medium || '12px',
                color: '#fff',
                fontSize: settings.typography?.fontSize?.base || '16px',
                fontWeight: settings.typography?.fontWeight?.bold || '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: 'translateY(0)',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 6px 20px rgba(239, 68, 68, 0.5)'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(239, 68, 68, 0.4)'
              }}
            >
              <Square size={20} />
              Stop
            </button>
          </>
        )}
        <button
          onClick={handleReset}
          disabled={isRunning}
          style={{
            padding: '14px 28px',
            background: 'transparent',
            border: `2px solid ${settings.theme.border}`,
            borderRadius: settings.borderRadius?.medium || '12px',
            color: settings.theme.text,
            fontSize: settings.typography?.fontSize?.base || '16px',
            fontWeight: settings.typography?.fontWeight?.bold || '700',
            cursor: isRunning ? 'not-allowed' : 'pointer',
            opacity: isRunning ? 0.6 : 1,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: 'translateY(0)',
          }}
          onMouseEnter={(e) => {
            if (!isRunning) {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.borderColor = settings.theme.primary
              e.currentTarget.style.color = settings.theme.primary
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)'
            e.currentTarget.style.borderColor = settings.theme.border
            e.currentTarget.style.color = settings.theme.text
          }}
        >
          Reset
        </button>
      </div>

      {/* Session Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
        paddingTop: '24px',
        borderTop: `1px solid ${settings.theme.border}`,
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          borderRadius: settings.borderRadius?.medium || '12px',
          background: `${settings.theme.background}50`,
          border: `1px solid ${settings.theme.border}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'default',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)'
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(59, 130, 246, 0.2)'
          e.currentTarget.style.borderColor = '#3b82f6'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = 'none'
          e.currentTarget.style.borderColor = settings.theme.border
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: settings.borderRadius?.medium || '12px',
            background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
            transition: 'transform 0.3s ease',
          }}>
            <Clock size={24} color="#fff" />
          </div>
          <div>
            <div style={{
              fontSize: settings.typography?.fontSize?.small || '12px',
              color: settings.theme.text,
              opacity: 0.7,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              fontWeight: settings.typography?.fontWeight?.medium || '500',
            }}>
              Today's Total
            </div>
            <div style={{
              fontSize: settings.typography?.fontSize?.h3 || '20px',
              fontWeight: settings.typography?.fontWeight?.bold || '800',
              color: settings.theme.text,
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {todayHours}h
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          borderRadius: settings.borderRadius?.medium || '12px',
          background: `${settings.theme.background}50`,
          border: `1px solid ${settings.theme.border}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'default',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)'
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(139, 92, 246, 0.2)'
          e.currentTarget.style.borderColor = '#8b5cf6'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = 'none'
          e.currentTarget.style.borderColor = settings.theme.border
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: settings.borderRadius?.medium || '12px',
            background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
            transition: 'transform 0.3s ease',
          }}>
            <TrendingUp size={24} color="#fff" />
          </div>
          <div>
            <div style={{
              fontSize: settings.typography?.fontSize?.small || '12px',
              color: settings.theme.text,
              opacity: 0.7,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              fontWeight: settings.typography?.fontWeight?.medium || '500',
            }}>
              Week Total
            </div>
            <div style={{
              fontSize: settings.typography?.fontSize?.h3 || '20px',
              fontWeight: settings.typography?.fontWeight?.bold || '800',
              color: settings.theme.text,
              background: 'linear-gradient(135deg, #8b5cf6, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              {weekHours}h
            </div>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          borderRadius: settings.borderRadius?.medium || '12px',
          background: `${settings.theme.background}50`,
          border: `1px solid ${settings.theme.border}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'default',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)'
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(34, 197, 94, 0.2)'
          e.currentTarget.style.borderColor = '#22c55e'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.boxShadow = 'none'
          e.currentTarget.style.borderColor = settings.theme.border
        }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: settings.borderRadius?.medium || '12px',
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
            transition: 'transform 0.3s ease',
          }}>
            <DollarSign size={24} color="#fff" />
          </div>
          <div>
            <div style={{
              fontSize: settings.typography?.fontSize?.small || '12px',
              color: settings.theme.text,
              opacity: 0.7,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              fontWeight: settings.typography?.fontWeight?.medium || '500',
            }}>
              Billable Rate
            </div>
            <div style={{
              fontSize: settings.typography?.fontSize?.h3 || '20px',
              fontWeight: settings.typography?.fontWeight?.bold || '800',
              color: settings.theme.text,
              background: 'linear-gradient(135deg, #22c55e, #06b6d4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              ${billableRate}/h
            </div>
          </div>
        </div>
      </div>

      {/* Add CSS animations */}
      <style>{`
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(0.98); }
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
