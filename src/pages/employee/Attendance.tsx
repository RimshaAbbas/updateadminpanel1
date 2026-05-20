import React, { useState, useMemo, useEffect } from 'react';
import { Clock, AlertCircle, TrendingUp, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import '../../styles/Employee/Attendance.css';

interface AttendanceRecord {
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'present' | 'absent' | 'late' | 'leave';
  duration?: number;
}

interface MonthStats {
  present: number;
  absent: number;
  late: number;
  leave: number;
  onTime: number;
}

const Attendance: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [records, setRecords] = useState<AttendanceRecord[]>([
    { date: '2024-12-20', checkIn: '09:15', checkOut: '17:45', status: 'late', duration: 8.5 },
    { date: '2024-12-19', checkIn: '09:00', checkOut: '17:30', status: 'present', duration: 8.5 },
    { date: '2024-12-18', checkIn: null, checkOut: null, status: 'absent', duration: 0 },
    { date: '2024-12-17', checkIn: '09:05', checkOut: '17:45', status: 'present', duration: 8.67 },
    { date: '2024-12-16', checkIn: '09:20', checkOut: '17:50', status: 'late', duration: 8.5 },
    { date: '2024-12-13', checkIn: null, checkOut: null, status: 'leave', duration: 0 },
    { date: '2024-12-12', checkIn: '09:00', checkOut: '17:30', status: 'present', duration: 8.5 },
    { date: '2024-12-11', checkIn: '08:55', checkOut: '17:25', status: 'present', duration: 8.5 },
    { date: '2024-12-10', checkIn: '09:10', checkOut: '17:40', status: 'late', duration: 8.5 },
  ]);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [checkedOutToday, setCheckedOutToday] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'calendar' | 'details'>('overview');

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];
  const todayRecord = records.find(r => r.date === today);

  // Calculate month stats
  const monthStats = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const monthStart = new Date(year, month, 1);
    const monthEnd = new Date(year, month + 1, 0);

    const monthRecords = records.filter(r => {
      const recordDate = new Date(r.date);
      return recordDate >= monthStart && recordDate <= monthEnd;
    });

    const stats: MonthStats = {
      present: monthRecords.filter(r => r.status === 'present').length,
      absent: monthRecords.filter(r => r.status === 'absent').length,
      late: monthRecords.filter(r => r.status === 'late').length,
      leave: monthRecords.filter(r => r.status === 'leave').length,
      onTime: monthRecords.filter(r => r.status === 'present').length,
    };
    return stats;
  }, [currentMonth, records]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (number | null)[] = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  }, [currentMonth]);

  // Get attendance record for a specific day
  const getRecordForDay = (day: number): AttendanceRecord | null => {
    const year = currentMonth.getFullYear();
    const month = String(currentMonth.getMonth() + 1).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const dateStr = `${year}-${month}-${dayStr}`;
    return records.find(r => r.date === dateStr) || null;
  };

  // Handle check-in
  const handleCheckIn = () => {
    const now = new Date();
    const timeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const existingRecord = records.find(r => r.date === today);
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 0);

    if (existingRecord) {
      setRecords(records.map(r =>
        r.date === today
          ? { ...r, checkIn: timeString, status: isLate ? 'late' : 'present' }
          : r
      ));
    } else {
      setRecords([...records, {
        date: today,
        checkIn: timeString,
        checkOut: null,
        status: isLate ? 'late' : 'present',
      }]);
    }
    setCheckedInToday(true);
  };

  // Handle check-out
  const handleCheckOut = () => {
    const now = new Date();
    const timeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setRecords(records.map(r =>
      r.date === today
        ? { ...r, checkOut: timeString }
        : r
    ));
    setCheckedOutToday(true);
  };

  // Get status color
  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'present':
        return '#10b981';
      case 'late':
        return '#f59e0b';
      case 'absent':
        return '#ef4444';
      case 'leave':
        return '#6366f1';
      default:
        return '#94a3b8';
    }
  };

  // Get status label
  const getStatusLabel = (status: string): string => {
    switch (status) {
      case 'present':
        return 'On Time';
      case 'late':
        return 'Late';
      case 'absent':
        return 'Absent';
      case 'leave':
        return 'Leave';
      default:
        return 'Unknown';
    }
  };

  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div style={styles.container}>
      {/* Animated Background */}
      <div className="emp-bg">
        <div className="emp-bg-blob emp-bg-blob-1" />
        <div className="emp-bg-blob emp-bg-blob-2" />
        <div className="emp-bg-blob emp-bg-blob-3" />
        <div className="emp-bg-grid" />
      </div>
      {/* Content above background */}
      <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Header with Gradient Background */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.headerTitle}>Attendance Tracker</h1>
          <p style={styles.headerSubtitle}>Monitor your daily attendance and work hours</p>
        </div>
        <div style={styles.headerIcon}>
          <Clock size={40} color="#ffffff" />
        </div>
      </div>

      {/* Quick Actions - Check In/Out */}
      <section style={styles.quickActions}>
        <div style={styles.actionsGrid}>
          <button
            style={{
              ...styles.actionButton,
              ...(checkedInToday ? styles.actionButtonCompleted : {}),
            }}
            onClick={handleCheckIn}
            disabled={checkedInToday}
          >
            <div style={styles.actionIcon}>✓</div>
            <div style={styles.actionTextContent}>
              <div style={styles.actionLabel}>Check In</div>
              <div style={styles.actionTime}>{todayRecord?.checkIn || 'Not checked in'}</div>
            </div>
            {checkedInToday && <div style={styles.checkmark}>✓</div>}
          </button>

          <button
            style={{
              ...styles.actionButton,
              ...(checkedOutToday ? styles.actionButtonCompleted : {}),
            }}
            onClick={handleCheckOut}
            disabled={!checkedInToday || checkedOutToday}
          >
            <div style={styles.actionIcon}>✓</div>
            <div style={styles.actionTextContent}>
              <div style={styles.actionLabel}>Check Out</div>
              <div style={styles.actionTime}>{todayRecord?.checkOut || 'Not checked out'}</div>
            </div>
            {checkedOutToday && <div style={styles.checkmark}>✓</div>}
          </button>
        </div>
      </section>

      {/* Summary Stats */}
      <section style={styles.summaryStats}>
        <div style={styles.statsHeader}>
          <h2 style={styles.statsTitle}>Monthly Overview</h2>
          <span style={styles.statsPeriod}>{monthName}</span>
        </div>
        <div style={styles.statsGrid}>
          {[
            { label: 'Present', value: monthStats.present, color: '#10b981' },
            { label: 'Late', value: monthStats.late, color: '#f59e0b' },
            { label: 'Absent', value: monthStats.absent, color: '#ef4444' },
            { label: 'Leave', value: monthStats.leave, color: '#6366f1' },
          ].map((stat, idx) => (
            <div key={idx} style={styles.statCard}>
              <div style={styles.statIcon}>
                <div style={{ ...styles.iconCircle, backgroundColor: stat.color }}></div>
              </div>
              <div style={styles.statContent}>
                <div style={styles.statValue}>{stat.value}</div>
                <div style={styles.statLabel}>{stat.label}</div>
              </div>
              <div style={styles.statBar}>
                <div
                  style={{
                    ...styles.barFill,
                    width: `${(stat.value / 20) * 100}%`,
                    backgroundColor: stat.color,
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alerts Section */}
      {monthStats.late > 0 && (
        <section style={styles.alertsSection}>
          <div style={styles.alertHeader}>
            <AlertCircle size={20} color="#f59e0b" />
            <h3 style={styles.alertTitle}>Late Arrivals This Month</h3>
          </div>
          <div style={styles.alertsList}>
            {records
              .filter(r => r.status === 'late' && r.date.startsWith(currentMonth.getFullYear().toString()))
              .slice(0, 3)
              .map((record, idx) => (
                <div key={idx} style={styles.alertItem}>
                  <div style={styles.alertDate}>
                    {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div style={styles.alertText}>
                    <div style={styles.alertItemTitle}>Arrived at {record.checkIn}</div>
                    <div style={styles.alertDesc}>Expected at 09:00</div>
                  </div>
                  <div style={styles.alertBadge}>+{parseInt(record.checkIn!.split(':')[0]) - 9} min</div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Tabs */}
      <div style={styles.tabsContainer}>
        {(['overview', 'calendar', 'details'] as const).map(tab => (
          <button
            key={tab}
            style={{
              ...styles.tabButton,
              ...(activeTab === tab ? styles.tabButtonActive : styles.tabButtonInactive),
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'calendar' && <CalendarIcon size={16} style={{ marginRight: '8px' }} />}
            {tab === 'overview' && 'Recent Activity'}
            {tab === 'calendar' && 'Calendar View'}
            {tab === 'details' && 'Detailed Records'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={styles.tabsContent}>
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <section style={styles.overviewSection}>
            <div style={styles.recentHeader}>
              <h3 style={styles.recentTitle}>Recent Activity</h3>
              <button style={styles.viewAllBtn}>View All</button>
            </div>
            <div style={styles.activityList}>
              {records.slice(0, 5).map((record, idx) => (
                <div key={idx} style={{ ...styles.activityItem }}>
                  <div style={styles.activityDate}>
                    {new Date(record.date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                  <div
                    style={{
                      ...styles.activityStatus,
                      backgroundColor: getStatusColor(record.status),
                    }}
                  >
                    {getStatusLabel(record.status)}
                  </div>
                  <div style={styles.activityTimes}>
                    <div style={styles.timeItem}>
                      <span style={styles.timeLabel}>In:</span>
                      <span style={styles.timeValue}>{record.checkIn || '-'}</span>
                    </div>
                    <div style={styles.timeItem}>
                      <span style={styles.timeLabel}>Out:</span>
                      <span style={styles.timeValue}>{record.checkOut || '-'}</span>
                    </div>
                  </div>
                  <div style={styles.activityDuration}>
                    {record.duration ? `${record.duration.toFixed(1)}h` : '-'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <section style={styles.calendarSection}>
            <div style={styles.calendarHeader}>
              <button
                style={styles.navButton}
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              >
                <ChevronLeft size={20} /> Previous
              </button>
              <h3 style={styles.calendarTitle}>{monthName}</h3>
              <button
                style={styles.navButton}
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              >
                Next <ChevronRight size={20} />
              </button>
            </div>

            <div style={styles.calendarWeekdays}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} style={styles.weekday}>
                  {day}
                </div>
              ))}
            </div>

            <div style={styles.calendarDays}>
              {calendarDays.map((day, idx) => {
                const record = day ? getRecordForDay(day) : null;
                const isToday = day &&
                  `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` === today;

                return (
                  <div
                    key={idx}
                    style={{
                      ...styles.calendarDay,
                      ...(day ? {} : styles.calendarDayEmpty),
                      ...(isToday ? styles.calendarDayToday : {}),
                    }}
                    onClick={() => day && setSelectedDate(record?.date || null)}
                  >
                    {day && (
                      <>
                        <div style={styles.dayNumber}>{day}</div>
                        {record && (
                          <div
                            style={{
                              ...styles.dayStatus,
                              backgroundColor: getStatusColor(record.status),
                            }}
                            title={getStatusLabel(record.status)}
                          ></div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div style={styles.calendarLegend}>
              {[
                { color: '#10b981', label: 'Present' },
                { color: '#f59e0b', label: 'Late' },
                { color: '#ef4444', label: 'Absent' },
                { color: '#6366f1', label: 'Leave' },
              ].map((item, idx) => (
                <div key={idx} style={styles.legendItem}>
                  <div style={{ ...styles.legendColor, backgroundColor: item.color }}></div>
                  <span style={styles.legendLabel}>{item.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <section style={styles.detailsSection}>
            <div style={styles.detailsHeader}>
              <h3 style={styles.detailsTitle}>Detailed Records</h3>
              <div style={styles.filterOptions}>
                <select style={styles.filterSelect}>
                  <option>All Records</option>
                  <option>Present</option>
                  <option>Late</option>
                  <option>Absent</option>
                </select>
              </div>
            </div>

            <div style={styles.detailsTable}>
              <div style={styles.tableHeader}>
                <div style={{ ...styles.col, ...styles.colDate }}>Date</div>
                <div style={{ ...styles.col, ...styles.colStatus }}>Status</div>
                <div style={{ ...styles.col, ...styles.colCheckin }}>Check In</div>
                <div style={{ ...styles.col, ...styles.colCheckout }}>Check Out</div>
                <div style={{ ...styles.col, ...styles.colDuration }}>Duration</div>
              </div>

              {records.map((record, idx) => (
                <div key={idx} style={styles.tableRow}>
                  <div style={{ ...styles.col, ...styles.colDate }}>
                    {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                  </div>
                  <div style={{ ...styles.col, ...styles.colStatus }}>
                    <span
                      style={{
                        ...styles.statusBadge,
                        backgroundColor: getStatusColor(record.status),
                      }}
                    >
                      {getStatusLabel(record.status)}
                    </span>
                  </div>
                  <div style={{ ...styles.col, ...styles.colCheckin }}>{record.checkIn || '-'}</div>
                  <div style={{ ...styles.col, ...styles.colCheckout }}>{record.checkOut || '-'}</div>
                  <div style={{ ...styles.col, ...styles.colDuration }}>
                    {record.duration ? `${record.duration.toFixed(1)}h` : '-'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    background: 'transparent',
    minHeight: '100vh',
    padding: '20px',
    fontFamily: 'Inter, "Segoe UI", sans-serif',
    color: '#FFFFFF',
    position: 'relative' as const,
    overflow: 'hidden',
  } as React.CSSProperties,

  // Header
  header: {
    background: 'linear-gradient(135deg, #d946ef 0%, #a855f7 50%, #7c3aed 100%)',
    borderRadius: '20px',
    padding: '50px 40px',
    marginBottom: '30px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 20px 40px rgba(217, 70, 239, 0.25)',
  } as React.CSSProperties,

  headerContent: {
    flex: 1,
  } as React.CSSProperties,

  headerTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#ffffff',
    margin: '0 0 8px 0',
  } as React.CSSProperties,

  headerSubtitle: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.8)',
    margin: 0,
  } as React.CSSProperties,

  headerIcon: {
    marginLeft: '40px',
  } as React.CSSProperties,

  // Quick Actions
  quickActions: {
    marginBottom: '30px',
  } as React.CSSProperties,

  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '20px',
  } as React.CSSProperties,

  actionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    background: 'rgba(30,16,53,0.85)',
    border: '1px solid #3D2060',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 20px rgba(123,63,228,0.3)',
    fontSize: '14px',
    color: '#FFFFFF',
  } as React.CSSProperties,

  actionButtonCompleted: {
    background: 'rgba(74,222,128,0.1)',
    borderColor: 'rgba(74,222,128,0.3)',
    opacity: 0.85,
  } as React.CSSProperties,

  actionIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: 'bold',
    flexShrink: 0,
  } as React.CSSProperties,

  actionTextContent: {
    flex: 1,
    textAlign: 'left',
  } as React.CSSProperties,

  actionLabel: {
    fontWeight: '600',
    color: '#FFFFFF',
    fontSize: '16px',
    marginBottom: '4px',
  } as React.CSSProperties,

  actionTime: {
    color: '#A090C0',
    fontSize: '13px',
  } as React.CSSProperties,

  checkmark: {
    fontSize: '24px',
    color: '#10b981',
    fontWeight: 'bold',
  } as React.CSSProperties,

  // Summary Stats
  summaryStats: {
    background: 'rgba(30,16,53,0.85)',
    border: '1px solid #3D2060',
    borderRadius: '16px',
    padding: '30px',
    marginBottom: '30px',
    boxShadow: '0 4px 20px rgba(123,63,228,0.3)',
  } as React.CSSProperties,

  statsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  } as React.CSSProperties,

  statsTitle: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#C970FF',
    margin: 0,
  } as React.CSSProperties,

  statsPeriod: {
    fontSize: '14px',
    color: '#A090C0',
    fontWeight: '500',
  } as React.CSSProperties,

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
  } as React.CSSProperties,

  statCard: {
    background: 'rgba(21,13,42,0.8)',
    border: '1px solid rgba(61,32,96,0.6)',
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
  } as React.CSSProperties,

  statIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  iconCircle: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    opacity: 0.2,
  } as React.CSSProperties,

  statContent: {
    flex: 1,
  } as React.CSSProperties,

  statValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#FFFFFF',
  } as React.CSSProperties,

  statLabel: {
    fontSize: '13px',
    color: '#A090C0',
    marginTop: '4px',
  } as React.CSSProperties,

  statBar: {
    width: '100%',
    height: '4px',
    backgroundColor: 'rgba(61,32,96,0.5)',
    borderRadius: '2px',
    marginTop: '8px',
    overflow: 'hidden',
  } as React.CSSProperties,

  barFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s ease',
  } as React.CSSProperties,

  // Alerts
  alertsSection: {
    background: 'rgba(224,192,48,0.08)',
    border: '1px solid rgba(224,192,48,0.3)',
    borderLeft: '4px solid #FBBF24',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '30px',
  } as React.CSSProperties,

  alertHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  } as React.CSSProperties,

  alertTitle: {
    fontSize: '16px',
    fontWeight: '700',
    color: '#FBBF24',
    margin: 0,
  } as React.CSSProperties,

  alertsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  } as React.CSSProperties,

  alertItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '12px',
    background: 'rgba(21,13,42,0.6)',
    border: '1px solid rgba(61,32,96,0.4)',
    borderRadius: '8px',
  } as React.CSSProperties,

  alertDate: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#A090C0',
    minWidth: '60px',
  } as React.CSSProperties,

  alertText: {
    flex: 1,
  } as React.CSSProperties,

  alertItemTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#FFFFFF',
  } as React.CSSProperties,

  alertDesc: {
    fontSize: '12px',
    color: '#8070A0',
    marginTop: '2px',
  } as React.CSSProperties,

  alertBadge: {
    backgroundColor: '#f59e0b',
    color: '#ffffff',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  // Tabs
  tabsContainer: {
    display: 'flex',
    gap: '12px',
    borderBottom: '2px solid rgba(255, 255, 255, 0.1)',
    marginBottom: '30px',
  } as React.CSSProperties,

  tabButton: {
    padding: '12px 20px',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  } as React.CSSProperties,

  tabButtonActive: {
    color: '#d946ef',
    borderBottom: '2px solid #d946ef',
    marginBottom: '-2px',
  } as React.CSSProperties,

  tabButtonInactive: {
    color: '#8070A0',
  } as React.CSSProperties,

  // Content
  tabsContent: {
    marginTop: '20px',
  } as React.CSSProperties,

  // Overview Section
  overviewSection: {
    background: 'rgba(30,16,53,0.85)',
    border: '1px solid #3D2060',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(123,63,228,0.3)',
  } as React.CSSProperties,

  recentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  } as React.CSSProperties,

  recentTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#C970FF',
    margin: 0,
  } as React.CSSProperties,

  viewAllBtn: {
    padding: '8px 16px',
    background: 'rgba(61,32,96,0.5)',
    border: '1px solid #3D2060',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
    color: '#A090C0',
    transition: 'all 0.3s ease',
  } as React.CSSProperties,

  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  } as React.CSSProperties,

  activityItem: {
    display: 'grid',
    gridTemplateColumns: '120px 100px 150px 80px',
    gap: '16px',
    alignItems: 'center',
    padding: '16px',
    background: 'rgba(21,13,42,0.8)',
    border: '1px solid rgba(61,32,96,0.4)',
    borderRadius: '10px',
    animation: 'slideIn 0.3s ease',
  } as React.CSSProperties,

  activityDate: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#A090C0',
  } as React.CSSProperties,

  activityStatus: {
    padding: '6px 12px',
    borderRadius: '20px',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: '600',
    textAlign: 'center',
  } as React.CSSProperties,

  activityTimes: {
    display: 'flex',
    gap: '20px',
  } as React.CSSProperties,

  timeItem: {
    display: 'flex',
    gap: '4px',
    fontSize: '13px',
  } as React.CSSProperties,

  timeLabel: {
    fontWeight: '600',
    color: '#8070A0',
  } as React.CSSProperties,

  timeValue: {
    color: '#FFFFFF',
  } as React.CSSProperties,

  activityDuration: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#C970FF',
  } as React.CSSProperties,

  // Calendar Section
  calendarSection: {
    background: 'rgba(30,16,53,0.85)',
    border: '1px solid #3D2060',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(123,63,228,0.3)',
  } as React.CSSProperties,

  calendarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  } as React.CSSProperties,

  calendarTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#C970FF',
    margin: 0,
  } as React.CSSProperties,

  navButton: {
    padding: '8px 16px',
    background: 'rgba(61,32,96,0.5)',
    border: '1px solid #3D2060',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: '600',
    color: '#A090C0',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s ease',
  } as React.CSSProperties,

  calendarWeekdays: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
    marginBottom: '12px',
  } as React.CSSProperties,

  weekday: {
    textAlign: 'center',
    fontWeight: '700',
    color: '#8070A0',
    fontSize: '13px',
    padding: '8px 0',
  } as React.CSSProperties,

  calendarDays: {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '8px',
    marginBottom: '20px',
  } as React.CSSProperties,

  calendarDay: {
    aspectRatio: '1',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(21,13,42,0.8)',
    border: '1px solid rgba(61,32,96,0.4)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  } as React.CSSProperties,

  calendarDayEmpty: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'default',
  } as React.CSSProperties,

  calendarDayToday: {
    background: 'linear-gradient(135deg, #E040A0, #7B3FE4)',
    border: '1px solid rgba(224,64,160,0.5)',
    color: '#ffffff',
  } as React.CSSProperties,

  dayNumber: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#FFFFFF',
  } as React.CSSProperties,

  dayStatus: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    marginTop: '4px',
  } as React.CSSProperties,

  calendarLegend: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '16px',
    paddingTop: '20px',
    borderTop: '1px solid rgba(61,32,96,0.5)',
  } as React.CSSProperties,

  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  } as React.CSSProperties,

  legendColor: {
    width: '12px',
    height: '12px',
    borderRadius: '3px',
  } as React.CSSProperties,

  legendLabel: {
    fontSize: '12px',
    color: '#A090C0',
    fontWeight: '500',
  } as React.CSSProperties,

  // Details Section
  detailsSection: {
    background: 'rgba(30,16,53,0.85)',
    border: '1px solid #3D2060',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(123,63,228,0.3)',
  } as React.CSSProperties,

  detailsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  } as React.CSSProperties,

  detailsTitle: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#C970FF',
    margin: 0,
  } as React.CSSProperties,

  filterOptions: {
    display: 'flex',
    gap: '12px',
  } as React.CSSProperties,

  filterSelect: {
    padding: '8px 12px',
    background: 'rgba(21,13,42,0.8)',
    border: '1px solid #3A2555',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#A090C0',
    cursor: 'pointer',
  } as React.CSSProperties,

  detailsTable: {
    borderTop: '1px solid rgba(61,32,96,0.5)',
  } as React.CSSProperties,

  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '100px 100px 100px 100px 100px',
    gap: '16px',
    padding: '12px 0',
    fontWeight: '700',
    color: '#8070A0',
    fontSize: '13px',
    borderBottom: '2px solid rgba(61,32,96,0.5)',
  } as React.CSSProperties,

  tableRow: {
    display: 'grid',
    gridTemplateColumns: '100px 100px 100px 100px 100px',
    gap: '16px',
    alignItems: 'center',
    padding: '16px 0',
    borderBottom: '1px solid rgba(61,32,96,0.3)',
    animation: 'slideIn 0.3s ease',
  } as React.CSSProperties,

  col: {
    fontSize: '13px',
    color: '#A090C0',
  } as React.CSSProperties,

  colDate: {} as React.CSSProperties,
  colStatus: {} as React.CSSProperties,
  colCheckin: {} as React.CSSProperties,
  colCheckout: {} as React.CSSProperties,
  colDuration: {} as React.CSSProperties,

  statusBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    color: '#ffffff',
    fontSize: '12px',
    fontWeight: '600',
    display: 'inline-block',
  } as React.CSSProperties,
};

export default Attendance;