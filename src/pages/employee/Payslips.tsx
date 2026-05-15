import React, { useState, useMemo, useCallback, useRef } from 'react';
import '../../styles/Employee/Payslips.css';

// ── Types ─────────────────────────────────────────────────────
interface Employee {
  id: string;
  name: string;
  designation: string;
  department: string;
  employeeCode: string;
  joiningDate: string;
  bankAccount: string;
  panNumber: string;
  pfNumber: string;
}

interface Earning {
  label: string;
  amount: number;
  type: 'fixed' | 'variable' | 'bonus';
}

interface Deduction {
  label: string;
  amount: number;
  type: 'tax' | 'statutory' | 'other';
}

interface Payslip {
  id: string;
  employeeId: string;
  month: string; // "YYYY-MM"
  monthLabel: string;
  workingDays: number;
  presentDays: number;
  leaveDays: number;
  earnings: Earning[];
  deductions: Deduction[];
  status: 'paid' | 'pending' | 'processing';
  paidOn?: string;
}

// ── Sample Data ───────────────────────────────────────────────
const EMPLOYEES: Employee[] = [
  {
    id: 'E001',
    name: 'John Doe',
    designation: 'Senior Software Engineer',
    department: 'Engineering',
    employeeCode: 'EMP-2021-001',
    joiningDate: '15 Mar 2021',
    bankAccount: 'XXXX XXXX 4821',
    panNumber: 'ABCDE1234F',
    pfNumber: 'PF/2021/001234',
  },
  {
    id: 'E002',
    name: 'Jane Smith',
    designation: 'Lead UI/UX Designer',
    department: 'Design',
    employeeCode: 'EMP-2022-002',
    joiningDate: '01 Jun 2022',
    bankAccount: 'XXXX XXXX 7755',
    panNumber: 'FGHIJ5678K',
    pfNumber: 'PF/2022/005678',
  },
  {
    id: 'E003',
    name: 'Mike Johnson',
    designation: 'QA Engineer',
    department: 'Quality Assurance',
    employeeCode: 'EMP-2020-003',
    joiningDate: '10 Jan 2020',
    bankAccount: 'XXXX XXXX 3309',
    panNumber: 'KLMNO9012P',
    pfNumber: 'PF/2020/009012',
  },
];

const PAYSLIPS: Payslip[] = [
  // John Doe – 6 months
  {
    id: 'PS-E001-2026-05', employeeId: 'E001', month: '2026-05', monthLabel: 'May 2026',
    workingDays: 22, presentDays: 21, leaveDays: 1, status: 'paid', paidOn: '30 May 2026',
    earnings: [
      { label: 'Basic Salary', amount: 85000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 34000, type: 'fixed' },
      { label: 'Transport Allowance', amount: 8000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 12000, type: 'fixed' },
      { label: 'Performance Bonus', amount: 15000, type: 'bonus' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 18500, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 10200, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1250, type: 'statutory' },
      { label: 'Leave Deduction', amount: 3864, type: 'other' },
    ],
  },
  {
    id: 'PS-E001-2026-04', employeeId: 'E001', month: '2026-04', monthLabel: 'April 2026',
    workingDays: 22, presentDays: 22, leaveDays: 0, status: 'paid', paidOn: '30 Apr 2026',
    earnings: [
      { label: 'Basic Salary', amount: 85000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 34000, type: 'fixed' },
      { label: 'Transport Allowance', amount: 8000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 12000, type: 'fixed' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 18500, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 10200, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1250, type: 'statutory' },
    ],
  },
  {
    id: 'PS-E001-2026-03', employeeId: 'E001', month: '2026-03', monthLabel: 'March 2026',
    workingDays: 21, presentDays: 20, leaveDays: 1, status: 'paid', paidOn: '31 Mar 2026',
    earnings: [
      { label: 'Basic Salary', amount: 85000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 34000, type: 'fixed' },
      { label: 'Transport Allowance', amount: 8000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 12000, type: 'fixed' },
      { label: 'Annual Bonus', amount: 42500, type: 'bonus' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 22000, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 10200, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1250, type: 'statutory' },
      { label: 'Leave Deduction', amount: 4048, type: 'other' },
    ],
  },
  {
    id: 'PS-E001-2026-02', employeeId: 'E001', month: '2026-02', monthLabel: 'February 2026',
    workingDays: 20, presentDays: 20, leaveDays: 0, status: 'paid', paidOn: '28 Feb 2026',
    earnings: [
      { label: 'Basic Salary', amount: 85000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 34000, type: 'fixed' },
      { label: 'Transport Allowance', amount: 8000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 12000, type: 'fixed' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 18500, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 10200, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1250, type: 'statutory' },
    ],
  },
  {
    id: 'PS-E001-2026-01', employeeId: 'E001', month: '2026-01', monthLabel: 'January 2026',
    workingDays: 23, presentDays: 23, leaveDays: 0, status: 'paid', paidOn: '31 Jan 2026',
    earnings: [
      { label: 'Basic Salary', amount: 85000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 34000, type: 'fixed' },
      { label: 'Transport Allowance', amount: 8000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 12000, type: 'fixed' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 18500, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 10200, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1250, type: 'statutory' },
    ],
  },
  {
    id: 'PS-E001-2025-12', employeeId: 'E001', month: '2025-12', monthLabel: 'December 2025',
    workingDays: 21, presentDays: 19, leaveDays: 2, status: 'paid', paidOn: '31 Dec 2025',
    earnings: [
      { label: 'Basic Salary', amount: 82000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 32800, type: 'fixed' },
      { label: 'Transport Allowance', amount: 8000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 11000, type: 'fixed' },
      { label: 'Year-End Bonus', amount: 25000, type: 'bonus' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 19000, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 9840, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1200, type: 'statutory' },
      { label: 'Leave Deduction', amount: 7810, type: 'other' },
    ],
  },
  // Jane Smith – 3 months
  {
    id: 'PS-E002-2026-05', employeeId: 'E002', month: '2026-05', monthLabel: 'May 2026',
    workingDays: 22, presentDays: 22, leaveDays: 0, status: 'paid', paidOn: '30 May 2026',
    earnings: [
      { label: 'Basic Salary', amount: 72000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 28800, type: 'fixed' },
      { label: 'Transport Allowance', amount: 6000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 9000, type: 'fixed' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 14400, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 8640, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1050, type: 'statutory' },
    ],
  },
  {
    id: 'PS-E002-2026-04', employeeId: 'E002', month: '2026-04', monthLabel: 'April 2026',
    workingDays: 22, presentDays: 21, leaveDays: 1, status: 'paid', paidOn: '30 Apr 2026',
    earnings: [
      { label: 'Basic Salary', amount: 72000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 28800, type: 'fixed' },
      { label: 'Transport Allowance', amount: 6000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 9000, type: 'fixed' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 14400, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 8640, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1050, type: 'statutory' },
      { label: 'Leave Deduction', amount: 3272, type: 'other' },
    ],
  },
  {
    id: 'PS-E002-2026-03', employeeId: 'E002', month: '2026-03', monthLabel: 'March 2026',
    workingDays: 21, presentDays: 21, leaveDays: 0, status: 'paid', paidOn: '31 Mar 2026',
    earnings: [
      { label: 'Basic Salary', amount: 72000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 28800, type: 'fixed' },
      { label: 'Transport Allowance', amount: 6000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 5000, type: 'fixed' },
      { label: 'Special Allowance', amount: 9000, type: 'fixed' },
      { label: 'Annual Bonus', amount: 36000, type: 'bonus' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 17500, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 8640, type: 'statutory' },
      { label: 'ESI Contribution', amount: 1050, type: 'statutory' },
    ],
  },
  // Mike Johnson
  {
    id: 'PS-E003-2026-05', employeeId: 'E003', month: '2026-05', monthLabel: 'May 2026',
    workingDays: 22, presentDays: 20, leaveDays: 2, status: 'processing',
    earnings: [
      { label: 'Basic Salary', amount: 65000, type: 'fixed' },
      { label: 'House Rent Allowance', amount: 26000, type: 'fixed' },
      { label: 'Transport Allowance', amount: 5000, type: 'fixed' },
      { label: 'Medical Allowance', amount: 4000, type: 'fixed' },
      { label: 'Special Allowance', amount: 7500, type: 'fixed' },
    ],
    deductions: [
      { label: 'Income Tax (TDS)', amount: 11800, type: 'tax' },
      { label: 'Professional Tax', amount: 200, type: 'tax' },
      { label: 'Provident Fund (12%)', amount: 7800, type: 'statutory' },
      { label: 'ESI Contribution', amount: 950, type: 'statutory' },
      { label: 'Leave Deduction', amount: 5909, type: 'other' },
    ],
  },
];

// ── Helpers ───────────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

const calcTotals = (payslip: Payslip) => {
  const grossEarnings = payslip.earnings.reduce((s, e) => s + e.amount, 0);
  const totalDeductions = payslip.deductions.reduce((s, d) => s + d.amount, 0);
  const netSalary = grossEarnings - totalDeductions;
  const totalTax = payslip.deductions.filter(d => d.type === 'tax').reduce((s, d) => s + d.amount, 0);
  const totalStatutory = payslip.deductions.filter(d => d.type === 'statutory').reduce((s, d) => s + d.amount, 0);
  return { grossEarnings, totalDeductions, netSalary, totalTax, totalStatutory };
};

// ── PDF Print ─────────────────────────────────────────────────
const printPayslip = (employee: Employee, payslip: Payslip) => {
  const { grossEarnings, totalDeductions, netSalary } = calcTotals(payslip);
  const attendance = Math.round((payslip.presentDays / payslip.workingDays) * 100);

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8"/>
<title>Payslip – ${employee.name} – ${payslip.monthLabel}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #1a202c; background: #fff; padding: 32px; }
  .slip { max-width: 800px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
  .slip-header { background: linear-gradient(135deg, #0b0e14 0%, #1a2744 100%); color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: flex-start; }
  .company-name { font-size: 20px; font-weight: 700; letter-spacing: -0.5px; }
  .company-sub { font-size: 11px; color: rgba(255,255,255,0.55); margin-top: 3px; }
  .slip-tag { background: rgba(99,179,237,0.2); color: #63b3ed; border: 1px solid rgba(99,179,237,0.35); border-radius: 4px; padding: 4px 12px; font-size: 11px; font-weight: 600; letter-spacing: 1px; }
  .month-title { font-size: 15px; font-weight: 600; color: rgba(255,255,255,0.85); margin-top: 6px; }
  .employee-bar { background: #f7fafc; border-bottom: 1px solid #e2e8f0; padding: 18px 32px; display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
  .emp-field label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #718096; display: block; margin-bottom: 3px; }
  .emp-field span { font-size: 13px; font-weight: 600; color: #1a202c; }
  .body { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
  .col { padding: 24px 32px; }
  .col:first-child { border-right: 1px solid #e2e8f0; }
  .col-title { font-size: 11px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; color: #4a5568; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 2px solid #e2e8f0; }
  .earning-title { color: #2d7d4a; border-bottom-color: #c6f6d5; }
  .deduction-title { color: #c53030; border-bottom-color: #fed7d7; }
  .line { display: flex; justify-content: space-between; padding: 6px 0; font-size: 12.5px; border-bottom: 1px dashed #edf2f7; }
  .line:last-child { border: none; }
  .line .lbl { color: #4a5568; }
  .line .amt { font-weight: 600; color: #1a202c; font-variant-numeric: tabular-nums; }
  .badge { font-size: 9px; padding: 1px 5px; border-radius: 3px; margin-left: 4px; vertical-align: middle; }
  .bonus { background: #fffbeb; color: #b7791f; }
  .tax { background: #fff5f5; color: #c53030; }
  .statutory { background: #ebf8ff; color: #2b6cb0; }
  .totals { background: #f7fafc; border-top: 1px solid #e2e8f0; padding: 16px 32px; display: grid; grid-template-columns: 1fr 1fr 1.4fr; gap: 0; }
  .total-cell { padding: 0 20px; }
  .total-cell:first-child { padding-left: 0; }
  .total-cell + .total-cell { border-left: 1px solid #e2e8f0; }
  .total-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.8px; color: #718096; margin-bottom: 4px; }
  .total-val { font-size: 18px; font-weight: 700; }
  .gross-val { color: #276749; }
  .deduct-val { color: #c53030; }
  .net-val { color: #1a365d; font-size: 22px; }
  .attendance-bar { background: #ebf8ff; border-top: 1px solid #bee3f8; padding: 12px 32px; display: flex; gap: 24px; align-items: center; }
  .att-item { font-size: 12px; color: #2b6cb0; }
  .att-item strong { font-weight: 700; }
  .footer { background: #1a202c; color: rgba(255,255,255,0.4); text-align: center; padding: 12px; font-size: 10px; letter-spacing: 0.5px; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
<div class="slip">
  <div class="slip-header">
    <div>
      <div class="company-name">Acme Corp Technologies</div>
      <div class="company-sub">123 Business Park, Tech City · HR@acmecorp.com</div>
    </div>
    <div style="text-align:right">
      <div class="slip-tag">PAYSLIP</div>
      <div class="month-title">${payslip.monthLabel}</div>
    </div>
  </div>

  <div class="employee-bar">
    <div class="emp-field"><label>Employee Name</label><span>${employee.name}</span></div>
    <div class="emp-field"><label>Employee Code</label><span>${employee.employeeCode}</span></div>
    <div class="emp-field"><label>Designation</label><span>${employee.designation}</span></div>
    <div class="emp-field"><label>Department</label><span>${employee.department}</span></div>
    <div class="emp-field"><label>Bank Account</label><span>${employee.bankAccount}</span></div>
    <div class="emp-field"><label>PAN Number</label><span>${employee.panNumber}</span></div>
    <div class="emp-field"><label>PF Number</label><span>${employee.pfNumber}</span></div>
    <div class="emp-field"><label>Joining Date</label><span>${employee.joiningDate}</span></div>
  </div>

  <div class="body">
    <div class="col">
      <div class="col-title earning-title">Earnings</div>
      ${payslip.earnings.map(e => `
        <div class="line">
          <span class="lbl">${e.label}${e.type === 'bonus' ? '<span class="badge bonus">BONUS</span>' : ''}</span>
          <span class="amt">${fmt(e.amount)}</span>
        </div>`).join('')}
    </div>
    <div class="col">
      <div class="col-title deduction-title">Deductions</div>
      ${payslip.deductions.map(d => `
        <div class="line">
          <span class="lbl">${d.label}${d.type === 'tax' ? '<span class="badge tax">TAX</span>' : d.type === 'statutory' ? '<span class="badge statutory">STAT</span>' : ''}</span>
          <span class="amt">${fmt(d.amount)}</span>
        </div>`).join('')}
    </div>
  </div>

  <div class="attendance-bar">
    <div class="att-item">📅 Working Days: <strong>${payslip.workingDays}</strong></div>
    <div class="att-item">✅ Present: <strong>${payslip.presentDays}</strong></div>
    <div class="att-item">🏖️ Leave: <strong>${payslip.leaveDays}</strong></div>
    <div class="att-item">📊 Attendance: <strong>${attendance}%</strong></div>
    ${payslip.paidOn ? `<div class="att-item">💳 Paid On: <strong>${payslip.paidOn}</strong></div>` : ''}
  </div>

  <div class="totals">
    <div class="total-cell">
      <div class="total-label">Gross Earnings</div>
      <div class="total-val gross-val">${fmt(grossEarnings)}</div>
    </div>
    <div class="total-cell">
      <div class="total-label">Total Deductions</div>
      <div class="total-val deduct-val">${fmt(totalDeductions)}</div>
    </div>
    <div class="total-cell">
      <div class="total-label">Net Take-Home Salary</div>
      <div class="total-val net-val">${fmt(netSalary)}</div>
    </div>
  </div>

  <div class="footer">This is a computer-generated payslip and does not require a signature. · Confidential</div>
</div>
<script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  win.document.write(html);
  win.document.close();
};

// ── Component ─────────────────────────────────────────────────
const Payslips: React.FC = () => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('E001');
  const [selectedPayslip, setSelectedPayslip] = useState<Payslip | null>(null);
  const [searchMonth, setSearchMonth] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'breakdown' | 'tax' | 'ytd'>('breakdown');
  const slipRef = useRef<HTMLDivElement>(null);

  const employee = useMemo(
    () => EMPLOYEES.find(e => e.id === selectedEmployeeId)!,
    [selectedEmployeeId]
  );

  const employeePayslips = useMemo(() => {
    return PAYSLIPS
      .filter(p => p.employeeId === selectedEmployeeId)
      .filter(p => !searchMonth || p.monthLabel.toLowerCase().includes(searchMonth.toLowerCase()))
      .sort((a, b) => b.month.localeCompare(a.month));
  }, [selectedEmployeeId, searchMonth]);

  // Auto-select latest when employee changes
  React.useEffect(() => {
    setSelectedPayslip(employeePayslips[0] ?? null);
    setSearchMonth('');
  }, [selectedEmployeeId]);

  const totals = useMemo(() => selectedPayslip ? calcTotals(selectedPayslip) : null, [selectedPayslip]);

  // YTD aggregation
  const ytd = useMemo(() => {
    const slips = PAYSLIPS.filter(p => p.employeeId === selectedEmployeeId && p.month.startsWith('2026'));
    const gross = slips.reduce((s, p) => s + p.earnings.reduce((x, e) => x + e.amount, 0), 0);
    const deductions = slips.reduce((s, p) => s + p.deductions.reduce((x, d) => x + d.amount, 0), 0);
    const tax = slips.reduce((s, p) => s + p.deductions.filter(d => d.type === 'tax').reduce((x, d) => x + d.amount, 0), 0);
    const pf = slips.reduce((s, p) => s + p.deductions.filter(d => d.label.includes('Provident')).reduce((x, d) => x + d.amount, 0), 0);
    const bonuses = slips.reduce((s, p) => s + p.earnings.filter(e => e.type === 'bonus').reduce((x, e) => x + e.amount, 0), 0);
    return { gross, net: gross - deductions, tax, pf, bonuses, months: slips.length };
  }, [selectedEmployeeId]);

  const handleEmployeeChange = useCallback((id: string) => {
    setSelectedEmployeeId(id);
    setSelectedPayslip(null);
  }, []);

  return (
    <div className="payslips-module">
      {/* ── Header ── */}
      <header className="ps-header">
        <div className="ps-header-inner">
          <div className="ps-title-group">
            <span className="ps-eyebrow">HR Portal</span>
            <h1 className="ps-title">Payslips</h1>
            <p className="ps-subtitle">Monthly salary statements & tax records</p>
          </div>
          <div className="ps-employee-switcher">
            {EMPLOYEES.map(emp => (
              <button
                key={emp.id}
                className={`emp-pill ${selectedEmployeeId === emp.id ? 'active' : ''}`}
                onClick={() => handleEmployeeChange(emp.id)}
              >
                <span className="emp-avatar">{emp.name.charAt(0)}</span>
                <span className="emp-pill-name">{emp.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="ps-layout">
        {/* ── Left Sidebar: Slip List ── */}
        <aside className="ps-sidebar">
          <div className="ps-sidebar-header">
            <h2>Salary Slips</h2>
            <input
              className="ps-search"
              type="text"
              placeholder="Search month…"
              value={searchMonth}
              onChange={e => setSearchMonth(e.target.value)}
            />
          </div>
          <div className="ps-slip-list">
            {employeePayslips.length === 0 && (
              <div className="ps-empty">No payslips found</div>
            )}
            {employeePayslips.map(slip => {
              const t = calcTotals(slip);
              const isSelected = selectedPayslip?.id === slip.id;
              return (
                <button
                  key={slip.id}
                  className={`ps-slip-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedPayslip(slip)}
                >
                  <div className="ps-slip-left">
                    <span className="ps-slip-month">{slip.monthLabel}</span>
                    <span className="ps-slip-days">{slip.presentDays}/{slip.workingDays} days worked</span>
                  </div>
                  <div className="ps-slip-right">
                    <span className="ps-slip-net">{fmt(t.netSalary)}</span>
                    <span className={`ps-slip-status ${slip.status}`}>{slip.status}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Main Panel ── */}
        <main className="ps-main">
          {!selectedPayslip || !totals ? (
            <div className="ps-placeholder">
              <div className="ps-placeholder-icon">📋</div>
              <p>Select a payslip to view details</p>
            </div>
          ) : (
            <div className="ps-detail" ref={slipRef}>
              {/* ── Slip Header ── */}
              <div className="ps-detail-header">
                <div className="ps-detail-meta">
                  <h2 className="ps-detail-month">{selectedPayslip.monthLabel}</h2>
                  <div className="ps-detail-meta-row">
                    <span className="ps-meta-chip">{employee.designation}</span>
                    <span className="ps-meta-chip">{employee.department}</span>
                    <span className="ps-meta-chip">{employee.employeeCode}</span>
                  </div>
                </div>
                <div className="ps-detail-actions">
                  <span className={`ps-status-badge ${selectedPayslip.status}`}>
                    {selectedPayslip.status === 'paid' ? '✓ Paid' : selectedPayslip.status === 'processing' ? '⟳ Processing' : '○ Pending'}
                  </span>
                  <button
                    className="ps-download-btn"
                    onClick={() => printPayslip(employee, selectedPayslip)}
                  >
                    <span>⬇</span> Download PDF
                  </button>
                </div>
              </div>

              {/* ── Net Salary Hero ── */}
              <div className="ps-net-hero">
                <div className="ps-net-item gross">
                  <span className="ps-net-label">Gross Earnings</span>
                  <span className="ps-net-value">{fmt(totals.grossEarnings)}</span>
                </div>
                <div className="ps-net-divider">−</div>
                <div className="ps-net-item deduct">
                  <span className="ps-net-label">Total Deductions</span>
                  <span className="ps-net-value">{fmt(totals.totalDeductions)}</span>
                </div>
                <div className="ps-net-divider">=</div>
                <div className="ps-net-item net">
                  <span className="ps-net-label">Net Take-Home</span>
                  <span className="ps-net-value highlight">{fmt(totals.netSalary)}</span>
                </div>
              </div>

              {/* ── Attendance Strip ── */}
              <div className="ps-attendance">
                {[
                  { label: 'Working Days', value: selectedPayslip.workingDays, icon: '📅' },
                  { label: 'Days Present', value: selectedPayslip.presentDays, icon: '✅' },
                  { label: 'Leave Taken', value: selectedPayslip.leaveDays, icon: '🏖️' },
                  { label: 'Attendance', value: `${Math.round((selectedPayslip.presentDays / selectedPayslip.workingDays) * 100)}%`, icon: '📊' },
                  ...(selectedPayslip.paidOn ? [{ label: 'Paid On', value: selectedPayslip.paidOn, icon: '💳' }] : []),
                ].map((item, i) => (
                  <div key={i} className="ps-att-item">
                    <span className="ps-att-icon">{item.icon}</span>
                    <span className="ps-att-val">{item.value}</span>
                    <span className="ps-att-label">{item.label}</span>
                  </div>
                ))}
              </div>

              {/* ── Tabs ── */}
              <div className="ps-tabs">
                {(['breakdown', 'tax', 'ytd'] as const).map(tab => (
                  <button
                    key={tab}
                    className={`ps-tab ${activeTab === tab ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab === 'breakdown' ? '📊 Salary Breakdown' : tab === 'tax' ? '🧾 Tax & Deductions' : '📈 YTD Summary'}
                  </button>
                ))}
              </div>

              {/* ── Tab: Breakdown ── */}
              {activeTab === 'breakdown' && (
                <div className="ps-tab-panel" key="breakdown">
                  <div className="ps-two-col">
                    {/* Earnings */}
                    <div className="ps-breakdown-col">
                      <div className="ps-col-heading earning-heading">
                        <span className="ps-col-dot green" />
                        Earnings
                      </div>
                      <div className="ps-line-list">
                        {selectedPayslip.earnings.map((e, i) => (
                          <div key={i} className="ps-line">
                            <div className="ps-line-left">
                              <span className="ps-line-label">{e.label}</span>
                              {e.type === 'bonus' && <span className="ps-badge bonus">BONUS</span>}
                              {e.type === 'variable' && <span className="ps-badge variable">VAR</span>}
                            </div>
                            <span className="ps-line-amount earning-amount">{fmt(e.amount)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="ps-col-total">
                        <span>Gross Total</span>
                        <span className="earning-total">{fmt(totals.grossEarnings)}</span>
                      </div>
                      {/* Mini bar chart */}
                      <div className="ps-mini-bars">
                        {selectedPayslip.earnings.map((e, i) => (
                          <div key={i} className="ps-mini-bar-row">
                            <span className="ps-mini-bar-label">{e.label.split(' ')[0]}</span>
                            <div className="ps-mini-bar-track">
                              <div
                                className="ps-mini-bar-fill green"
                                style={{ width: `${(e.amount / totals.grossEarnings) * 100}%` }}
                              />
                            </div>
                            <span className="ps-mini-bar-pct">
                              {Math.round((e.amount / totals.grossEarnings) * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Deductions */}
                    <div className="ps-breakdown-col">
                      <div className="ps-col-heading deduction-heading">
                        <span className="ps-col-dot red" />
                        Deductions
                      </div>
                      <div className="ps-line-list">
                        {selectedPayslip.deductions.map((d, i) => (
                          <div key={i} className="ps-line">
                            <div className="ps-line-left">
                              <span className="ps-line-label">{d.label}</span>
                              {d.type === 'tax' && <span className="ps-badge tax">TAX</span>}
                              {d.type === 'statutory' && <span className="ps-badge statutory">STAT</span>}
                            </div>
                            <span className="ps-line-amount deduction-amount">{fmt(d.amount)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="ps-col-total">
                        <span>Total Deductions</span>
                        <span className="deduction-total">{fmt(totals.totalDeductions)}</span>
                      </div>
                      <div className="ps-mini-bars">
                        {selectedPayslip.deductions.map((d, i) => (
                          <div key={i} className="ps-mini-bar-row">
                            <span className="ps-mini-bar-label">{d.label.split(' ')[0]}</span>
                            <div className="ps-mini-bar-track">
                              <div
                                className="ps-mini-bar-fill red"
                                style={{ width: `${(d.amount / totals.totalDeductions) * 100}%` }}
                              />
                            </div>
                            <span className="ps-mini-bar-pct">
                              {Math.round((d.amount / totals.totalDeductions) * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Tab: Tax ── */}
              {activeTab === 'tax' && (
                <div className="ps-tab-panel" key="tax">
                  <div className="ps-tax-grid">
                    <div className="ps-tax-card tds">
                      <div className="ps-tax-icon">🏛️</div>
                      <div className="ps-tax-label">Income Tax (TDS)</div>
                      <div className="ps-tax-value">{fmt(totals.totalTax)}</div>
                      <div className="ps-tax-sub">
                        {totals.grossEarnings > 0
                          ? `${((totals.totalTax / totals.grossEarnings) * 100).toFixed(1)}% of gross`
                          : '—'}
                      </div>
                    </div>
                    <div className="ps-tax-card pf">
                      <div className="ps-tax-icon">🏦</div>
                      <div className="ps-tax-label">Statutory (PF + ESI)</div>
                      <div className="ps-tax-value">{fmt(totals.totalStatutory)}</div>
                      <div className="ps-tax-sub">Social security contributions</div>
                    </div>
                    <div className="ps-tax-card effective">
                      <div className="ps-tax-icon">📉</div>
                      <div className="ps-tax-label">Effective Tax Rate</div>
                      <div className="ps-tax-value">
                        {totals.grossEarnings > 0
                          ? `${((totals.totalTax / totals.grossEarnings) * 100).toFixed(1)}%`
                          : '0%'}
                      </div>
                      <div className="ps-tax-sub">Based on this month's earnings</div>
                    </div>
                  </div>

                  <div className="ps-tax-table">
                    <div className="ps-tax-table-head">
                      <span>Deduction</span><span>Type</span><span>Amount</span><span>% of Gross</span>
                    </div>
                    {selectedPayslip.deductions.map((d, i) => (
                      <div key={i} className="ps-tax-table-row">
                        <span>{d.label}</span>
                        <span>
                          <span className={`ps-badge ${d.type}`}>
                            {d.type === 'tax' ? 'Tax' : d.type === 'statutory' ? 'Statutory' : 'Other'}
                          </span>
                        </span>
                        <span className="deduction-amount">{fmt(d.amount)}</span>
                        <span className="ps-pct-cell">
                          {((d.amount / totals.grossEarnings) * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Tab: YTD ── */}
              {activeTab === 'ytd' && (
                <div className="ps-tab-panel" key="ytd">
                  <div className="ps-ytd-banner">
                    Year-to-Date Summary · FY 2026 · {ytd.months} months processed
                  </div>
                  <div className="ps-ytd-grid">
                    {[
                      { label: 'Total Gross Earned', value: fmt(ytd.gross), icon: '💰', cls: 'gross' },
                      { label: 'Total Net Paid', value: fmt(ytd.net), icon: '✅', cls: 'net' },
                      { label: 'Total Tax Paid', value: fmt(ytd.tax), icon: '🏛️', cls: 'tax' },
                      { label: 'PF Contributed', value: fmt(ytd.pf), icon: '🏦', cls: 'pf' },
                      { label: 'Total Bonuses', value: fmt(ytd.bonuses), icon: '🎁', cls: 'bonus' },
                      { label: 'Monthly Average', value: fmt(ytd.months > 0 ? Math.round(ytd.net / ytd.months) : 0), icon: '📊', cls: 'avg' },
                    ].map((item, i) => (
                      <div key={i} className={`ps-ytd-card ${item.cls}`}>
                        <span className="ps-ytd-icon">{item.icon}</span>
                        <span className="ps-ytd-label">{item.label}</span>
                        <span className="ps-ytd-value">{item.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Month-by-month mini table */}
                  <div className="ps-ytd-history">
                    <div className="ps-ytd-history-title">Month-by-Month (2026)</div>
                    <div className="ps-ytd-history-head">
                      <span>Month</span><span>Gross</span><span>Deductions</span><span>Net Pay</span><span>Status</span>
                    </div>
                    {PAYSLIPS
                      .filter(p => p.employeeId === selectedEmployeeId && p.month.startsWith('2026'))
                      .sort((a, b) => b.month.localeCompare(a.month))
                      .map(slip => {
                        const t = calcTotals(slip);
                        return (
                          <div key={slip.id} className="ps-ytd-history-row">
                            <span>{slip.monthLabel}</span>
                            <span className="earning-amount">{fmt(t.grossEarnings)}</span>
                            <span className="deduction-amount">{fmt(t.totalDeductions)}</span>
                            <span className="ps-net-accent">{fmt(t.netSalary)}</span>
                            <span><span className={`ps-slip-status ${slip.status}`}>{slip.status}</span></span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* ── Employee Info Footer ── */}
              <div className="ps-emp-info">
                <div className="ps-emp-info-title">Employee Details</div>
                <div className="ps-emp-info-grid">
                  {[
                    { label: 'Bank Account', value: employee.bankAccount },
                    { label: 'PAN Number', value: employee.panNumber },
                    { label: 'PF Number', value: employee.pfNumber },
                    { label: 'Joining Date', value: employee.joiningDate },
                  ].map((f, i) => (
                    <div key={i} className="ps-emp-info-field">
                      <span className="ps-emp-info-label">{f.label}</span>
                      <span className="ps-emp-info-value">{f.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Payslips;