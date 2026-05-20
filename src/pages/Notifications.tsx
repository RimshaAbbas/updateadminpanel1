// src/pages/Notifications.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, BellOff, CheckCircle, AlertCircle, AlertTriangle, Info,
  Trash2, Eye, EyeOff, Search, Filter, Home, Users, BarChart2,
  Settings, Shield, LogOut, Megaphone, Clock, Briefcase,
  UserCheck, MessageSquare, ChevronLeft, ChevronRight, X,
  CheckSquare, RefreshCw, Calendar,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSettings } from '../lib/SettingsContext';
import '../styles/Notifications.css';

// ── Types ──────────────────────────────────────────────────────────────────
type NotifType     = 'info' | 'success' | 'warning' | 'error';
type NotifCategory = 'project' | 'employee' | 'team' | 'system';

interface Notification {
  id: string;
  type: NotifType;
  category: NotifCategory;
  title: string;
  description: string;
  actor: string;
  timestamp: Date;
  read: boolean;
  actionLabel?: string;
}

// ── Mock data ──────────────────────────────────────────────────────────────
const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1',  type: 'info',    category: 'project',  title: 'New project assigned',          description: 'You have been assigned to "Q3 Marketing Campaign" by Sarah Johnson.',       actor: 'Sarah Johnson',  timestamp: new Date(Date.now() - 5  * 60000),  read: false, actionLabel: 'View Project' },
  { id: '2',  type: 'success', category: 'project',  title: 'Milestone reached',              description: 'Phase 1 of "Website Redesign" has been completed successfully.',            actor: 'System',         timestamp: new Date(Date.now() - 18 * 60000),  read: false },
  { id: '3',  type: 'warning', category: 'system',   title: 'Deadline approaching',           description: '"Annual Report" is due in 2 days. Please review and submit.',               actor: 'System',         timestamp: new Date(Date.now() - 45 * 60000),  read: false, actionLabel: 'View Task' },
  { id: '4',  type: 'error',   category: 'system',   title: 'Approval required',              description: 'Leave request from Ahmed Ali is pending your approval.',                    actor: 'Ahmed Ali',      timestamp: new Date(Date.now() - 2  * 3600000), read: false, actionLabel: 'Review' },
  { id: '5',  type: 'info',    category: 'employee', title: 'Profile updated',                description: 'Maria Garcia updated her contact information and profile picture.',          actor: 'Maria Garcia',   timestamp: new Date(Date.now() - 3  * 3600000), read: true  },
  { id: '6',  type: 'success', category: 'employee', title: 'Role change approved',           description: 'James Wilson has been promoted to Senior Developer.',                       actor: 'HR Department',  timestamp: new Date(Date.now() - 5  * 3600000), read: true  },
  { id: '7',  type: 'info',    category: 'team',     title: 'New message from team',          description: 'Design team posted an update in #general: "Mockups are ready for review."', actor: 'Design Team',    timestamp: new Date(Date.now() - 6  * 3600000), read: true,  actionLabel: 'Open Chat' },
  { id: '8',  type: 'warning', category: 'team',     title: 'You were mentioned',             description: '@you was mentioned in "Sprint Planning" by David Kim.',                     actor: 'David Kim',      timestamp: new Date(Date.now() - 8  * 3600000), read: false, actionLabel: 'View Thread' },
  { id: '9',  type: 'success', category: 'project',  title: 'Project status changed',         description: '"Mobile App v2.0" status changed from In Progress to Review.',              actor: 'System',         timestamp: new Date(Date.now() - 10 * 3600000), read: true  },
  { id: '10', type: 'error',   category: 'system',   title: 'Sync failed',                    description: 'Time tracking sync failed for 3 employees. Manual review needed.',          actor: 'System',         timestamp: new Date(Date.now() - 12 * 3600000), read: false, actionLabel: 'Fix Now' },
  { id: '11', type: 'info',    category: 'employee', title: 'New employee onboarded',         description: 'Priya Patel has joined the Engineering team as a Frontend Developer.',      actor: 'HR Department',  timestamp: new Date(Date.now() - 24 * 3600000), read: true  },
  { id: '12', type: 'success', category: 'team',     title: 'Announcement published',         description: 'Company-wide announcement "Q3 Goals" has been published.',                  actor: 'Management',     timestamp: new Date(Date.now() - 26 * 3600000), read: true  },
  { id: '13', type: 'warning', category: 'project',  title: 'Budget threshold reached',       description: '"Infrastructure Upgrade" project has used 80% of its allocated budget.',    actor: 'Finance',        timestamp: new Date(Date.now() - 30 * 3600000), read: false, actionLabel: 'Review Budget' },
  { id: '14', type: 'info',    category: 'system',   title: 'System maintenance scheduled',   description: 'Scheduled maintenance on May 25 from 2:00 AM – 4:00 AM UTC.',               actor: 'IT Admin',       timestamp: new Date(Date.now() - 36 * 3600000), read: true  },
  { id: '15', type: 'success', category: 'employee', title: 'Achievement unlocked',           description: 'Omar Hassan completed 100 tasks this month — a new record!',                actor: 'System',         timestamp: new Date(Date.now() - 48 * 3600000), read: true  },
];

const PAGE_SIZE = 8;

// ── Helpers ────────────────────────────────────────────────────────────────
function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const TYPE_ICON: Record<NotifType, React.ReactNode> = {
  info:    <Info    size={18} />,
  success: <CheckCircle size={18} />,
  warning: <AlertTriangle size={18} />,
  error:   <AlertCircle size={18} />,
};

const CATEGORY_ICON: Record<NotifCategory, React.ReactNode> = {
  project:  <Briefcase   size={14} />,
  employee: <UserCheck   size={14} />,
  team:     <MessageSquare size={14} />,
  system:   <Settings    size={14} />,
};

// ── Component ──────────────────────────────────────────────────────────────
export default function Notifications() {
  const navigate = useNavigate();
  const { settings } = useSettings();

  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [selected, setSelected]           = useState<Set<string>>(new Set());
  const [search, setSearch]               = useState('');
  const [filterType, setFilterType]       = useState<NotifType | 'all'>('all');
  const [filterCat, setFilterCat]         = useState<NotifCategory | 'all'>('all');
  const [filterRead, setFilterRead]       = useState<'all' | 'unread' | 'read'>('all');
  const [dateFrom, setDateFrom]           = useState('');
  const [dateTo, setDateTo]               = useState('');
  const [page, setPage]                   = useState(1);
  const [toast, setToast]                 = useState<{ msg: string; type: 'success' | 'error' | 'info' } | null>(null);

  // ── Auth user ──
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      if (u) setUser({ name: u.user_metadata?.name || 'User', email: u.email || '' });
    });
  }, []);

  // ── Toast auto-dismiss ──
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = useCallback((msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ msg, type });
  }, []);

  // ── Filtered list ──
  const filtered = useMemo(() => {
    return notifications.filter(n => {
      if (filterType !== 'all' && n.type !== filterType) return false;
      if (filterCat  !== 'all' && n.category !== filterCat) return false;
      if (filterRead === 'unread' && n.read)  return false;
      if (filterRead === 'read'   && !n.read) return false;
      if (search && !n.title.toLowerCase().includes(search.toLowerCase()) &&
          !n.description.toLowerCase().includes(search.toLowerCase()) &&
          !n.actor.toLowerCase().includes(search.toLowerCase())) return false;
      if (dateFrom) {
        const from = new Date(dateFrom);
        if (n.timestamp < from) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59);
        if (n.timestamp > to) return false;
      }
      return true;
    });
  }, [notifications, filterType, filterCat, filterRead, search, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [filterType, filterCat, filterRead, search, dateFrom, dateTo]);

  // ── Actions ──
  const toggleRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  }, []);

  const deleteOne = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    setSelected(prev => { const s = new Set(prev); s.delete(id); return s; });
    showToast('Notification deleted');
  }, [showToast]);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    showToast('All notifications marked as read');
  }, [showToast]);

  const deleteSelected = useCallback(() => {
    if (selected.size === 0) return;
    setNotifications(prev => prev.filter(n => !selected.has(n.id)));
    showToast(`${selected.size} notification(s) deleted`);
    setSelected(new Set());
  }, [selected, showToast]);

  const toggleSelect = useCallback((id: string) => {
    setSelected(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  }, []);

  const selectAll = useCallback(() => {
    if (selected.size === paginated.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(paginated.map(n => n.id)));
    }
  }, [selected.size, paginated]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  // ── Nav items ──
  const navItems = [
    { id: 'dashboard',     icon: <Home size={17} />,        label: 'Dashboard',     path: '/dashboard' },
    { id: 'users',         icon: <Users size={17} />,       label: 'Users',         path: '/users' },
    { id: 'employees',     icon: <Users size={17} />,       label: 'Employees',     path: '/employees' },
    { id: 'workflows',     icon: <BarChart2 size={17} />,   label: 'Workflows',     path: '/workflows' },
    { id: 'time-tracking', icon: <Clock size={17} />,       label: 'Time Tracking', path: '/time-tracking' },
    { id: 'announcements', icon: <Megaphone size={17} />,   label: 'Announcements', path: '/announcements' },
    { id: 'notifications', icon: <Bell size={17} />,        label: 'Notifications', path: '/notifications' },
    { id: 'rbac',          icon: <Shield size={17} />,      label: 'RBAC Access',   path: '/admin/rbac' },
    { id: 'settings',      icon: <Settings size={17} />,    label: 'Settings',      path: '/settings' },
  ];

  const typeCounts: Record<string, number> = {
    all:     notifications.length,
    info:    notifications.filter(n => n.type === 'info').length,
    success: notifications.filter(n => n.type === 'success').length,
    warning: notifications.filter(n => n.type === 'warning').length,
    error:   notifications.filter(n => n.type === 'error').length,
  };

  const catCounts: Record<string, number> = {
    all:      notifications.length,
    project:  notifications.filter(n => n.category === 'project').length,
    employee: notifications.filter(n => n.category === 'employee').length,
    team:     notifications.filter(n => n.category === 'team').length,
    system:   notifications.filter(n => n.category === 'system').length,
  };

  // ── Render ──
  return (
    <div className="notif-wrapper">
      {/* Background */}
      <div className="notif-bg">
        <div className="notif-blob notif-blob-1" />
        <div className="notif-blob notif-blob-2" />
      </div>

      {/* ── Left Sidebar ── */}
      <aside className="notif-sidebar">
        <div className="notif-sidebar-logo">
          <img src={settings?.logo?.src || '/logo.png'} alt="logo" />
          <span>{settings?.appName || 'AdminPanel'}</span>
        </div>

        <nav className="notif-sidebar-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`notif-nav-item${item.id === 'notifications' ? ' active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.icon}
              {item.label}
              {item.id === 'notifications' && unreadCount > 0 && (
                <span className="notif-count-badge" style={{ marginLeft: 'auto' }}>{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="notif-sidebar-footer">
          <div style={{ padding: '6px 12px 10px', fontSize: 12, color: '#9d7baa' }}>
            <div style={{ fontWeight: 600, color: '#f0e6ff', marginBottom: 2 }}>{user?.name || 'User'}</div>
            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
          </div>
          <button className="notif-logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="notif-main">
        {/* Topbar */}
        <div className="notif-topbar">
          <div className="notif-topbar-left">
            <Bell size={20} color="#ec4899" />
            <h1>Notifications</h1>
            {unreadCount > 0 && (
              <span className="notif-count-badge">{unreadCount} unread</span>
            )}
          </div>

          <div className="notif-topbar-right">
            {selected.size > 0 && (
              <>
                <button className="notif-topbar-btn danger" onClick={deleteSelected}>
                  <Trash2 size={14} />
                  <span>Delete ({selected.size})</span>
                </button>
                <button className="notif-topbar-btn" onClick={() => {
                  setNotifications(prev => prev.map(n => selected.has(n.id) ? { ...n, read: true } : n));
                  showToast('Marked as read');
                  setSelected(new Set());
                }}>
                  <Eye size={14} />
                  <span>Mark read</span>
                </button>
              </>
            )}
            <button className="notif-topbar-btn" onClick={markAllRead}>
              <CheckSquare size={14} />
              <span>Mark all read</span>
            </button>
            <button className="notif-topbar-btn primary" onClick={() => {
              setNotifications(MOCK_NOTIFICATIONS);
              showToast('Notifications refreshed', 'info');
            }}>
              <RefreshCw size={14} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="notif-content">
          {/* Filter Panel */}
          <div className="notif-filter-panel">
            {/* Search */}
            <div className="notif-filter-section">
              <h3>Search</h3>
              <div className="notif-search-box">
                <Search size={14} color="#9d7baa" />
                <input
                  placeholder="Search notifications…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9d7baa', padding: 0 }}
                    onClick={() => setSearch('')}>
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="notif-filter-section">
              <h3>Status</h3>
              {(['all', 'unread', 'read'] as const).map(s => (
                <button
                  key={s}
                  className={`notif-filter-btn${filterRead === s ? ' active' : ''}`}
                  onClick={() => setFilterRead(s)}
                >
                  <span className="notif-filter-btn-inner">
                    {s === 'all' ? <Bell size={13} /> : s === 'unread' ? <BellOff size={13} /> : <Eye size={13} />}
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </span>
                  <span className="notif-filter-count">
                    {s === 'all' ? notifications.length : s === 'unread' ? unreadCount : notifications.length - unreadCount}
                  </span>
                </button>
              ))}
            </div>

            {/* Type */}
            <div className="notif-filter-section">
              <h3>Type</h3>
              {(['all', 'info', 'success', 'warning', 'error'] as const).map(t => (
                <button
                  key={t}
                  className={`notif-filter-btn${filterType === t ? ' active' : ''}`}
                  onClick={() => setFilterType(t)}
                >
                  <span className="notif-filter-btn-inner">
                    {t === 'all' ? <Filter size={13} /> : TYPE_ICON[t]}
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </span>
                  <span className="notif-filter-count">{typeCounts[t]}</span>
                </button>
              ))}
            </div>

            {/* Category */}
            <div className="notif-filter-section">
              <h3>Category</h3>
              {(['all', 'project', 'employee', 'team', 'system'] as const).map(c => (
                <button
                  key={c}
                  className={`notif-filter-btn${filterCat === c ? ' active' : ''}`}
                  onClick={() => setFilterCat(c)}
                >
                  <span className="notif-filter-btn-inner">
                    {c === 'all' ? <Filter size={13} /> : CATEGORY_ICON[c]}
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </span>
                  <span className="notif-filter-count">{catCounts[c]}</span>
                </button>
              ))}
            </div>

            {/* Date Range */}
            <div className="notif-filter-section">
              <h3>Date Range</h3>
              <input
                type="date"
                className="notif-date-input"
                value={dateFrom}
                onChange={e => setDateFrom(e.target.value)}
                placeholder="From"
              />
              <input
                type="date"
                className="notif-date-input"
                value={dateTo}
                onChange={e => setDateTo(e.target.value)}
                placeholder="To"
              />
              {(dateFrom || dateTo) && (
                <button
                  className="notif-filter-btn"
                  onClick={() => { setDateFrom(''); setDateTo(''); }}
                  style={{ color: '#f43f5e' }}
                >
                  <X size={13} /> Clear dates
                </button>
              )}
            </div>
          </div>

          {/* Notification List */}
          <div className="notif-list-area">
            {/* Bulk select bar */}
            {filtered.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <input
                  type="checkbox"
                  className="notif-checkbox"
                  checked={selected.size === paginated.length && paginated.length > 0}
                  onChange={selectAll}
                />
                <span style={{ fontSize: 12, color: '#9d7baa' }}>
                  {selected.size > 0 ? `${selected.size} selected` : `${filtered.length} notification${filtered.length !== 1 ? 's' : ''}`}
                </span>
              </div>
            )}

            {paginated.length === 0 ? (
              <div className="notif-empty">
                <Bell size={48} />
                <p>No notifications match your filters.</p>
              </div>
            ) : (
              paginated.map(n => (
                <div
                  key={n.id}
                  className={`notif-card type-${n.type}${n.read ? '' : ' unread'}`}
                  onClick={() => toggleRead(n.id)}
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    className="notif-checkbox"
                    checked={selected.has(n.id)}
                    onClick={e => e.stopPropagation()}
                    onChange={() => toggleSelect(n.id)}
                  />

                  {/* Icon */}
                  <div className={`notif-icon ${n.type}`}>
                    {TYPE_ICON[n.type]}
                  </div>

                  {/* Body */}
                  <div className="notif-card-body">
                    <div className="notif-card-header">
                      <span className="notif-card-title">{n.title}</span>
                      <span className="notif-card-time">{timeAgo(n.timestamp)}</span>
                    </div>
                    <p className="notif-card-desc">{n.description}</p>
                    <div className="notif-card-meta">
                      <span className={`notif-tag ${n.type}`}>{n.type}</span>
                      <span className="notif-card-actor">
                        {CATEGORY_ICON[n.category]}
                        {n.category}
                      </span>
                      {n.actor !== 'System' && (
                        <span className="notif-card-actor">· {n.actor}</span>
                      )}
                      {n.actionLabel && (
                        <button
                          className="notif-topbar-btn primary"
                          style={{ padding: '3px 10px', fontSize: 11, marginLeft: 4 }}
                          onClick={e => { e.stopPropagation(); showToast(`Opening: ${n.actionLabel}`, 'info'); }}
                        >
                          {n.actionLabel}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="notif-card-actions" onClick={e => e.stopPropagation()}>
                    <button
                      className="notif-action-btn"
                      title={n.read ? 'Mark unread' : 'Mark read'}
                      onClick={() => toggleRead(n.id)}
                    >
                      {n.read ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      className="notif-action-btn delete"
                      title="Delete"
                      onClick={() => deleteOne(n.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="notif-pagination">
                <button
                  className="notif-page-btn"
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    className={`notif-page-btn${page === p ? ' active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
                <button
                  className="notif-page-btn"
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className={`notif-toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle size={15} /> : toast.type === 'error' ? <AlertCircle size={15} /> : <Info size={15} />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}
