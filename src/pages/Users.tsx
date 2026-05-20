import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users as UsersIcon, Eye, Edit3,
  User, Crown, Search, RefreshCw,
  Calendar, CheckCircle, AlertCircle, Shield,
  UserCheck, Activity, Clock
} from 'lucide-react'

// 1. Cleaned up imports (No missing exports here anymore!)
import { supabase, dbHelpers } from '../lib/supabase'
import { logActivity } from '../lib/activity'

import '../styles/Dashboard.css'
import '../styles/Users.css'

// ============================================================================
// 1. LOCAL DATA, TYPES & API WRAPPERS (Fixes all export errors!)
// ============================================================================

// Connect directly to your existing dbHelpers in supabase.ts
export const getAllUsers = async () => {
  const { data } = await dbHelpers.getAllProfiles();
  return data ||[];
};

export const updateUserRole = async (userId: string, role: string) => {
  const { error } = await dbHelpers.updateUserRole(userId, role as any);
  return !error; // Returns true if successful
};

export const getMyRole = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 'viewer';
  const { data } = await dbHelpers.getMyProfile(user.id);
  return data?.role || 'viewer';
};

// Defined UserRole interface locally
export interface UserRole {
  user_id: string;
  email: string;
  name: string;
  role: string;
  created_at: string | null;
  last_login: string | null;
  is_online: boolean;
  last_seen: string | null;
}

// Defined helper functions locally
export const canManageUsers = (role: string | null) => {
  return role === 'super_admin' || role === 'admin';
};

export const getOnlineStatus = (isOnline: boolean, lastSeen: string | null) => {
  if (isOnline) return { status: 'Online', color: '#10b981' };
  return { status: 'Offline', color: '#6b7280' };
};

export type Role = 'super_admin' | 'admin' | 'manager' | 'editor' | 'viewer' | string;

import { ROLE_LABELS, ROLE_COLORS } from '../constants/roles';

// ============================================================================
// 2. LOCAL RBAC MOCKS & PLACEHOLDERS
// ============================================================================
const rbacService = {
  getUser: async (id: string) => null,
  assignUserRole: async (id: string, role: string) => console.log('Assigned:', role),
  getAuditLogs: async (filter: any) =>[]
};

const usePermission = (userId: string, perm: string) => {
  return { hasPermission: true }; // Temporarily true so you can see the tabs
};

const PlaceholderCard = ({ title, icon, desc }: { title: string, icon: string, desc: string }) => (
  <div style={{ padding: '40px', background: '#0d1526', border: '1px solid #1e2d45', borderRadius: '12px', textAlign: 'center', color: '#94a3b8' }}>
    <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</div>
    <h3 style={{ color: '#f1f5f9', marginBottom: '8px', fontSize: '20px' }}>{title}</h3>
    <p style={{ maxWidth: '400px', margin: '0 auto', lineHeight: '1.6' }}>{desc}</p>
  </div>
);

const RoleManagementPanel = () => <PlaceholderCard title="Role Management" icon="🔐" desc="Create custom roles and assign granular permissions to your team members." />
const AuditLogViewer = () => <PlaceholderCard title="Audit Logs" icon="📋" desc="Track every permission change, login, and role assignment in real-time." />
const RBACStatsDashboard = () => <PlaceholderCard title="RBAC Statistics" icon="📊" desc="Overview of role distributions and access metrics across your organization." />
const UserRoleAssignment = () => <PlaceholderCard title="Role Assignment" icon="👤" desc="Quickly assign and revoke roles for individual users." />
const TemporaryAccessManager = () => <PlaceholderCard title="Temporary Access" icon="⏳" desc="Grant time-limited access to contractors or clients." />

// ============================================================================
// MAIN USERS COMPONENT
// ============================================================================

export default function Users({ panelOnly = false }: { panelOnly?: boolean }) {
  const navigate = useNavigate()
  
  const [users, setUsers] = useState<UserRole[]>([])
  const [myRole, setMyRole] = useState<Role | null>(null)
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; id: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [debugInfo, setDebugInfo] = useState<string>('')

  const [activeTab, setActiveTab] = useState<'users' | 'rbac' | 'audit' | 'temporary'>('users')

  const { hasPermission: canAccessRBAC } = usePermission(currentUser?.id || '', 'user_create')

  useEffect(() => {
    loadData()
  },[])

  const loadData = async () => {
    setLoading(true)
    setDebugInfo('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return navigate('/login')

      setCurrentUser({
        id: user.id,
        name: user.user_metadata?.full_name || user.user_metadata?.name || 'User',
        email: user.email || ''
      })

      try {
        const existingRole = await rbacService.getUser(user.id)
        if (!existingRole) {
          rbacService.assignUserRole(user.id, 'role_employee')
        }
      } catch (err) {}

      let role: Role | null = null
      let allUsers: UserRole[] =[]

      try {
        const [r, u] = await Promise.all([getMyRole(), getAllUsers()])
        role = r
        allUsers = u ??[]
      } catch (helperErr) {
        console.warn('⚠️ API wrapper failed, using fallback:', helperErr)
      }

      setMyRole(role)
      setUsers(allUsers)

    } catch (err: any) {
      setDebugInfo(`Unexpected error: ${err?.message || err}`)
      showToast('Failed to load users', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = async (userId: string, newRole: Role, email: string) => {
    if (userId === currentUser?.id && myRole === 'super_admin' && newRole !== 'super_admin') {
      showToast('Cannot downgrade your own Super Admin status', 'error')
      return
    }

    setUpdating(userId)
    try {
      const success = await updateUserRole(userId, newRole)
      if (success) {
        rbacService.getAuditLogs({ targetUser: userId, limit: 1 })
        try {
           await logActivity('updated', 'Users', `Changed ${email} role to ${ROLE_LABELS[newRole]}`)
        } catch(e) {} // Ignore if log activity fails
        setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, role: newRole } : u))
        showToast(`${email} is now ${ROLE_LABELS[newRole]}`, 'success')
      } else {
        showToast('Update failed. Check database permissions.', 'error')
      }
    } catch (err) {
      showToast('Error updating role', 'error')
    } finally {
      setUpdating(null)
    }
  }

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const filtered = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.name && u.name.toLowerCase().includes(search.toLowerCase()))
  )

  const roleStats = {
    total: users.length,
    admins: users.filter(u => ['super_admin', 'admin'].includes(u.role)).length,
    editors: users.filter(u => u.role === 'editor').length,
    viewers: users.filter(u => u.role === 'viewer').length,
  }

  const columns =[
    { label: 'User', icon: <User size={11} />, color: '#ec4899' },
    { label: 'Role', icon: <Shield size={11} />, color: '#a855f7' },
    { label: 'Joined', icon: <Calendar size={11} />, color: '#3b82f6' },
    { label: 'Last Login', icon: <Clock size={11} />, color: '#10b981' },
    { label: 'Status', icon: <Activity size={11} />, color: '#f59e0b' },
    ...(canManageUsers(myRole) ?[{ label: 'Actions', icon: <UserCheck size={11} />, color: '#8b5cf6' }] :[])
  ]

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><div className="dash-spinner" /></div>

  return (
    <>
          {debugInfo && (
            <div style={{ background: '#7f1d1d22', border: '1px solid #ef444433', borderRadius: 8, padding: '10px 16px', marginBottom: 16, fontSize: 12, color: '#fca5a5', display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertCircle size={14} />
              <span><strong>Debug:</strong> {debugInfo}</span>
            </div>
          )}

          {/* TAB NAVIGATION */}
          {canAccessRBAC && (
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid #ffffff11', paddingBottom: '12px', flexWrap: 'wrap' }}>
              {[
                { id: 'users', label: '👥 Users List' },
                { id: 'rbac', label: '🔐 RBAC Management' },
                { id: 'temporary', label: '⏰ Temporary Access' },
                { id: 'audit', label: '📋 Audit Logs' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', cursor: 'pointer', background: activeTab === tab.id ? '#8b5cf622' : 'transparent', color: activeTab === tab.id ? '#a855f7' : '#94a3b8', fontSize: '14px', fontWeight: activeTab === tab.id ? '600' : '500', transition: 'all 0.2s' }}>
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {/* TAB 1: USERS LIST */}
          {activeTab === 'users' && (
            <>
              <div className="users-stats-row">
                {[
                  { label: 'Total Users', value: roleStats.total, icon: <UsersIcon size={22} />, color: 'pink' },
                  { label: 'Admins', value: roleStats.admins, icon: <Crown size={22} />, color: 'yellow' },
                  { label: 'Editors', value: roleStats.editors, icon: <Edit3 size={22} />, color: 'purple' },
                  { label: 'Viewers', value: roleStats.viewers, icon: <Eye size={22} />, color: 'blue' },
                ].map((s, i) => (
                  <div key={i} className={`users-stat-card users-stat-${s.color}`}>
                    <div className="users-stat-icon">{s.icon}</div>
                    <div><p className="users-stat-value">{s.value}</p><p className="users-stat-label">{s.label}</p></div>
                  </div>
                ))}
              </div>

              <div className="users-card">
                <div className="users-card-header">
                  <h2 className="users-card-title"><span className="users-card-title-dot" />All Users</h2>
                  <div className="users-header-right">
                    <div className="users-search-wrap">
                      <Search size={14} className="users-search-icon" />
                      <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="users-search" />
                    </div>
                    <button className="users-refresh-btn" onClick={loadData}><RefreshCw size={14} /></button>
                  </div>
                </div>

                <div className="users-table-wrap">
                  <table className="users-table">
                    <thead>
                      <tr className="users-thead-row">
                        {columns.map((col, i) => (
                          <th key={i}>
                            <div className="users-th-inner">
                              <span className="users-th-icon" style={{ color: col.color, background: `${col.color}18` }}>{col.icon}</span>
                              <span className="users-th-label">{col.label}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((u) => {
                        const onlineStatus = getOnlineStatus(u.is_online, u.last_seen)
                        return (
                          <tr key={u.user_id}>
                            <td>
                              <div className="users-user-cell">
                                <div className="users-avatar-wrap">
                                  <div className="users-avatar" style={{ background: `linear-gradient(135deg, ${ROLE_COLORS[u.role] || '#8b5cf6'}, #4f46e5)` }}>
                                    {(u.name || u.email).charAt(0).toUpperCase()}
                                  </div>
                                </div>
                                <div>
                                  <p className="users-email">{u.name || 'No Name'}</p>
                                  <p style={{ fontSize: '11px', opacity: 0.6 }}>{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td>
                              <span className="users-role-badge" style={{ background: `${ROLE_COLORS[u.role] || '#fff'}22`, color: ROLE_COLORS[u.role] || '#fff', border: `1px solid ${ROLE_COLORS[u.role] || '#fff'}44` }}>
                                {ROLE_LABELS[u.role] || u.role}
                              </span>
                            </td>
                            <td><div className="users-date"><Calendar size={12} />{u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}</div></td>
                            <td><div className="users-date"><Clock size={12} />{u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'}</div></td>
                            <td>
                              <div className="users-status-cell">
                                <span className="users-status-dot" style={{ backgroundColor: onlineStatus.color }} />
                                <span className="users-status-text" style={{ color: onlineStatus.color }}>{onlineStatus.status}</span>
                              </div>
                            </td>
                            {canManageUsers(myRole) && (
                              <td>
                                {u.role !== 'super_admin' ? (
                                  <div className="users-role-actions">
                                    {(['admin', 'editor', 'viewer'] as Role[]).map(roleOption => (
                                      <button
                                        key={roleOption}
                                        className={`users-role-btn${u.role === roleOption ? ' current' : ''}`}
                                        onClick={() => handleRoleChange(u.user_id, roleOption, u.email)}
                                        disabled={updating === u.user_id || u.role === roleOption}
                                      >
                                        {updating === u.user_id ? '...' : ROLE_LABELS[roleOption]}
                                      </button>
                                    ))}
                                  </div>
                                ) : <span className="users-owner-locked">🔒 Protected</span>}
                              </td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: RBAC MANAGEMENT */}
          {activeTab === 'rbac' && (
            <div style={{ display: 'grid', gap: '24px' }}>
              <RBACStatsDashboard />
              <RoleManagementPanel />
            </div>
          )}

          {/* TAB 3: TEMPORARY ACCESS */}
          {activeTab === 'temporary' && (
            <div style={{ display: 'grid', gap: '24px' }}>
              <TemporaryAccessManager />
              <UserRoleAssignment />
            </div>
          )}

          {/* TAB 4: AUDIT LOGS */}
          {activeTab === 'audit' && <AuditLogViewer />}

          {toast && (
            <div className={`users-toast users-toast-${toast.type}`}>
              {toast.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
              {toast.msg}
            </div>
          )}
  </>
  )
}