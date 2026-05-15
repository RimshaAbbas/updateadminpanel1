import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSettings } from '../lib/SettingsContext'
import { 
  CalendarDays, ChevronRight, 
  Send, Clock, FileText, CheckCircle, AlertCircle
} from 'lucide-react'

interface LeaveRequest {
  type: 'casual' | 'sick' | 'earned' | 'unpaid'
  startDate: string
  endDate: string
  reason: string
}

export default function LeaveApplication() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const [leaveRequest, setLeaveRequest] = useState<LeaveRequest>({
    type: 'casual',
    startDate: '',
    endDate: '',
    reason: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const calculateDays = () => {
    if (!leaveRequest.startDate || !leaveRequest.endDate) return 0
    const start = new Date(leaveRequest.startDate)
    const end = new Date(leaveRequest.endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    // Reset form
    setLeaveRequest({
      type: 'casual',
      startDate: '',
      endDate: '',
      reason: ''
    })
    setIsSubmitting(false)
    
    // Navigate back to dashboard
    navigate('/individual/dashboard')
  }

  const leaveBalances = [
    { type: 'Casual Leave', total: 12, used: 3, remaining: 9, color: settings.themeColors.lightBlue },
    { type: 'Sick Leave', total: 10, used: 2, remaining: 8, color: settings.themeColors.accent },
    { type: 'Earned Leave', total: 15, used: 5, remaining: 10, color: settings.themeColors.purple },
    { type: 'Unpaid Leave', total: 5, used: 0, remaining: 5, color: settings.themeColors.gray }
  ]

  return (
    <div style={{
      minHeight: '100vh',
      background: settings.themeColors.primary,
      padding: '24px',
      fontFamily: settings.typography.fontFamily
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '32px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => navigate('/individual/dashboard')}
            style={{
              background: 'transparent',
              border: 'none',
              color: settings.themeColors.text,
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <ChevronRight size={20} style={{ transform: 'rotate(180deg)' }} />
            Back to Dashboard
          </button>
        </div>
        <h1 style={{
          color: settings.themeColors.textPrimary,
          fontSize: settings.typography.fontSize.h2,
          fontWeight: settings.typography.fontWeight.bold,
          margin: 0
        }}>
          Leave Application
        </h1>
        <div style={{ width: '200px' }}></div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 350px',
        gap: '24px',
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Main Form */}
        <div style={{
          background: settings.themeColors.secondary,
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
          border: `1px solid ${settings.themeColors.border}`
        }}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                color: settings.themeColors.text,
                fontSize: settings.typography.fontSize.small,
                fontWeight: settings.typography.fontWeight.medium
              }}>
                Leave Type
              </label>
              <select
                value={leaveRequest.type}
                onChange={(e) => setLeaveRequest(prev => ({ ...prev, type: e.target.value as any }))}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '8px',
                  border: `1px solid ${settings.themeColors.border}`,
                  background: 'rgba(255,255,255,0.05)',
                  color: settings.themeColors.text,
                  fontSize: settings.typography.fontSize.base,
                  cursor: 'pointer'
                }}
              >
                <option value="casual">Casual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="earned">Earned Leave</option>
                <option value="unpaid">Unpaid Leave</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: settings.themeColors.text,
                  fontSize: settings.typography.fontSize.small,
                  fontWeight: settings.typography.fontWeight.medium
                }}>
                  Start Date
                </label>
                <input
                  type="date"
                  value={leaveRequest.startDate}
                  onChange={(e) => setLeaveRequest(prev => ({ ...prev, startDate: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '8px',
                    border: `1px solid ${settings.themeColors.border}`,
                    background: 'rgba(255,255,255,0.05)',
                    color: settings.themeColors.text,
                    fontSize: settings.typography.fontSize.base
                  }}
                  required
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: settings.themeColors.text,
                  fontSize: settings.typography.fontSize.small,
                  fontWeight: settings.typography.fontWeight.medium
                }}>
                  End Date
                </label>
                <input
                  type="date"
                  value={leaveRequest.endDate}
                  onChange={(e) => setLeaveRequest(prev => ({ ...prev, endDate: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '8px',
                    border: `1px solid ${settings.themeColors.border}`,
                    background: 'rgba(255,255,255,0.05)',
                    color: settings.themeColors.text,
                    fontSize: settings.typography.fontSize.base
                  }}
                  required
                />
              </div>
            </div>

            {calculateDays() > 0 && (
              <div style={{
                marginBottom: '24px',
                padding: '16px',
                background: settings.themeColors.accent + '22',
                borderRadius: '8px',
                border: `1px solid ${settings.themeColors.accent}44`,
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <Clock size={20} style={{ color: settings.themeColors.accent }} />
                <div>
                  <div style={{ color: settings.themeColors.textPrimary, fontSize: '14px', fontWeight: 'bold' }}>
                    Total Days: {calculateDays()}
                  </div>
                  <div style={{ color: settings.themeColors.gray, fontSize: '12px' }}>
                    {leaveRequest.startDate} to {leaveRequest.endDate}
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                color: settings.themeColors.text,
                fontSize: settings.typography.fontSize.small,
                fontWeight: settings.typography.fontWeight.medium
              }}>
                Reason for Leave
              </label>
              <textarea
                value={leaveRequest.reason}
                onChange={(e) => setLeaveRequest(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Please provide a reason for your leave request..."
                rows={6}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '8px',
                  border: `1px solid ${settings.themeColors.border}`,
                  background: 'rgba(255,255,255,0.05)',
                  color: settings.themeColors.text,
                  fontSize: settings.typography.fontSize.base,
                  resize: 'vertical',
                  fontFamily: settings.typography.fontFamily
                }}
                required
              />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => navigate('/individual/dashboard')}
                style={{
                  flex: 1,
                  padding: '14px 24px',
                  borderRadius: '8px',
                  border: `1px solid ${settings.themeColors.border}`,
                  background: 'transparent',
                  color: settings.themeColors.text,
                  cursor: 'pointer',
                  fontSize: settings.typography.fontSize.base,
                  fontWeight: settings.typography.fontWeight.medium,
                  transition: 'all 0.3s ease'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                style={{
                  flex: 2,
                  padding: '14px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  background: `linear-gradient(135deg, ${settings.themeColors.accent}, ${settings.themeColors.purple})`,
                  color: settings.themeColors.textPrimary,
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  fontSize: settings.typography.fontSize.base,
                  fontWeight: settings.typography.fontWeight.bold,
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  opacity: isSubmitting ? 0.7 : 1
                }}
              >
                {isSubmitting ? (
                  <>
                    <Clock size={18} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Submit Request
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Leave Balances */}
          <div style={{
            background: settings.themeColors.secondary,
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            border: `1px solid ${settings.themeColors.border}`
          }}>
            <h3 style={{
              color: settings.themeColors.textPrimary,
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CalendarDays size={20} /> Leave Balances
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {leaveBalances.map((balance) => (
                <div key={balance.type} style={{
                  padding: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '8px',
                  border: `1px solid ${balance.color}33`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: settings.themeColors.text, fontSize: '13px', fontWeight: '500' }}>
                      {balance.type}
                    </span>
                    <span style={{ color: balance.color, fontSize: '12px', fontWeight: 'bold' }}>
                      {balance.remaining} left
                    </span>
                  </div>
                  <div style={{
                    height: '4px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${(balance.remaining / balance.total) * 100}%`,
                      height: '100%',
                      background: balance.color,
                      borderRadius: '2px'
                    }}></div>
                  </div>
                  <div style={{ color: settings.themeColors.gray, fontSize: '11px', marginTop: '4px' }}>
                    {balance.used} of {balance.total} used
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Applications */}
          <div style={{
            background: settings.themeColors.secondary,
            borderRadius: '12px',
            padding: '24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            border: `1px solid ${settings.themeColors.border}`
          }}>
            <h3 style={{
              color: settings.themeColors.textPrimary,
              fontSize: '16px',
              fontWeight: 'bold',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <FileText size={20} /> Recent Applications
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { type: 'Vacation', status: 'Approved', dates: 'May 20-25', days: 5 },
                { type: 'Sick', status: 'Approved', dates: 'Apr 15-16', days: 2 },
                { type: 'Personal', status: 'Pending', dates: 'Jun 1-3', days: 3 }
              ].map((app, index) => (
                <div key={index} style={{
                  padding: '12px',
                  background: 'rgba(255,255,255,0.03)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: app.status === 'Approved' ? settings.themeColors.success + '33' :
                               app.status === 'Pending' ? settings.themeColors.warning + '33' :
                               settings.themeColors.error + '33',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {app.status === 'Approved' ? (
                      <CheckCircle size={18} style={{ color: settings.themeColors.success }} />
                    ) : app.status === 'Pending' ? (
                      <Clock size={18} style={{ color: settings.themeColors.warning }} />
                    ) : (
                      <AlertCircle size={18} style={{ color: settings.themeColors.error }} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: settings.themeColors.text, fontSize: '13px', fontWeight: '500' }}>
                      {app.type}
                    </div>
                    <div style={{ color: settings.themeColors.gray, fontSize: '11px' }}>
                      {app.dates} • {app.days} days
                    </div>
                  </div>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    background: app.status === 'Approved' ? settings.themeColors.success + '33' :
                               app.status === 'Pending' ? settings.themeColors.warning + '33' :
                               settings.themeColors.error + '33',
                    color: app.status === 'Approved' ? settings.themeColors.success :
                           app.status === 'Pending' ? settings.themeColors.warning :
                           settings.themeColors.error,
                    fontSize: '10px',
                    fontWeight: 'bold'
                  }}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Info Card */}
          <div style={{
            padding: '16px',
            background: settings.themeColors.accent + '22',
            borderRadius: '8px',
            border: `1px solid ${settings.themeColors.accent}44`
          }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'start' }}>
              <AlertCircle size={20} style={{ color: settings.themeColors.accent, flexShrink: 0 }} />
              <div>
                <div style={{ color: settings.themeColors.textPrimary, fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
                  Leave Policy
                </div>
                <div style={{ color: settings.themeColors.gray, fontSize: '12px', lineHeight: '1.5' }}>
                  Please submit leave requests at least 3 days in advance. Emergency leaves require manager approval.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
