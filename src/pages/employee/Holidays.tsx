import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home, User, Briefcase, Timer, Clock, Calendar,
  BarChart3, DollarSign, Settings, LogOut, ChevronRight
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useSettings } from '../../lib/SettingsContext';
import '../../styles/Employee/Holidays.css';
import '../../styles/Employee/EmployeeDashboard.css';

interface Holiday {
  id: string;
  name: string;
  date: Date;
  type: 'public' | 'company';
  description: string;
  region?: string;
  color: string;
  isUpcoming: boolean;
}

interface AlertNotification {
  id: string;
  holidayName: string;
  daysUntil: number;
  timestamp: Date;
}

const Holidays: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const safeSettings = {
    theme: {
      text:       settings?.themeColors?.text       || '#E0E0E0',
      surface:    settings?.themeColors?.surface     || '#1E1133',
      border:     settings?.themeColors?.border      || '#3d2060',
      background: settings?.themeColors?.background  || '#1a0a2e',
    },
    typography: { fontFamily: 'Inter, sans-serif', fontSize: { small: '14px', base: '16px' }, fontWeight: { bold: '700', medium: '500' } },
    spacing: { xs: '4px', sm: '8px', md: '16px', lg: '24px' },
    borderRadius: { medium: '8px', large: '12px' },
    appName: settings?.orgName || 'Admin Panel',
  };

  const [userName, setUserName] = useState('User');
  const [userRole, setUserRole] = useState('employee');
  const [userDept, setUserDept] = useState('General');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) {
        const meta = data.user.user_metadata;
        setUserName(meta?.full_name || meta?.name || data.user.email?.split('@')[0] || 'User');
        setUserRole(meta?.role || 'employee');
        setUserDept(meta?.department || 'General');
      }
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navItems = [
    { id: 'overview',     icon: <Home size={20} />,       label: 'Overview',      path: '/employee/dashboard', section: 'overview' },
    { id: 'profile',      icon: <User size={20} />,       label: 'Profile',       path: '/employee/dashboard', section: 'profile' },
    { id: 'projects',     icon: <Briefcase size={20} />,  label: 'Projects',      path: '/employee/dashboard', section: 'projects' },
    { id: 'timetracking', icon: <Timer size={20} />,      label: 'Time Tracking', path: '/employee/dashboard', section: 'timetracking' },
    { id: 'attendance',   icon: <Clock size={20} />,      label: 'Attendance',    path: '/employee/dashboard', section: 'attendance' },
    { id: 'leave',        icon: <Calendar size={20} />,   label: 'Leave',         path: '/employee/dashboard', section: 'leave' },
    { id: 'shifts',       icon: <Briefcase size={20} />,  label: 'Shifts',        path: '/employee/dashboard', section: 'shifts' },
    { id: 'holidays',     icon: <Calendar size={20} />,   label: 'Holidays',      path: '/employee/holidays',  section: null },
    { id: 'reports',      icon: <BarChart3 size={20} />,  label: 'Reports',       path: '/employee/dashboard', section: 'reports' },
    { id: 'payslips',     icon: <DollarSign size={20} />, label: 'Payslips',      path: '/employee/dashboard', section: 'payslips' },
    { id: 'settings',     icon: <Settings size={20} />,   label: 'Settings',      path: '/employee/dashboard', section: 'settings' },
  ];
  const initialHolidays: Holiday[] = [
    {
      id: '1',
      name: 'New Year Day',
      date: new Date(2026, 0, 1),
      type: 'public',
      description: 'First day of the year - International holiday',
      region: 'Global',
      color: '#FF6B6B',
      isUpcoming: false,
    },
    {
      id: '2',
      name: 'Eid ul-Fitr',
      date: new Date(2026, 3, 10),
      type: 'public',
      description: 'Islamic festival marking the end of Ramadan',
      region: 'Pakistan',
      color: '#4ECDC4',
      isUpcoming: true,
    },
    {
      id: '3',
      name: 'Labour Day',
      date: new Date(2026, 4, 1),
      type: 'public',
      description: 'International Workers Day',
      region: 'Global',
      color: '#FFD93D',
      isUpcoming: true,
    },
    {
      id: '4',
      name: 'Independence Day',
      date: new Date(2026, 7, 14),
      type: 'public',
      description: 'Pakistan Independence Day',
      region: 'Pakistan',
      color: '#6BCB77',
      isUpcoming: true,
    },
    {
      id: '5',
      name: 'Company Summer Break',
      date: new Date(2026, 6, 15),
      type: 'company',
      description: 'Extended company holiday - Office closed',
      region: 'Head Office',
      color: '#A8E6CF',
      isUpcoming: true,
    },
    {
      id: '6',
      name: 'Christmas',
      date: new Date(2026, 11, 25),
      type: 'public',
      description: 'Christmas holiday',
      region: 'Global',
      color: '#FF6B9D',
      isUpcoming: true,
    },
    {
      id: '7',
      name: 'Eid ul-Adha',
      date: new Date(2026, 6, 20),
      type: 'public',
      description: 'Islamic festival of sacrifice',
      region: 'Pakistan',
      color: '#C780FA',
      isUpcoming: true,
    },
    {
      id: '8',
      name: 'Diwali',
      date: new Date(2026, 10, 8),
      type: 'public',
      description: 'Festival of lights',
      region: 'Global',
      color: '#FFB627',
      isUpcoming: true,
    },
  ];

  // State management
  const [holidays, setHolidays] = useState<Holiday[]>(initialHolidays);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'public' | 'company'>('all');
  const [alerts, setAlerts] = useState<AlertNotification[]>([]);
  const [expandedHolidayId, setExpandedHolidayId] = useState<string | null>(null);
  const [showAlertPanel, setShowAlertPanel] = useState(false);

  // Get unique regions
  const regions = useMemo(() => {
    return Array.from(new Set(holidays.map(h => h.region).filter(Boolean))) as string[];
  }, [holidays]);

  // Filter holidays
  const filteredHolidays = useMemo(() => {
    return holidays.filter(holiday => {
      const monthMatch = selectedMonth === null || holiday.date.getMonth() === selectedMonth;
      const regionMatch = selectedRegion === null || holiday.region === selectedRegion;
      const typeMatch = filterType === 'all' || holiday.type === filterType;
      return monthMatch && regionMatch && typeMatch;
    });
  }, [holidays, selectedMonth, selectedRegion, filterType]);

  // Sort by date
  const sortedHolidays = useMemo(() => {
    return [...filteredHolidays].sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [filteredHolidays]);

  // Calculate days until holiday
  const getDaysUntil = useCallback((date: Date): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const diffTime = targetDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }, []);

  // Generate alerts
  const generateAlerts = useCallback(() => {
    const newAlerts: AlertNotification[] = holidays
      .filter(h => {
        const daysUntil = getDaysUntil(h.date);
        return daysUntil > 0 && daysUntil <= 30;
      })
      .map(h => ({
        id: h.id,
        holidayName: h.name,
        daysUntil: getDaysUntil(h.date),
        timestamp: new Date(),
      }))
      .sort((a, b) => a.daysUntil - b.daysUntil);

    setAlerts(newAlerts);
  }, [holidays, getDaysUntil]);

  // Format date
  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Get month name
  const getMonthName = (index: number): string => {
    return new Date(2026, index, 1).toLocaleDateString('en-US', { month: 'long' });
  };

  // Holiday card component
  const HolidayCard: React.FC<{ holiday: Holiday; index: number }> = ({ holiday, index }) => {
    const daysUntil = getDaysUntil(holiday.date);
    const isExpanded = expandedHolidayId === holiday.id;

    return (
      <div
        className={`holiday-card holiday-card-${holiday.type} ${isExpanded ? 'expanded' : ''}`}
        style={{
          animation: `slideInUp 0.5s ease-out ${index * 0.08}s backwards`,
          '--card-color': holiday.color,
        } as React.CSSProperties}
        onClick={() => setExpandedHolidayId(isExpanded ? null : holiday.id)}
      >
        <div className="holiday-card-header">
          <div className="holiday-info">
            <h3 className="holiday-name">{holiday.name}</h3>
            <p className="holiday-date">{formatDate(holiday.date)}</p>
          </div>
          <div className="holiday-badge" style={{ backgroundColor: holiday.color }}>
            <span className="badge-type">{holiday.type === 'public' ? 'PUBLIC' : 'COMPANY'}</span>
          </div>
        </div>

        <div className="holiday-meta">
          {holiday.region && (
            <span className="meta-item region-tag">
              <i>📍</i> {holiday.region}
            </span>
          )}
          <span className={`meta-item days-tag ${daysUntil <= 7 ? 'urgent' : ''}`}>
            <i>⏰</i> {daysUntil > 0 ? `${daysUntil} days away` : 'Past'}
          </span>
        </div>

        {isExpanded && (
          <div className="holiday-expanded">
            <p className="holiday-description">{holiday.description}</p>
            <div className="holiday-actions">
              <button className="action-btn add-reminder" onClick={(e) => {
                e.stopPropagation();
                generateAlerts();
              }}>
                🔔 Add Reminder
              </button>
              <button className="action-btn share-btn">
                📤 Share
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="holidays-wrapper">
      {/* Animated Background */}
      <div className="emp-bg">
        <div className="emp-bg-blob emp-bg-blob-1" />
        <div className="emp-bg-blob emp-bg-blob-2" />
        <div className="emp-bg-blob emp-bg-blob-3" />
        <div className="emp-bg-grid" />
      </div>
      {/* Dashboard-style Sidebar */}
      <aside className="emp-sidebar" style={{
        background: `linear-gradient(180deg, ${safeSettings.theme.surface}ee, ${safeSettings.theme.surface}cc)`,
        borderRight: `1px solid ${safeSettings.theme.border}`,
        boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(10px)',
        position: 'relative',
        zIndex: 2,
      }}>
        {/* Logo */}
        <div className="emp-sidebar-header">
          <div className="emp-logo-section">
            <div className="emp-logo-wrapper" style={{
              boxShadow: '0 8px 24px #fce7f333',
              border: '2px solid #fce7f3',
              borderRadius: safeSettings.borderRadius.medium,
              padding: '8px',
              background: 'rgba(255,255,255,0.9)',
            }}>
              <img src="/logo.png" alt="Logo" style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '4px' }} />
            </div>
            <span className="emp-org-name" style={{ color: safeSettings.theme.text, fontWeight: '700', fontSize: '14px' }}>
              {safeSettings.appName}
            </span>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="emp-nav">
          {navItems.map((item) => {
            const isActive = item.id === 'holidays';
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.path, item.section ? { state: { section: item.section } } : {})}
                className={`emp-nav-item ${isActive ? 'active' : ''}`}
                style={{
                  background: isActive ? 'linear-gradient(135deg, #fce7f3, #dbeafe)' : 'transparent',
                  color: isActive ? '#831843' : safeSettings.theme.text,
                  border: `1px solid ${safeSettings.theme.border}`,
                  borderRadius: safeSettings.borderRadius.medium,
                  transform: isActive ? 'translateX(4px)' : 'translateX(0)',
                  boxShadow: isActive ? '0 4px 16px #fce7f344' : '0 2px 8px rgba(0,0,0,0.05)',
                  transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                  padding: safeSettings.spacing.sm,
                  margin: safeSettings.spacing.xs,
                  display: 'flex',
                  alignItems: 'center',
                  gap: safeSettings.spacing.sm,
                  width: 'calc(100% - 16px)',
                  justifyContent: 'flex-start',
                  cursor: 'pointer',
                }}
              >
                {item.icon}
                <span style={{ fontSize: '14px' }}>{item.label}</span>
                {isActive && <ChevronRight size={16} />}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="emp-sidebar-footer">
          <div className="emp-user-section">
            <div className="emp-user-avatar" style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #fce7f3, #fbcfe8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#ec4899', fontWeight: 'bold', fontSize: '16px',
              boxShadow: '0 4px 12px rgba(231,121,249,0.3)',
              flexShrink: 0,
            }}>
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="emp-user-info">
              <div className="emp-user-name" style={{ color: safeSettings.theme.text, fontSize: '14px', fontWeight: '500' }}>{userName}</div>
              <div className="emp-user-role" style={{ color: safeSettings.theme.text, opacity: 0.7, fontSize: '12px' }}>{userRole}</div>
              <div className="emp-user-dept" style={{ color: safeSettings.theme.text, opacity: 0.6, fontSize: '11px' }}>{userDept}</div>
            </div>
          </div>
          <button className="emp-logout-btn" onClick={handleLogout} style={{
            background: 'transparent',
            border: `1px solid ${safeSettings.theme.border}`,
            borderRadius: safeSettings.borderRadius.medium,
            padding: safeSettings.spacing.sm,
            color: safeSettings.theme.text,
            display: 'flex', alignItems: 'center', gap: safeSettings.spacing.xs,
            cursor: 'pointer', transition: 'all 0.3s ease',
            margin: safeSettings.spacing.sm,
          }}>
            <LogOut size={18} />
            <span style={{ fontSize: '14px' }}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="holidays-module" style={{ position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <header className="holidays-header">
          <div className="header-content">
            <div className="header-title">
              <h1>Holiday Calendar</h1>
              <p className="header-subtitle">Official public holidays & company-declared off days</p>
            </div>
          </div>
        </header>

        {/* Alert Panel */}
        {showAlertPanel && (
          <div className="alert-panel">
            <div className="alert-panel-header">
              <h2>Upcoming Holiday Alerts</h2>
              <button className="close-btn" onClick={() => setShowAlertPanel(false)}>✕</button>
            </div>
            {alerts.length > 0 ? (
              <div className="alert-list">
                {alerts.map(alert => (
                  <div key={alert.id} className="alert-item">
                    <div className="alert-content">
                      <h4>{alert.holidayName}</h4>
                      <p>In {alert.daysUntil} days</p>
                    </div>
                    <div className="alert-countdown">
                      <span className="countdown-number">{alert.daysUntil}</span>
                      <span className="countdown-label">days</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-alerts">No upcoming holidays in the next 30 days</div>
            )}
          </div>
        )}

        {/* Filters Section */}
        <section className="filters-section">
          <div className="filter-group">
            <h3 className="filter-title">Filter by Type</h3>
            <div className="filter-buttons">
              {(['all', 'public', 'company'] as const).map(type => (
                <button
                  key={type}
                  className={`filter-btn ${filterType === type ? 'active' : ''}`}
                  onClick={() => setFilterType(type)}
                >
                  {type === 'all' ? '📅 All' : type === 'public' ? '🏛️ Public' : '🏢 Company'}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Filter by Month</h3>
            <div className="month-picker">
              <button
                className={`month-btn ${selectedMonth === null ? 'active' : ''}`}
                onClick={() => setSelectedMonth(null)}
              >
                All Months
              </button>
              {Array.from({ length: 12 }, (_, i) => (
                <button
                  key={i}
                  className={`month-btn ${selectedMonth === i ? 'active' : ''}`}
                  onClick={() => setSelectedMonth(i)}
                >
                  {getMonthName(i).slice(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3 className="filter-title">Filter by Region</h3>
            <div className="region-picker">
              <button
                className={`region-btn ${selectedRegion === null ? 'active' : ''}`}
                onClick={() => setSelectedRegion(null)}
              >
                All Regions
              </button>
              {regions.map(region => (
                <button
                  key={region}
                  className={`region-btn ${selectedRegion === region ? 'active' : ''}`}
                  onClick={() => setSelectedRegion(region)}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Holiday Grid */}
        <section className="holidays-grid">
          <div className="grid-header">
            <h2>
              {selectedMonth !== null
                ? `${getMonthName(selectedMonth)} Holidays`
                : 'All Holidays'}
            </h2>
            <span className="result-count">{sortedHolidays.length} results</span>
          </div>

          {sortedHolidays.length > 0 ? (
            <div className="holidays-list">
              {sortedHolidays.map((holiday, index) => (
                <HolidayCard key={holiday.id} holiday={holiday} index={index} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <span className="no-results-icon">🎉</span>
              <h3>No holidays found</h3>
              <p>Try adjusting your filters to see more holidays</p>
            </div>
          )}
        </section>

        {/* Statistics Footer */}
        <section className="statistics-section">
          <div className="stat-card">
            <span className="stat-icon">📊</span>
            <div className="stat-content">
              <h4>Total Holidays</h4>
              <p>{holidays.length}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">🏛️</span>
            <div className="stat-content">
              <h4>Public Holidays</h4>
              <p>{holidays.filter(h => h.type === 'public').length}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">🏢</span>
            <div className="stat-content">
              <h4>Company Holidays</h4>
              <p>{holidays.filter(h => h.type === 'company').length}</p>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">🌍</span>
            <div className="stat-content">
              <h4>Regions Covered</h4>
              <p>{regions.length}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Holidays;