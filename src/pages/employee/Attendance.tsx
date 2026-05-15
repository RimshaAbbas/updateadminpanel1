import React, { useState, useMemo, useEffect } from 'react';
import '../../styles/Employee/Attendance.css';
import { Clock, AlertCircle, TrendingUp, Calendar as CalendarIcon } from 'lucide-react';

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
    <div className="attendance-container">
      {/* Header */}
      <div className="attendance-header">
        <div className="header-content">
          <h1 className="header-title">Attendance Tracker</h1>
          <p className="header-subtitle">Monitor your daily attendance and work hours</p>
        </div>
        <div className="header-icon">
          <Clock size={40} />
        </div>
      </div>

      {/* Quick Actions - Check In/Out */}
      <section className="quick-actions">
        <div className="actions-grid">
          <button
            className={`action-button check-in ${checkedInToday ? 'completed' : ''}`}
            onClick={handleCheckIn}
            disabled={checkedInToday}
          >
            <div className="action-icon in">✓</div>
            <div className="action-text">
              <div className="action-label">Check In</div>
              <div className="action-time">{todayRecord?.checkIn || 'Not checked in'}</div>
            </div>
            {checkedInToday && <div className="checkmark">✓</div>}
          </button>

          <button
            className={`action-button check-out ${checkedOutToday ? 'completed' : ''}`}
            onClick={handleCheckOut}
            disabled={!checkedInToday || checkedOutToday}
          >
            <div className="action-icon out">✓</div>
            <div className="action-text">
              <div className="action-label">Check Out</div>
              <div className="action-time">{todayRecord?.checkOut || 'Not checked out'}</div>
            </div>
            {checkedOutToday && <div className="checkmark">✓</div>}
          </button>
        </div>
      </section>

      {/* Summary Stats */}
      <section className="summary-stats">
        <div className="stats-header">
          <h2>Monthly Overview</h2>
          <span className="stats-period">{monthName}</span>
        </div>
        <div className="stats-grid">
          <div className="stat-card present-card">
            <div className="stat-icon">
              <div className="icon-circle present"></div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{monthStats.present}</div>
              <div className="stat-label">Present</div>
            </div>
            <div className="stat-bar">
              <div className="bar-fill" style={{ width: `${(monthStats.present / 20) * 100}%` }}></div>
            </div>
          </div>

          <div className="stat-card late-card">
            <div className="stat-icon">
              <div className="icon-circle late"></div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{monthStats.late}</div>
              <div className="stat-label">Late</div>
            </div>
            <div className="stat-bar">
              <div className="bar-fill" style={{ width: `${(monthStats.late / 20) * 100}%` }}></div>
            </div>
          </div>

          <div className="stat-card absent-card">
            <div className="stat-icon">
              <div className="icon-circle absent"></div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{monthStats.absent}</div>
              <div className="stat-label">Absent</div>
            </div>
            <div className="stat-bar">
              <div className="bar-fill" style={{ width: `${(monthStats.absent / 20) * 100}%` }}></div>
            </div>
          </div>

          <div className="stat-card leave-card">
            <div className="stat-icon">
              <div className="icon-circle leave"></div>
            </div>
            <div className="stat-content">
              <div className="stat-value">{monthStats.leave}</div>
              <div className="stat-label">Leave</div>
            </div>
            <div className="stat-bar">
              <div className="bar-fill" style={{ width: `${(monthStats.leave / 20) * 100}%` }}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Alerts Section */}
      {monthStats.late > 0 && (
        <section className="alerts-section">
          <div className="alert-header">
            <AlertCircle size={20} />
            <h3>Late Arrivals This Month</h3>
          </div>
          <div className="alerts-list">
            {records
              .filter(r => r.status === 'late' && r.date.startsWith(currentMonth.getFullYear().toString()))
              .slice(0, 3)
              .map((record, idx) => (
                <div key={idx} className="alert-item">
                  <div className="alert-date">
                    {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="alert-text">
                    <div className="alert-title">Arrived at {record.checkIn}</div>
                    <div className="alert-desc">Expected at 09:00</div>
                  </div>
                  <div className="alert-badge">+{parseInt(record.checkIn!.split(':')[0]) - 9} min</div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* Tabs */}
      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Recent Activity
        </button>
        <button
          className={`tab-button ${activeTab === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveTab('calendar')}
        >
          <CalendarIcon size={16} />
          Calendar View
        </button>
        <button
          className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
          onClick={() => setActiveTab('details')}
        >
          Detailed Records
        </button>
      </div>

      {/* Content */}
      <div className="tabs-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <section className="overview-section">
            <div className="recent-header">
              <h3>Recent Activity</h3>
              <button className="view-all-btn">View All</button>
            </div>
            <div className="activity-list">
              {records.slice(0, 5).map((record, idx) => (
                <div key={idx} className="activity-item" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="activity-date">
                    {new Date(record.date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                  <div className="activity-status" style={{ backgroundColor: getStatusColor(record.status) }}>
                    {getStatusLabel(record.status)}
                  </div>
                  <div className="activity-times">
                    <div className="time-item">
                      <span className="time-label">In:</span>
                      <span className="time-value">{record.checkIn || '-'}</span>
                    </div>
                    <div className="time-item">
                      <span className="time-label">Out:</span>
                      <span className="time-value">{record.checkOut || '-'}</span>
                    </div>
                  </div>
                  <div className="activity-duration">
                    {record.duration ? `${record.duration.toFixed(1)}h` : '-'}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Calendar Tab */}
        {activeTab === 'calendar' && (
          <section className="calendar-section">
            <div className="calendar-header">
              <button className="nav-button" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))}>
                ← Previous
              </button>
              <h3>{monthName}</h3>
              <button className="nav-button" onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))}>
                Next →
              </button>
            </div>

            <div className="calendar-weekdays">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="weekday">{day}</div>
              ))}
            </div>

            <div className="calendar-days">
              {calendarDays.map((day, idx) => {
                const record = day ? getRecordForDay(day) : null;
                const isToday = day && `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` === today;

                return (
                  <div
                    key={idx}
                    className={`calendar-day ${!day ? 'empty' : ''} ${isToday ? 'today' : ''}`}
                    onClick={() => day && setSelectedDate(record?.date || null)}
                  >
                    {day && (
                      <>
                        <div className="day-number">{day}</div>
                        {record && (
                          <div
                            className="day-status"
                            style={{ backgroundColor: getStatusColor(record.status) }}
                            title={getStatusLabel(record.status)}
                          ></div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="calendar-legend">
              <div className="legend-item">
                <div className="legend-color present"></div>
                <span>Present</span>
              </div>
              <div className="legend-item">
                <div className="legend-color late"></div>
                <span>Late</span>
              </div>
              <div className="legend-item">
                <div className="legend-color absent"></div>
                <span>Absent</span>
              </div>
              <div className="legend-item">
                <div className="legend-color leave"></div>
                <span>Leave</span>
              </div>
            </div>
          </section>
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <section className="details-section">
            <div className="details-header">
              <h3>Detailed Records</h3>
              <div className="filter-options">
                <select className="filter-select">
                  <option>All Records</option>
                  <option>Present</option>
                  <option>Late</option>
                  <option>Absent</option>
                </select>
              </div>
            </div>

            <div className="details-table">
              <div className="table-header">
                <div className="col col-date">Date</div>
                <div className="col col-status">Status</div>
                <div className="col col-checkin">Check In</div>
                <div className="col col-checkout">Check Out</div>
                <div className="col col-duration">Duration</div>
              </div>

              {records.map((record, idx) => (
                <div key={idx} className="table-row" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="col col-date">
                    {new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                  </div>
                  <div className="col col-status">
                    <span className="status-badge" style={{ backgroundColor: getStatusColor(record.status) }}>
                      {getStatusLabel(record.status)}
                    </span>
                  </div>
                  <div className="col col-checkin">{record.checkIn || '-'}</div>
                  <div className="col col-checkout">{record.checkOut || '-'}</div>
                  <div className="col col-duration">{record.duration ? `${record.duration.toFixed(1)}h` : '-'}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Attendance;