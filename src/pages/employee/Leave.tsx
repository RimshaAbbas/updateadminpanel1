import { useState, useEffect, useRef } from "react";
import "../../styles/Employee/Leave.css";

// ── Types ──────────────────────────────────────────────────────────────────
type LeaveType = "Annual" | "Sick" | "Casual" | "Unpaid" | "Maternity" | "Paternity";
type LeaveStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";
type Tab = "apply" | "balance" | "status" | "history";

interface LeaveBalance {
  type: LeaveType;
  total: number;
  used: number;
  pending: number;
  color: string;
  icon: string;
}

interface LeaveApplication {
  id: string;
  type: LeaveType;
  from: string;
  to: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  approver: string;
  managerNote?: string;
}

// ── Mock Data ──────────────────────────────────────────────────────────────
const BALANCES: LeaveBalance[] = [
  { type: "Annual",    total: 20, used: 7,  pending: 2, color: "#6EE7B7", icon: "🌴" },
  { type: "Sick",      total: 10, used: 3,  pending: 0, color: "#93C5FD", icon: "🏥" },
  { type: "Casual",    total: 8,  used: 5,  pending: 1, color: "#FCD34D", icon: "☕" },
  { type: "Unpaid",    total: 30, used: 0,  pending: 0, color: "#F9A8D4", icon: "📋" },
  { type: "Maternity", total: 90, used: 0,  pending: 0, color: "#C4B5FD", icon: "👶" },
  { type: "Paternity", total: 15, used: 0,  pending: 0, color: "#FBB6CE", icon: "👨‍👧" },
];

const HISTORY: LeaveApplication[] = [
  { id: "LV-001", type: "Annual",  from: "2025-03-10", to: "2025-03-14", days: 5, reason: "Family vacation to northern areas", status: "Approved",  appliedOn: "2025-03-01", approver: "Sarah Khan",  managerNote: "Approved. Enjoy your vacation!" },
  { id: "LV-002", type: "Sick",    from: "2025-04-02", to: "2025-04-03", days: 2, reason: "Fever and flu",                    status: "Approved",  appliedOn: "2025-04-02", approver: "Sarah Khan",  managerNote: "Get well soon." },
  { id: "LV-003", type: "Casual",  from: "2025-05-15", to: "2025-05-15", days: 1, reason: "Personal errands",                 status: "Pending",   appliedOn: "2025-05-10", approver: "Sarah Khan" },
  { id: "LV-004", type: "Annual",  from: "2025-06-01", to: "2025-06-02", days: 2, reason: "Eid celebrations",                 status: "Pending",   appliedOn: "2025-05-20", approver: "Sarah Khan" },
  { id: "LV-005", type: "Casual",  from: "2025-02-20", to: "2025-02-20", days: 1, reason: "Bank work",                        status: "Rejected",  appliedOn: "2025-02-19", approver: "Sarah Khan",  managerNote: "Critical sprint week. Please reschedule." },
  { id: "LV-006", type: "Annual",  from: "2025-01-05", to: "2025-01-05", days: 1, reason: "New Year extended",               status: "Cancelled", appliedOn: "2025-01-04", approver: "Sarah Khan" },
];

const LEAVE_TYPES: LeaveType[] = ["Annual", "Sick", "Casual", "Unpaid", "Maternity", "Paternity"];

// ── Helpers ────────────────────────────────────────────────────────────────
function daysBetween(from: string, to: string): number {
  if (!from || !to) return 0;
  const d1 = new Date(from), d2 = new Date(to);
  const diff = (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24);
  return diff < 0 ? 0 : Math.round(diff) + 1;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

const STATUS_META: Record<LeaveStatus, { label: string; cls: string; icon: string }> = {
  Pending:   { label: "Pending",   cls: "status-pending",   icon: "⏳" },
  Approved:  { label: "Approved",  cls: "status-approved",  icon: "✅" },
  Rejected:  { label: "Rejected",  cls: "status-rejected",  icon: "❌" },
  Cancelled: { label: "Cancelled", cls: "status-cancelled", icon: "🚫" },
};

// ── Sub-components ─────────────────────────────────────────────────────────

function BalanceRing({ balance }: { balance: LeaveBalance }) {
  const available = balance.total - balance.used - balance.pending;
  const pct = Math.max(0, Math.min(100, (available / balance.total) * 100));
  const r = 38, circ = 2 * Math.PI * r;
  const [animated, setAnimated] = useState(false);

  useEffect(() => { const t = setTimeout(() => setAnimated(true), 200); return () => clearTimeout(t); }, []);

  return (
    <div className="balance-card">
      <div className="balance-icon">{balance.icon}</div>
      <div className="balance-ring-wrap">
        <svg viewBox="0 0 100 100" className="balance-ring">
          <circle cx="50" cy="50" r={r} stroke="#1e293b" strokeWidth="10" fill="none" />
          <circle
            cx="50" cy="50" r={r}
            stroke={balance.color}
            strokeWidth="10" fill="none"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={animated ? circ * (1 - pct / 100) : circ}
            style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.34,1.56,0.64,1)", transformOrigin: "center", transform: "rotate(-90deg)" }}
          />
          <text x="50" y="54" textAnchor="middle" className="ring-text" fill={balance.color}>{available}</text>
        </svg>
      </div>
      <p className="balance-type">{balance.type}</p>
      <div className="balance-pills">
        <span className="pill pill-total">Total {balance.total}</span>
        <span className="pill pill-used">Used {balance.used}</span>
        {balance.pending > 0 && <span className="pill pill-pending">Pending {balance.pending}</span>}
      </div>
    </div>
  );
}

function ApplyForm({ onSubmit }: { onSubmit: (a: LeaveApplication) => void }) {
  const [type, setType] = useState<LeaveType>("Annual");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [shake, setShake] = useState(false);

  const days = daysBetween(from, to);
  const balance = BALANCES.find(b => b.type === type)!;
  const available = balance.total - balance.used - balance.pending;

  function handleSubmit() {
    if (!from || !to || !reason.trim() || days <= 0) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      return;
    }
    const app: LeaveApplication = {
      id: `LV-${String(Math.floor(Math.random() * 900 + 100))}`,
      type, from, to, days, reason, status: "Pending",
      appliedOn: new Date().toISOString().split("T")[0],
      approver: "Sarah Khan",
    };
    onSubmit(app);
    setSubmitted(true);
  }

  if (submitted) return (
    <div className="success-state">
      <div className="success-icon">🎉</div>
      <h3>Leave Applied!</h3>
      <p>Your {type} leave request for <strong>{days} day{days > 1 ? "s" : ""}</strong> has been submitted to Sarah Khan.</p>
      <button className="btn-primary" onClick={() => setSubmitted(false)}>Apply Another</button>
    </div>
  );

  return (
    <div className={`apply-form ${shake ? "shake" : ""}`}>
      <h2 className="section-title">Apply for Leave</h2>

      {/* Leave Type */}
      <label className="field-label">Leave Type</label>
      <div className="type-grid">
        {LEAVE_TYPES.map(lt => (
          <button
            key={lt}
            className={`type-btn ${type === lt ? "type-btn--active" : ""}`}
            onClick={() => setType(lt)}
          >
            {BALANCES.find(b => b.type === lt)?.icon} {lt}
          </button>
        ))}
      </div>

      {/* Date Range */}
      <div className="date-row">
        <div className="field">
          <label className="field-label">From</label>
          <input type="date" className="field-input" value={from}
            onChange={e => { setFrom(e.target.value); if (!to) setTo(e.target.value); }} />
        </div>
        <div className="field">
          <label className="field-label">To</label>
          <input type="date" className="field-input" value={to}
            min={from} onChange={e => setTo(e.target.value)} />
        </div>
      </div>

      {/* Days Counter */}
      {days > 0 && (
        <div className={`days-counter ${days > available ? "days-counter--warn" : ""}`}>
          <span className="days-num">{days}</span>
          <span className="days-label">day{days > 1 ? "s" : ""} selected</span>
          <span className="days-avail">· {available} available</span>
          {days > available && <span className="days-exceed">⚠ Exceeds balance</span>}
        </div>
      )}

      {/* Reason */}
      <div className="field">
        <label className="field-label">Reason <span className="field-hint">({reason.length}/250)</span></label>
        <textarea
          className="field-input field-textarea"
          placeholder="Brief reason for your leave..."
          maxLength={250}
          value={reason}
          onChange={e => setReason(e.target.value)}
        />
      </div>

      {/* Approver */}
      <div className="approver-row">
        <div className="approver-avatar">SK</div>
        <div>
          <p className="approver-name">Sarah Khan</p>
          <p className="approver-role">Your Manager · Approver</p>
        </div>
      </div>

      <button className="btn-primary btn-submit" onClick={handleSubmit}>
        Submit Application →
      </button>
    </div>
  );
}

function StatusCard({ app }: { app: LeaveApplication }) {
  const [open, setOpen] = useState(false);
  const meta = STATUS_META[app.status];

  return (
    <div className={`status-card ${open ? "status-card--open" : ""}`} onClick={() => setOpen(o => !o)}>
      <div className="sc-header">
        <div className="sc-left">
          <span className="sc-id">{app.id}</span>
          <span className="sc-type">{BALANCES.find(b => b.type === app.type)?.icon} {app.type}</span>
        </div>
        <span className={`status-badge ${meta.cls}`}>{meta.icon} {meta.label}</span>
      </div>
      <div className="sc-dates">
        <span>{formatDate(app.from)}</span>
        <span className="sc-arrow">→</span>
        <span>{formatDate(app.to)}</span>
        <span className="sc-days">{app.days}d</span>
      </div>
      {open && (
        <div className="sc-detail">
          <p className="sc-reason"><em>"{app.reason}"</em></p>
          <div className="sc-meta-row">
            <span>Applied: {formatDate(app.appliedOn)}</span>
            <span>Approver: {app.approver}</span>
          </div>
          {app.managerNote && (
            <div className="manager-note">
              <span className="mn-label">Manager Note</span>
              <p className="mn-text">{app.managerNote}</p>
            </div>
          )}
        </div>
      )}
      <div className="sc-chevron">{open ? "▲" : "▼"}</div>
    </div>
  );
}

function HistoryTable({ apps }: { apps: LeaveApplication[] }) {
  const [filter, setFilter] = useState<LeaveStatus | "All">("All");
  const filtered = filter === "All" ? apps : apps.filter(a => a.status === filter);

  return (
    <div className="history-wrap">
      <h2 className="section-title">Leave History</h2>
      <div className="history-filters">
        {(["All", "Approved", "Pending", "Rejected", "Cancelled"] as const).map(f => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "filter-btn--active" : ""}`}
            onClick={() => setFilter(f)}
          >{f}</button>
        ))}
      </div>
      <div className="history-list">
        {filtered.length === 0 && <p className="empty-state">No records found.</p>}
        {filtered.map((app, i) => {
          const meta = STATUS_META[app.status];
          return (
            <div className="hist-row" key={app.id} style={{ animationDelay: `${i * 60}ms` }}>
              <div className="hist-left">
                <span className="hist-icon">{BALANCES.find(b => b.type === app.type)?.icon}</span>
                <div>
                  <p className="hist-type">{app.type} <span className="hist-id">{app.id}</span></p>
                  <p className="hist-dates">{formatDate(app.from)} – {formatDate(app.to)}</p>
                </div>
              </div>
              <div className="hist-right">
                <span className="hist-days">{app.days}d</span>
                <span className={`status-badge ${meta.cls}`}>{meta.icon} {meta.label}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function LeaveModule() {
  const [tab, setTab] = useState<Tab>("apply");
  const [applications, setApplications] = useState<LeaveApplication[]>(HISTORY);
  const prevTab = useRef<Tab>(tab);

  const pending = applications.filter(a => a.status === "Pending");

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "apply",   label: "Apply",    icon: "✍️"  },
    { id: "balance", label: "Balance",  icon: "📊"  },
    { id: "status",  label: "Status",   icon: "🔔"  },
    { id: "history", label: "History",  icon: "📅"  },
  ];

  function handleApply(app: LeaveApplication) {
    setApplications(prev => [app, ...prev]);
  }

  useEffect(() => { prevTab.current = tab; }, [tab]);

  return (
    <div className="lm-root">
      {/* Background decoration */}
      <div className="lm-bg-blob lm-bg-blob-1" />
      <div className="lm-bg-blob lm-bg-blob-2" />

      {/* Header */}
      <header className="lm-header">
        <div className="lm-header-left">
          <div className="lm-logo">LM</div>
          <div>
            <h1 className="lm-title">Leave Portal</h1>
            <p className="lm-subtitle">Manage your time away</p>
          </div>
        </div>
        <div className="lm-header-right">
          <div className="lm-employee">
            <div className="emp-avatar">AH</div>
            <div>
              <p className="emp-name">Ahmed Hassan</p>
              <p className="emp-dept">Engineering · Senior Dev</p>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="quick-stats">
        {[
          { label: "Available Annual", value: BALANCES[0].total - BALANCES[0].used - BALANCES[0].pending, color: "#6EE7B7" },
          { label: "Pending Requests", value: pending.length, color: "#FCD34D" },
          { label: "Taken This Year",  value: applications.filter(a => a.status === "Approved").reduce((s, a) => s + a.days, 0), color: "#93C5FD" },
        ].map(s => (
          <div className="qs-card" key={s.label}>
            <span className="qs-value" style={{ color: s.color }}>{s.value}</span>
            <span className="qs-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Tab Nav */}
      <nav className="lm-nav">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`lm-tab ${tab === t.id ? "lm-tab--active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span className="tab-icon">{t.icon}</span>
            <span className="tab-label">{t.label}</span>
            {t.id === "status" && pending.length > 0 && (
              <span className="tab-badge">{pending.length}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="lm-content" key={tab}>
        {tab === "apply" && <ApplyForm onSubmit={handleApply} />}

        {tab === "balance" && (
          <div className="balance-section">
            <h2 className="section-title">Leave Balance</h2>
            <p className="section-sub">Year 2025 · Resets January 1</p>
            <div className="balance-grid">
              {BALANCES.map(b => <BalanceRing key={b.type} balance={b} />)}
            </div>
            <div className="balance-legend">
              <span className="legend-item"><span className="legend-dot" style={{ background: "#6EE7B7" }} />Available</span>
              <span className="legend-item"><span className="legend-dot" style={{ background: "#475569" }} />Used</span>
              <span className="legend-item"><span className="legend-dot" style={{ background: "#FCD34D" }} />Pending</span>
            </div>
          </div>
        )}

        {tab === "status" && (
          <div className="status-section">
            <h2 className="section-title">Approval Status</h2>
            {applications.length === 0
              ? <p className="empty-state">No applications yet.</p>
              : applications.map(a => <StatusCard key={a.id} app={a} />)
            }
          </div>
        )}

        {tab === "history" && <HistoryTable apps={applications} />}
      </main>
    </div>
  );
}