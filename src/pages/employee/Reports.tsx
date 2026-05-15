import React, { useState, useMemo, useCallback, useRef } from 'react';
import '../../styles/Employee/Reports.css';

// Types and Interfaces
interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'half-day' | 'leave';
  checkInTime?: string;
  checkOutTime?: string;
}

interface ProjectHours {
  id: string;
  employeeId: string;
  employeeName: string;
  projectName: string;
  date: Date;
  hours: number;
  category: 'development' | 'design' | 'testing' | 'documentation' | 'meeting';
}

interface PerformanceMetric {
  id: string;
  employeeId: string;
  employeeName: string;
  metric: string;
  value: number;
  targetValue: number;
  period: string;
}

interface ReportFilter {
  startDate: Date;
  endDate: Date;
  selectedEmployees: string[];
  selectedDepartment: string;
  reportType: 'attendance' | 'performance' | 'hours' | 'productivity';
}

interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    borderWidth?: number;
    fill?: boolean;
    tension?: number;
  }[];
}

const Reports: React.FC = () => {
  // Sample Data
  const [attendance] = useState<AttendanceRecord[]>([
    { id: '1', employeeId: 'E001', employeeName: 'John Doe', date: new Date(2026, 4, 1), status: 'present', checkInTime: '09:00', checkOutTime: '18:00' },
    { id: '2', employeeId: 'E002', employeeName: 'Jane Smith', date: new Date(2026, 4, 1), status: 'present', checkInTime: '09:15', checkOutTime: '17:45' },
    { id: '3', employeeId: 'E001', employeeName: 'John Doe', date: new Date(2026, 4, 2), status: 'late', checkInTime: '09:30', checkOutTime: '18:00' },
    { id: '4', employeeId: 'E003', employeeName: 'Mike Johnson', date: new Date(2026, 4, 2), status: 'absent' },
    { id: '5', employeeId: 'E001', employeeName: 'John Doe', date: new Date(2026, 4, 3), status: 'present', checkInTime: '08:45', checkOutTime: '18:00' },
    { id: '6', employeeId: 'E002', employeeName: 'Jane Smith', date: new Date(2026, 4, 3), status: 'half-day', checkInTime: '09:00', checkOutTime: '13:00' },
    { id: '7', employeeId: 'E001', employeeName: 'John Doe', date: new Date(2026, 4, 4), status: 'present', checkInTime: '09:00', checkOutTime: '18:00' },
    { id: '8', employeeId: 'E002', employeeName: 'Jane Smith', date: new Date(2026, 4, 4), status: 'leave' },
    { id: '9', employeeId: 'E003', employeeName: 'Mike Johnson', date: new Date(2026, 4, 5), status: 'present', checkInTime: '09:00', checkOutTime: '17:30' },
    { id: '10', employeeId: 'E001', employeeName: 'John Doe', date: new Date(2026, 4, 5), status: 'present', checkInTime: '09:00', checkOutTime: '18:00' },
  ]);

  const [projectHours] = useState<ProjectHours[]>([
    { id: '1', employeeId: 'E001', employeeName: 'John Doe', projectName: 'Project Alpha', date: new Date(2026, 4, 1), hours: 6, category: 'development' },
    { id: '2', employeeId: 'E002', employeeName: 'Jane Smith', projectName: 'Project Beta', date: new Date(2026, 4, 1), hours: 5, category: 'design' },
    { id: '3', employeeId: 'E001', employeeName: 'John Doe', projectName: 'Project Alpha', date: new Date(2026, 4, 2), hours: 7, category: 'development' },
    { id: '4', employeeId: 'E003', employeeName: 'Mike Johnson', projectName: 'Project Gamma', date: new Date(2026, 4, 2), hours: 4, category: 'testing' },
    { id: '5', employeeId: 'E002', employeeName: 'Jane Smith', projectName: 'Project Beta', date: new Date(2026, 4, 3), hours: 6, category: 'design' },
    { id: '6', employeeId: 'E001', employeeName: 'John Doe', projectName: 'Project Alpha', date: new Date(2026, 4, 4), hours: 5, category: 'development' },
    { id: '7', employeeId: 'E003', employeeName: 'Mike Johnson', projectName: 'Project Gamma', date: new Date(2026, 4, 5), hours: 8, category: 'testing' },
    { id: '8', employeeId: 'E002', employeeName: 'Jane Smith', projectName: 'Project Beta', date: new Date(2026, 4, 5), hours: 4, category: 'documentation' },
  ]);

  const [performance] = useState<PerformanceMetric[]>([
    { id: '1', employeeId: 'E001', employeeName: 'John Doe', metric: 'Code Quality Score', value: 92, targetValue: 85, period: 'May 2026' },
    { id: '2', employeeId: 'E002', employeeName: 'Jane Smith', metric: 'Design Satisfaction', value: 95, targetValue: 90, period: 'May 2026' },
    { id: '3', employeeId: 'E003', employeeName: 'Mike Johnson', metric: 'Bug Resolution Rate', value: 88, targetValue: 80, period: 'May 2026' },
    { id: '4', employeeId: 'E001', employeeName: 'John Doe', metric: 'Project Delivery', value: 89, targetValue: 85, period: 'May 2026' },
  ]);

  // State Management
  const [filters, setFilters] = useState<ReportFilter>({
    startDate: new Date(2026, 3, 1),
    endDate: new Date(2026, 4, 31),
    selectedEmployees: [],
    selectedDepartment: 'all',
    reportType: 'attendance',
  });

  const [activeChart, setActiveChart] = useState<'attendance' | 'performance' | 'hours' | 'productivity'>('attendance');
  const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart');
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  // Get unique employees
  const employees = useMemo(() => {
    const allEmployees = [
      ...new Set([
        ...attendance.map(a => a.employeeName),
        ...projectHours.map(p => p.employeeName),
      ]),
    ];
    return allEmployees.sort();
  }, [attendance, projectHours]);

  // Filter data based on selected filters
  const filteredAttendance = useMemo(() => {
    return attendance.filter(record => {
      const recordDate = record.date;
      const inDateRange = recordDate >= filters.startDate && recordDate <= filters.endDate;
      const matchesEmployee = filters.selectedEmployees.length === 0 || filters.selectedEmployees.includes(record.employeeName);
      return inDateRange && matchesEmployee;
    });
  }, [attendance, filters]);

  const filteredProjectHours = useMemo(() => {
    return projectHours.filter(record => {
      const recordDate = record.date;
      const inDateRange = recordDate >= filters.startDate && recordDate <= filters.endDate;
      const matchesEmployee = filters.selectedEmployees.length === 0 || filters.selectedEmployees.includes(record.employeeName);
      return inDateRange && matchesEmployee;
    });
  }, [projectHours, filters]);

  const filteredPerformance = useMemo(() => {
    return performance.filter(record => {
      const matchesEmployee = filters.selectedEmployees.length === 0 || filters.selectedEmployees.includes(record.employeeName);
      return matchesEmployee;
    });
  }, [performance, filters]);

  // Calculate Statistics
  const attendanceStats = useMemo(() => {
    const total = filteredAttendance.length;
    const present = filteredAttendance.filter(a => a.status === 'present').length;
    const absent = filteredAttendance.filter(a => a.status === 'absent').length;
    const late = filteredAttendance.filter(a => a.status === 'late').length;
    const halfDay = filteredAttendance.filter(a => a.status === 'half-day').length;
    const leave = filteredAttendance.filter(a => a.status === 'leave').length;

    return {
      total,
      present,
      absent,
      late,
      halfDay,
      leave,
      presentPercentage: total > 0 ? ((present / total) * 100).toFixed(2) : '0.00',
      absentPercentage: total > 0 ? ((absent / total) * 100).toFixed(2) : '0.00',
    };
  }, [filteredAttendance]);

  const hoursStats = useMemo(() => {
    const totalHours = filteredProjectHours.reduce((sum, p) => sum + p.hours, 0);
    const avgHoursPerDay = filteredProjectHours.length > 0 ? (totalHours / filteredProjectHours.length).toFixed(2) : '0.00';
    const byCategory = {
      development: filteredProjectHours.filter(p => p.category === 'development').reduce((sum, p) => sum + p.hours, 0),
      design: filteredProjectHours.filter(p => p.category === 'design').reduce((sum, p) => sum + p.hours, 0),
      testing: filteredProjectHours.filter(p => p.category === 'testing').reduce((sum, p) => sum + p.hours, 0),
      documentation: filteredProjectHours.filter(p => p.category === 'documentation').reduce((sum, p) => sum + p.hours, 0),
      meeting: filteredProjectHours.filter(p => p.category === 'meeting').reduce((sum, p) => sum + p.hours, 0),
    };

    return { totalHours, avgHoursPerDay, byCategory };
  }, [filteredProjectHours]);

  // Chart Data Generators
  const generateAttendanceChart = useCallback((): ChartData => {
    const employeeNames = [...new Set(filteredAttendance.map(a => a.employeeName))];
    const statusTypes = ['present', 'absent', 'late', 'half-day', 'leave'] as const;
    const statusColors = {
      present: '#10b981',
      absent: '#ef4444',
      late: '#f59e0b',
      'half-day': '#8b5cf6',
      leave: '#3b82f6',
    };

    const datasets = statusTypes.map(status => ({
      label: status.charAt(0).toUpperCase() + status.slice(1),
      data: employeeNames.map(employee => {
        return filteredAttendance.filter(a => a.employeeName === employee && a.status === status).length;
      }),
      backgroundColor: statusColors[status],
    }));

    return {
      labels: employeeNames,
      datasets,
    };
  }, [filteredAttendance]);

  const generateProjectHoursChart = useCallback((): ChartData => {
    const categories = ['development', 'design', 'testing', 'documentation', 'meeting'] as const;
    const categoryColors = {
      development: '#6366f1',
      design: '#ec4899',
      testing: '#14b8a6',
      documentation: '#f59e0b',
      meeting: '#8b5cf6',
    };

    const dates = [...new Set(filteredProjectHours.map(p => p.date.toDateString()))].sort();

    const datasets = categories.map(category => ({
      label: category.charAt(0).toUpperCase() + category.slice(1),
      data: dates.map(date => {
        return filteredProjectHours
          .filter(p => p.date.toDateString() === date && p.category === category)
          .reduce((sum, p) => sum + p.hours, 0);
      }),
      backgroundColor: categoryColors[category],
    }));

    return {
      labels: dates.map(d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
      datasets,
    };
  }, [filteredProjectHours]);

  const generateProductivityChart = useCallback((): ChartData => {
    const employeeNames = [...new Set(filteredProjectHours.map(p => p.employeeName))];
    
    const hoursData = employeeNames.map(employee => {
      return filteredProjectHours
        .filter(p => p.employeeName === employee)
        .reduce((sum, p) => sum + p.hours, 0);
    });

    return {
      labels: employeeNames,
      datasets: [
        {
          label: 'Project Hours',
          data: hoursData,
          backgroundColor: '#3b82f6',
          borderColor: '#1e40af',
          borderWidth: 2,
          fill: false,
          tension: 0.4,
        },
      ],
    };
  }, [filteredProjectHours]);

  const generatePerformanceChart = useCallback((): ChartData => {
    const employeeMetrics = [...new Set(filteredPerformance.map(p => p.employeeName))];

    return {
      labels: employeeMetrics,
      datasets: [
        {
          label: 'Actual Performance',
          data: employeeMetrics.map(emp => {
            const avgPerf = filteredPerformance
              .filter(p => p.employeeName === emp)
              .reduce((sum, p) => sum + p.value, 0) / filteredPerformance.filter(p => p.employeeName === emp).length || 0;
            return parseFloat(avgPerf.toFixed(2));
          }),
          backgroundColor: '#10b981',
          borderColor: '#059669',
          borderWidth: 2,
        },
        {
          label: 'Target Performance',
          data: employeeMetrics.map(emp => {
            const avgTarget = filteredPerformance
              .filter(p => p.employeeName === emp)
              .reduce((sum, p) => sum + p.targetValue, 0) / filteredPerformance.filter(p => p.employeeName === emp).length || 0;
            return parseFloat(avgTarget.toFixed(2));
          }),
          backgroundColor: '#f59e0b',
          borderColor: '#d97706',
          borderWidth: 2,
        },
      ],
    };
  }, [filteredPerformance]);

  // Export Functions
  const exportToCSV = useCallback(() => {
    let csvContent = '';
    let filename = '';

    if (activeChart === 'attendance') {
      filename = 'attendance-report.csv';
      csvContent = 'Employee,Date,Status,Check-In,Check-Out\n';
      csvContent += filteredAttendance
        .map(a => `${a.employeeName},${a.date.toLocaleDateString()},${a.status},${a.checkInTime || '-'},${a.checkOutTime || '-'}`)
        .join('\n');
    } else if (activeChart === 'hours') {
      filename = 'project-hours-report.csv';
      csvContent = 'Employee,Project,Date,Category,Hours\n';
      csvContent += filteredProjectHours
        .map(p => `${p.employeeName},${p.projectName},${p.date.toLocaleDateString()},${p.category},${p.hours}`)
        .join('\n');
    } else if (activeChart === 'performance') {
      filename = 'performance-report.csv';
      csvContent = 'Employee,Metric,Value,Target,Period\n';
      csvContent += filteredPerformance
        .map(p => `${p.employeeName},${p.metric},${p.value},${p.targetValue},${p.period}`)
        .join('\n');
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  }, [activeChart, filteredAttendance, filteredProjectHours, filteredPerformance]);

  const exportToPDF = useCallback(() => {
    const content = document.querySelector('.report-content');
    if (!content) return;

    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Report Export</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f0f0f0; }
            h2 { color: #333; }
          </style>
        </head>
        <body>
          ${content.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  }, []);

  // Chart Rendering Component
  const ChartContainer = () => {
    const getChartData = () => {
      switch (activeChart) {
        case 'attendance':
          return generateAttendanceChart();
        case 'hours':
          return generateProjectHoursChart();
        case 'productivity':
          return generateProductivityChart();
        case 'performance':
          return generatePerformanceChart();
        default:
          return { labels: [], datasets: [] };
      }
    };

    const chartData = getChartData();

    return (
      <div className="chart-container">
        <div className="chart-visualization">
          <svg className="bar-chart" viewBox="0 0 600 300">
            {/* Y-Axis */}
            <line x1="50" y1="10" x2="50" y2="260" className="axis" />
            {/* X-Axis */}
            <line x1="50" y1="260" x2="580" y2="260" className="axis" />

            {/* Y-Axis Labels */}
            {[0, 25, 50, 75, 100].map((value, idx) => (
              <g key={`y-${idx}`}>
                <text x="40" y={265 - idx * 50} className="axis-label">
                  {value}
                </text>
                <line x1="45" y1={260 - idx * 50} x2="50" y2={260 - idx * 50} className="tick" />
              </g>
            ))}

            {/* Bars */}
            {chartData.datasets[0]?.data.map((value, idx) => {
              const barHeight = (Number(value) / 100) * 250;
              const barWidth = (530 / chartData.labels.length) * 0.6;
              const spacing = 530 / chartData.labels.length;
              const x = 60 + idx * spacing + (spacing - barWidth) / 2;

              return (
                <g key={`bar-${idx}`}>
                  <rect
                    x={x}
                    y={260 - barHeight}
                    width={barWidth}
                    height={barHeight}
                    className="bar"
                    style={{ fill: chartData.datasets[0].backgroundColor }}
                  />
                  <text
                    x={x + barWidth / 2}
                    y="280"
                    textAnchor="middle"
                    className="bar-label"
                  >
                    {chartData.labels[idx]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    );
  };

  // Table View Component
  const TableView = () => {
    if (activeChart === 'attendance') {
      return (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Status</th>
                <th>Check-In</th>
                <th>Check-Out</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendance.map(record => (
                <tr key={record.id} className={`status-${record.status}`}>
                  <td>{record.employeeName}</td>
                  <td>{record.date.toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${record.status}`}>{record.status}</span>
                  </td>
                  <td>{record.checkInTime || '-'}</td>
                  <td>{record.checkOutTime || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else if (activeChart === 'hours') {
      return (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Project</th>
                <th>Date</th>
                <th>Category</th>
                <th>Hours</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjectHours.map(record => (
                <tr key={record.id}>
                  <td>{record.employeeName}</td>
                  <td>{record.projectName}</td>
                  <td>{record.date.toLocaleDateString()}</td>
                  <td>
                    <span className={`category-badge ${record.category}`}>{record.category}</span>
                  </td>
                  <td className="hours-cell">{record.hours}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    } else if (activeChart === 'performance') {
      return (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Metric</th>
                <th>Value</th>
                <th>Target</th>
                <th>Status</th>
                <th>Period</th>
              </tr>
            </thead>
            <tbody>
              {filteredPerformance.map(record => (
                <tr key={record.id}>
                  <td>{record.employeeName}</td>
                  <td>{record.metric}</td>
                  <td className="metric-value">{record.value}</td>
                  <td>{record.targetValue}</td>
                  <td>
                    <span className={`performance-badge ${record.value >= record.targetValue ? 'exceeds' : 'below'}`}>
                      {record.value >= record.targetValue ? '✓ Exceeds' : '✗ Below'}
                    </span>
                  </td>
                  <td>{record.period}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="reports-module">
      {/* Header */}
      <header className="reports-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Reports & Analytics</h1>
            <p className="header-subtitle">Performance, attendance, and productivity insights</p>
          </div>
          <div className="export-buttons">
            <button className="export-btn csv-btn" onClick={exportToCSV}>
              📥 Export CSV
            </button>
            <button className="export-btn pdf-btn" onClick={exportToPDF}>
              📄 Export PDF
            </button>
          </div>
        </div>
      </header>

      {/* Filter Section */}
      <section className="filter-section">
        <div className="filter-group">
          <label className="filter-label">Date Range</label>
          <div className="date-inputs">
            <input
              type="date"
              value={filters.startDate.toISOString().split('T')[0]}
              onChange={e => setFilters({ ...filters, startDate: new Date(e.target.value) })}
              className="date-input"
            />
            <span className="date-separator">to</span>
            <input
              type="date"
              value={filters.endDate.toISOString().split('T')[0]}
              onChange={e => setFilters({ ...filters, endDate: new Date(e.target.value) })}
              className="date-input"
            />
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Employees</label>
          <div className="employee-selector">
            {employees.map(emp => (
              <label key={emp} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={filters.selectedEmployees.includes(emp)}
                  onChange={e => {
                    if (e.target.checked) {
                      setFilters({
                        ...filters,
                        selectedEmployees: [...filters.selectedEmployees, emp],
                      });
                    } else {
                      setFilters({
                        ...filters,
                        selectedEmployees: filters.selectedEmployees.filter(e => e !== emp),
                      });
                    }
                  }}
                />
                <span>{emp}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Report Type Selector */}
      <section className="report-selector">
        <button
          className={`report-btn ${activeChart === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveChart('attendance')}
        >
          <span className="report-icon">📊</span>
          Attendance Report
        </button>
        <button
          className={`report-btn ${activeChart === 'performance' ? 'active' : ''}`}
          onClick={() => setActiveChart('performance')}
        >
          <span className="report-icon">📈</span>
          Performance Chart
        </button>
        <button
          className={`report-btn ${activeChart === 'hours' ? 'active' : ''}`}
          onClick={() => setActiveChart('hours')}
        >
          <span className="report-icon">⏱️</span>
          Project Hours
        </button>
        <button
          className={`report-btn ${activeChart === 'productivity' ? 'active' : ''}`}
          onClick={() => setActiveChart('productivity')}
        >
          <span className="report-icon">🚀</span>
          Productivity
        </button>
      </section>

      {/* View Mode Toggle */}
      <section className="view-toggle">
        <button
          className={`toggle-btn ${viewMode === 'chart' ? 'active' : ''}`}
          onClick={() => setViewMode('chart')}
        >
          📈 Chart View
        </button>
        <button
          className={`toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
          onClick={() => setViewMode('table')}
        >
          📋 Table View
        </button>
      </section>

      {/* Report Content */}
      <section className="report-content">
        {/* Statistics Cards */}
        {activeChart === 'attendance' && (
          <div className="statistics-grid">
            <div className="stat-card total">
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <h3>Total Records</h3>
                <p className="stat-value">{attendanceStats.total}</p>
              </div>
            </div>
            <div className="stat-card present">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <h3>Present</h3>
                <p className="stat-value">{attendanceStats.present}</p>
                <p className="stat-percentage">{attendanceStats.presentPercentage}%</p>
              </div>
            </div>
            <div className="stat-card absent">
              <div className="stat-icon">❌</div>
              <div className="stat-info">
                <h3>Absent</h3>
                <p className="stat-value">{attendanceStats.absent}</p>
                <p className="stat-percentage">{attendanceStats.absentPercentage}%</p>
              </div>
            </div>
            <div className="stat-card late">
              <div className="stat-icon">⏱️</div>
              <div className="stat-info">
                <h3>Late Arrivals</h3>
                <p className="stat-value">{attendanceStats.late}</p>
              </div>
            </div>
            <div className="stat-card half-day">
              <div className="stat-icon">🕐</div>
              <div className="stat-info">
                <h3>Half Days</h3>
                <p className="stat-value">{attendanceStats.halfDay}</p>
              </div>
            </div>
            <div className="stat-card leave">
              <div className="stat-icon">🏖️</div>
              <div className="stat-info">
                <h3>On Leave</h3>
                <p className="stat-value">{attendanceStats.leave}</p>
              </div>
            </div>
          </div>
        )}

        {activeChart === 'hours' && (
          <div className="statistics-grid">
            <div className="stat-card hours-total">
              <div className="stat-icon">⏱️</div>
              <div className="stat-info">
                <h3>Total Hours</h3>
                <p className="stat-value">{hoursStats.totalHours}h</p>
              </div>
            </div>
            <div className="stat-card hours-avg">
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <h3>Avg Hours/Day</h3>
                <p className="stat-value">{hoursStats.avgHoursPerDay}h</p>
              </div>
            </div>
            <div className="stat-card hours-dev">
              <div className="stat-icon">💻</div>
              <div className="stat-info">
                <h3>Development</h3>
                <p className="stat-value">{hoursStats.byCategory.development}h</p>
              </div>
            </div>
            <div className="stat-card hours-design">
              <div className="stat-icon">🎨</div>
              <div className="stat-info">
                <h3>Design</h3>
                <p className="stat-value">{hoursStats.byCategory.design}h</p>
              </div>
            </div>
            <div className="stat-card hours-test">
              <div className="stat-icon">🧪</div>
              <div className="stat-info">
                <h3>Testing</h3>
                <p className="stat-value">{hoursStats.byCategory.testing}h</p>
              </div>
            </div>
            <div className="stat-card hours-docs">
              <div className="stat-icon">📝</div>
              <div className="stat-info">
                <h3>Documentation</h3>
                <p className="stat-value">{hoursStats.byCategory.documentation}h</p>
              </div>
            </div>
          </div>
        )}

        {/* Chart or Table */}
        {viewMode === 'chart' ? <ChartContainer /> : <TableView />}
      </section>

      {/* Footer with metadata */}
      <footer className="report-footer">
        <p>Report generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</p>
      </footer>
    </div>
  );
};

export default Reports;