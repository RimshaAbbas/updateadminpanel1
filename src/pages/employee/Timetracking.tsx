import { useState, useEffect, useRef, useCallback } from "react";
import "../../styles/Employee/Timetracking.css";

/* ── Types ──────────────────────────────────────────────── */
interface TimeEntry {
  id: string;
  project: string;
  task: string;
  start: Date;
  end: Date;
  duration: number; // seconds
  tag: string;
}

interface Project {
  id: string;
  name: string;
  color: string;
}

interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  leaving?: boolean;
}

/* ── Constants ──────────────────────────────────────────── */
const PROJECTS: Project[] = [
  { id: "p1", name: "Design System", color: "#5DCAA5" },
  { id: "p2", name: "Client Portal", color: "#a78bfa" },
  { id: "p3", name: "API Integration", color: "#f59e0b" },
  { id: "p4", name: "Marketing Site", color: "#f472b6" },
];

const TAGS = ["Development", "Design", "Meeting", "Research", "Review", "Testing"];

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const DAILY_GOAL_HOURS = 8;

/* ── Seed Data ──────────────────────────────────────────── */
function seedEntries(): TimeEntry[] {
  const now = new Date();
  const entries: TimeEntry[] = [];
  const tasks = [
    "Implement dark mode tokens",
    "API review meeting",
    "Component library audit",
    "Sprint planning",
    "Bug fixes & QA",
    "User research session",
    "Dashboard wireframes",
    "Code review",
  ];
  for (let i = 0; i < 8; i++) {
    const start = new Date(now);
    start.setDate(now.getDate() - Math.floor(i / 2));
    start.setHours(9 + (i % 4) * 2, 0, 0, 0);
    const dur = 3600 + Math.random() * 5400;
    const end = new Date(start.getTime() + dur * 1000);
    const proj = PROJECTS[i % PROJECTS.length];
    entries.push({
      id: `e${i}`,
      project: proj.name,
      task: tasks[i],
      start,
      end,
      duration: Math.round(dur),
      tag: TAGS[i % TAGS.length],
    });
  }
  return entries;
}

/* ── Helpers ─────────────────────────────────────────────── */
function fmtTime(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function fmtDuration(secs: number): string {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function fmtClock(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function getWeekTotals(entries: TimeEntry[]): number[] {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  monday.setHours(0, 0, 0, 0);

  const totals = new Array(7).fill(0);
  entries.forEach((e) => {
    const diff = Math.floor(
      (e.start.getTime() - monday.getTime()) / 86400000
    );
    if (diff >= 0 && diff < 7) totals[diff] += e.duration;
  });
  return totals;
}

function todayTotal(entries: TimeEntry[]): number {
  const now = new Date();
  return entries
    .filter(
      (e) =>
        e.start.getDate() === now.getDate() &&
        e.start.getMonth() === now.getMonth()
    )
    .reduce((s, e) => s + e.duration, 0);
}

function weekTotal(entries: TimeEntry[]): number {
  return getWeekTotals(entries).reduce((a, b) => a + b, 0);
}

/* ── Modal ───────────────────────────────────────────────── */
interface ManualModalProps {
  onClose: () => void;
  onSave: (entry: Omit<TimeEntry, "id">) => void;
}

function ManualModal({ onClose, onSave }: ManualModalProps) {
  const [project, setProject] = useState(PROJECTS[0].name);
  const [task, setTask] = useState("");
  const [tag, setTag] = useState(TAGS[0]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!task.trim()) { setError("Task description is required."); return; }
    const start = new Date(`${date}T${startTime}`);
    const end = new Date(`${date}T${endTime}`);
    if (end <= start) { setError("End time must be after start time."); return; }
    const duration = Math.round((end.getTime() - start.getTime()) / 1000);
    onSave({ project, task: task.trim(), start, end, duration, tag });
    onClose();
  };

  return (
    <div className="tt-modal-backdrop" style={styles.backdrop}>
      <div className="tt-modal" style={styles.modal}>
        <div style={styles.modalHeader}>
          <span style={styles.modalTitle}>Log Time Manually</span>
          <button style={styles.iconBtn} onClick={onClose} aria-label="Close">
            <span style={{ fontSize: 18 }}>✕</span>
          </button>
        </div>

        {error && (
          <div style={styles.errorBox}>{error}</div>
        )}

        <div style={styles.field}>
          <label style={styles.label}>Project</label>
          <select
            className="tt-select tt-input"
            style={styles.input}
            value={project}
            onChange={(e) => setProject(e.target.value)}
          >
            {PROJECTS.map((p) => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Task Description</label>
          <input
            className="tt-input"
            style={styles.input}
            type="text"
            placeholder="What did you work on?"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Tag</label>
          <select
            className="tt-select tt-input"
            style={styles.input}
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          >
            {TAGS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <div style={styles.field}>
            <label style={styles.label}>Date</label>
            <input className="tt-input" style={styles.input} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Start</label>
            <input className="tt-input" style={styles.input} type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>End</label>
            <input className="tt-input" style={styles.input} type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button style={styles.btnGhost} onClick={onClose}>Cancel</button>
          <button style={styles.btnPrimary} onClick={handleSave}>Save Entry</button>
        </div>
      </div>
    </div>
  );
}

/* ── Toast ───────────────────────────────────────────────── */
function ToastItem({ toast }: { toast: Toast }) {
  const bg = toast.type === "success" ? "#1D9E75" : toast.type === "error" ? "#E24B4A" : "#7c3aed";
  return (
    <div
      className={`tt-toast${toast.leaving ? " is-leaving" : ""}`}
      style={{ ...styles.toast, background: bg }}
    >
      {toast.message}
    </div>
  );
}

/* ── Weekly Bar Chart ───────────────────────────────────── */
function WeeklyChart({ entries }: { entries: TimeEntry[] }) {
  const totals = getWeekTotals(entries);
  const max = Math.max(...totals, DAILY_GOAL_HOURS * 3600);
  const todayIdx = (new Date().getDay() + 6) % 7;

  return (
    <div style={styles.chartWrap}>
      <div style={styles.chartBars}>
        {DAYS.map((day, i) => {
          const pct = max > 0 ? (totals[i] / max) * 100 : 0;
          const isToday = i === todayIdx;
          return (
            <div
              key={day}
              className={`tt-day-col${isToday ? " is-today" : ""}`}
              style={styles.dayCol}
            >
              <div style={styles.barTrack}>
                <div
                  className="tt-day-bar"
                  style={{
                    ...styles.bar,
                    height: `${pct}%`,
                    background: isToday ? "#5DCAA5" : "rgba(124,58,237,0.55)",
                    boxShadow: isToday ? "0 0 12px rgba(29,158,117,0.35)" : "none",
                  }}
                />
              </div>
              <span style={{ ...styles.dayLabel, color: isToday ? "#5DCAA5" : "rgba(255,255,255,0.4)", fontWeight: isToday ? 600 : 400 }}>
                {day}
              </span>
              {totals[i] > 0 && (
                <span style={styles.dayHours}>{fmtDuration(totals[i])}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Goal line */}
      <div style={{ ...styles.goalLine, bottom: `${((DAILY_GOAL_HOURS * 3600) / max) * 80}%` }}>
        <span style={styles.goalLabel}>{DAILY_GOAL_HOURS}h goal</span>
      </div>
    </div>
  );
}

/* ── Project Breakdown ──────────────────────────────────── */
function ProjectBreakdown({ entries }: { entries: TimeEntry[] }) {
  const byProject: Record<string, number> = {};
  entries.forEach((e) => {
    byProject[e.project] = (byProject[e.project] || 0) + e.duration;
  });
  const total = Object.values(byProject).reduce((a, b) => a + b, 0) || 1;
  const sorted = Object.entries(byProject).sort((a, b) => b[1] - a[1]);

  return (
    <div style={styles.breakdown}>
      {sorted.map(([proj, secs]) => {
        const pct = Math.round((secs / total) * 100);
        const color = PROJECTS.find((p) => p.name === proj)?.color ?? "#a78bfa";
        return (
          <div key={proj} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{proj}</span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{fmtDuration(secs)} · {pct}%</span>
            </div>
            <div style={styles.progTrack}>
              <div
                className="tt-progress-fill"
                style={{ ...styles.progFill, width: `${pct}%`, background: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Main Component ─────────────────────────────────────── */
export default function TimeTracker() {
  const [entries, setEntries] = useState<TimeEntry[]>(seedEntries);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [activeProject, setActiveProject] = useState(PROJECTS[0].name);
  const [activeTask, setActiveTask] = useState("");
  const [activeTag, setActiveTag] = useState(TAGS[0]);
  const [tab, setTab] = useState<"log" | "weekly" | "breakdown">("log");
  const [showModal, setShowModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [filterProject, setFilterProject] = useState("All");
  const startRef = useRef<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* Timer logic */
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setElapsed((s) => s + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  const addToast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = Date.now().toString();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.map((x) => x.id === id ? { ...x, leaving: true } : x));
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 350);
    }, 3000);
  }, []);

  const handleStartStop = () => {
    if (!isRunning) {
      startRef.current = new Date();
      setElapsed(0);
      setIsRunning(true);
      addToast("Timer started", "info");
    } else {
      setIsRunning(false);
      const end = new Date();
      const duration = elapsed;
      if (duration < 5) { addToast("Entry too short — discarded.", "error"); return; }
      const entry: TimeEntry = {
        id: Date.now().toString(),
        project: activeProject,
        task: activeTask || "Untitled task",
        start: startRef.current!,
        end,
        duration,
        tag: activeTag,
      };
      setEntries((prev) => [entry, ...prev]);
      setElapsed(0);
      addToast(`Logged ${fmtDuration(duration)} to ${activeProject}`, "success");
    }
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    addToast("Entry deleted", "error");
  };

  const addManual = (entry: Omit<TimeEntry, "id">) => {
    setEntries((prev) => [{ ...entry, id: Date.now().toString() }, ...prev]);
    addToast(`Logged ${fmtDuration(entry.duration)} to ${entry.project}`, "success");
  };

  /* Derived stats */
  const todaySecs = todayTotal(entries) + (isRunning ? elapsed : 0);
  const weekSecs = weekTotal(entries) + (isRunning ? elapsed : 0);
  const goalPct = Math.min(Math.round((todaySecs / (DAILY_GOAL_HOURS * 3600)) * 100), 100);
  const filteredEntries = filterProject === "All"
    ? entries
    : entries.filter((e) => e.project === filterProject);

  const statCards = [
    { label: "Today", value: fmtDuration(todaySecs), icon: "⏱" },
    { label: "This Week", value: fmtDuration(weekSecs), icon: "📅" },
    { label: "Daily Goal", value: `${goalPct}%`, icon: "🎯" },
    { label: "Entries", value: entries.length.toString(), icon: "📋" },
  ];

  return (
    <div className="tt-root" style={styles.root}>
      {/* ── Header ── */}
      <div className="tt-page-header" style={styles.header}>
        <div>
          <h1 style={styles.h1}>Time Tracker</h1>
          <p style={styles.subtitle}>
            {isRunning && <span className="tt-live-dot" style={styles.liveDot} />}
            {isRunning ? "Recording session…" : `${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}`}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className="tt-btn tt-icon-btn"
            style={styles.ghostBtn}
            onClick={() => setShowModal(true)}
            aria-label="Log time manually"
          >
            + Manual Log
          </button>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div style={styles.statGrid}>
        {statCards.map((c, i) => (
          <div key={i} className="tt-stat-card" style={styles.statCard}>
            <span style={styles.statIcon}>{c.icon}</span>
            <div>
              <div style={styles.statLabel}>{c.label}</div>
              <div style={styles.statValue}>{c.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Daily Goal Progress ── */}
      <div style={styles.goalBar}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={styles.smallLabel}>Daily progress</span>
          <span style={styles.smallLabel}>{fmtDuration(todaySecs)} / {DAILY_GOAL_HOURS}h</span>
        </div>
        <div style={styles.progTrack}>
          <div
            className="tt-progress-fill"
            style={{ ...styles.progFill, width: `${goalPct}%`, background: goalPct >= 100 ? "#5DCAA5" : "#a78bfa" }}
          />
        </div>
      </div>

      {/* ── Timer Card ── */}
      <div className={`tt-timer-card${isRunning ? " is-running" : ""}`} style={{
        ...styles.timerCard,
        borderColor: isRunning ? "rgba(29,158,117,0.4)" : "rgba(255,255,255,0.08)",
      }}>
        <div style={styles.timerTop}>
          <div style={{ flex: 1 }}>
            <input
              className="tt-input"
              style={styles.taskInput}
              placeholder="What are you working on?"
              value={activeTask}
              onChange={(e) => setActiveTask(e.target.value)}
              disabled={isRunning}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
              <select
                className="tt-select tt-input"
                style={styles.smallSelect}
                value={activeProject}
                onChange={(e) => setActiveProject(e.target.value)}
                disabled={isRunning}
              >
                {PROJECTS.map((p) => (
                  <option key={p.id} value={p.name}>{p.name}</option>
                ))}
              </select>
              <select
                className="tt-select tt-input"
                style={styles.smallSelect}
                value={activeTag}
                onChange={(e) => setActiveTag(e.target.value)}
                disabled={isRunning}
              >
                {TAGS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.timerRight}>
            <div
              className={`tt-timer-display${isRunning ? " is-running" : ""}`}
              style={{ ...styles.timerDisplay, color: isRunning ? "#5DCAA5" : "rgba(255,255,255,0.9)" }}
            >
              {fmtTime(elapsed)}
            </div>
            <button
              className={`tt-btn tt-btn-start${isRunning ? " is-running" : ""}`}
              style={{
                ...styles.startBtn,
                background: isRunning ? "#E24B4A" : "#1D9E75",
              }}
              onClick={handleStartStop}
            >
              {isRunning ? "■ Stop" : "▶ Start"}
            </button>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={styles.tabBar}>
        {(["log", "weekly", "breakdown"] as const).map((t) => (
          <button
            key={t}
            className={`tt-tab${tab === t ? " active" : ""}`}
            style={{ ...styles.tab, color: tab === t ? "#a78bfa" : "rgba(255,255,255,0.45)", borderBottom: tab === t ? "2px solid #7c3aed" : "2px solid transparent" }}
            onClick={() => setTab(t)}
          >
            {t === "log" ? "Time Log" : t === "weekly" ? "Weekly View" : "Breakdown"}
          </button>
        ))}
      </div>

      {/* ── Tab Panels ── */}
      {tab === "log" && (
        <div className="tt-tab-panel" style={styles.panel}>
          {/* Filter */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
            {["All", ...PROJECTS.map((p) => p.name)].map((p) => (
              <button
                key={p}
                className="tt-badge"
                style={{
                  ...styles.filterChip,
                  background: filterProject === p ? "rgba(124,58,237,0.25)" : "rgba(255,255,255,0.05)",
                  borderColor: filterProject === p ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.1)",
                  color: filterProject === p ? "#a78bfa" : "rgba(255,255,255,0.5)",
                }}
                onClick={() => setFilterProject(p)}
              >
                {p}
              </button>
            ))}
          </div>

          {filteredEntries.length === 0 ? (
            <div style={styles.empty}>No entries yet. Start the timer or log manually.</div>
          ) : (
            <div style={styles.table}>
              <div style={styles.tableHeader}>
                <span style={{ flex: 2 }}>Task</span>
                <span style={{ flex: 1 }}>Project</span>
                <span style={{ flex: 1 }}>Tag</span>
                <span style={{ flex: 1 }}>Date</span>
                <span style={{ flex: 0.7, textAlign: "right" }}>Duration</span>
                <span style={{ width: 32 }} />
              </div>
              {filteredEntries.map((e, i) => (
                <div
                  key={e.id}
                  className="tt-log-row"
                  style={{ ...styles.tableRow, animationDelay: `${i * 0.05}s` }}
                >
                  <span style={{ flex: 2, color: "rgba(255,255,255,0.85)", fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.task}</span>
                  <span style={{ flex: 1 }}>
                    <span style={{
                      ...styles.projBadge,
                      background: `${PROJECTS.find((p) => p.name === e.project)?.color ?? "#a78bfa"}22`,
                      color: PROJECTS.find((p) => p.name === e.project)?.color ?? "#a78bfa",
                    }}>{e.project}</span>
                  </span>
                  <span style={{ flex: 1, fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{e.tag}</span>
                  <span style={{ flex: 1, fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
                    {fmtDate(e.start)} {fmtClock(e.start)}
                  </span>
                  <span style={{ flex: 0.7, textAlign: "right" }}>
                    <span className="tt-duration-badge" style={styles.durationBadge}>{fmtDuration(e.duration)}</span>
                  </span>
                  <button
                    className="tt-delete-btn tt-icon-btn"
                    style={styles.deleteBtn}
                    onClick={() => deleteEntry(e.id)}
                    aria-label="Delete entry"
                  >✕</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "weekly" && (
        <div className="tt-tab-panel" style={styles.panel}>
          <WeeklyChart entries={entries} />
        </div>
      )}

      {tab === "breakdown" && (
        <div className="tt-tab-panel" style={styles.panel}>
          <ProjectBreakdown entries={entries} />
        </div>
      )}

      {/* ── Manual Modal ── */}
      {showModal && (
        <ManualModal onClose={() => setShowModal(false)} onSave={addManual} />
      )}

      {/* ── Toasts ── */}
      <div style={styles.toastContainer}>
        {toasts.map((t) => <ToastItem key={t.id} toast={t} />)}
      </div>

    </div>
  );
}

/* ── Styles ─────────────────────────────────────────────── */
const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: "100vh",
    background: "#0f0f14",
    color: "#fff",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    padding: "28px 32px",
    maxWidth: 960,
    margin: "0 auto",
    position: "relative",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  h1: {
    fontSize: 26,
    fontWeight: 700,
    letterSpacing: "-0.5px",
    margin: 0,
    color: "#fff",
  },
  subtitle: {
    fontSize: 13,
    color: "rgba(255,255,255,0.4)",
    marginTop: 4,
    display: "flex",
    alignItems: "center",
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#5DCAA5",
    display: "inline-block",
    marginRight: 6,
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 14,
    marginBottom: 20,
  },
  statCard: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12,
    padding: "16px 18px",
    display: "flex",
    alignItems: "center",
    gap: 14,
    cursor: "default",
  },
  statIcon: { fontSize: 22 },
  statLabel: { fontSize: 11, color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.8px" },
  statValue: { fontSize: 22, fontWeight: 700, color: "#fff", letterSpacing: "-0.5px" },
  goalBar: {
    marginBottom: 24,
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 10,
    padding: "14px 18px",
  },
  smallLabel: { fontSize: 12, color: "rgba(255,255,255,0.38)" },
  progTrack: {
    height: 6,
    background: "rgba(255,255,255,0.07)",
    borderRadius: 99,
    overflow: "hidden",
  },
  progFill: {
    height: "100%",
    borderRadius: 99,
    transition: "width 0.4s ease",
  },
  timerCard: {
    background: "rgba(255,255,255,0.035)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: "20px 24px",
    marginBottom: 24,
  },
  timerTop: { display: "flex", gap: 24, alignItems: "flex-start" },
  taskInput: {
    width: "100%",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 14,
    color: "#fff",
    boxSizing: "border-box",
  },
  smallSelect: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    padding: "7px 10px",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    cursor: "pointer",
  },
  timerRight: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, minWidth: 160 },
  timerDisplay: {
    fontSize: 36,
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
    letterSpacing: 3,
  },
  startBtn: {
    padding: "10px 28px",
    borderRadius: 99,
    border: "none",
    fontSize: 14,
    fontWeight: 600,
    color: "#fff",
    cursor: "pointer",
    minWidth: 110,
  },
  ghostBtn: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 8,
    padding: "8px 16px",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    cursor: "pointer",
  },
  tabBar: {
    display: "flex",
    gap: 4,
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    marginBottom: 20,
  },
  tab: {
    background: "none",
    border: "none",
    padding: "10px 18px",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    letterSpacing: "0.2px",
  },
  panel: { minHeight: 200 },
  table: { display: "flex", flexDirection: "column", gap: 2 },
  tableHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "8px 14px",
    fontSize: 11,
    color: "rgba(255,255,255,0.25)",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
  },
  tableRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 14px",
    borderRadius: 8,
    background: "rgba(255,255,255,0.025)",
    border: "1px solid rgba(255,255,255,0.05)",
  },
  projBadge: {
    fontSize: 11,
    padding: "3px 8px",
    borderRadius: 99,
    fontWeight: 600,
    letterSpacing: "0.2px",
    whiteSpace: "nowrap",
  },
  durationBadge: {
    fontSize: 12,
    fontWeight: 600,
    padding: "3px 10px",
    borderRadius: 99,
    background: "rgba(124,58,237,0.18)",
    color: "#a78bfa",
    letterSpacing: "0.3px",
  },
  deleteBtn: {
    background: "none",
    border: "none",
    color: "#E24B4A",
    cursor: "pointer",
    fontSize: 12,
    width: 24,
    textAlign: "center",
  },
  filterChip: {
    border: "1px solid",
    borderRadius: 99,
    padding: "4px 12px",
    fontSize: 12,
    cursor: "pointer",
    fontWeight: 500,
    transition: "all .15s ease",
  },
  empty: {
    textAlign: "center",
    color: "rgba(255,255,255,0.25)",
    padding: "48px 0",
    fontSize: 14,
  },
  chartWrap: {
    position: "relative",
    height: 220,
    padding: "0 8px",
  },
  chartBars: {
    display: "flex",
    gap: 12,
    height: "80%",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingBottom: 28,
  },
  dayCol: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    height: "100%",
    position: "relative",
  },
  barTrack: {
    flex: 1,
    width: "100%",
    display: "flex",
    alignItems: "flex-end",
    background: "rgba(255,255,255,0.04)",
    borderRadius: 6,
    overflow: "hidden",
  },
  bar: {
    width: "100%",
    borderRadius: "6px 6px 0 0",
    minHeight: 4,
    transition: "filter .15s ease",
  },
  dayLabel: {
    fontSize: 11,
    letterSpacing: "0.5px",
  },
  dayHours: {
    fontSize: 10,
    color: "rgba(255,255,255,0.3)",
    position: "absolute",
    bottom: -18,
  },
  goalLine: {
    position: "absolute",
    left: 0,
    right: 0,
    borderTop: "1px dashed rgba(167,139,250,0.4)",
  },
  goalLabel: {
    position: "absolute",
    right: 0,
    top: -16,
    fontSize: 10,
    color: "rgba(167,139,250,0.6)",
    letterSpacing: "0.5px",
  },
  breakdown: { padding: "4px 0" },
  // Modal
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.65)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  modal: {
    background: "#1a1a24",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 16,
    padding: 28,
    width: 480,
    maxWidth: "90vw",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: { fontSize: 16, fontWeight: 600, color: "#fff" },
  iconBtn: { background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer" },
  field: { marginBottom: 14 },
  label: { display: "block", fontSize: 11, color: "rgba(255,255,255,0.35)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.7px" },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    padding: "9px 12px",
    fontSize: 13,
    color: "#fff",
    boxSizing: "border-box",
  },
  btnGhost: {
    flex: 1,
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 8,
    padding: "10px 0",
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    cursor: "pointer",
  },
  btnPrimary: {
    flex: 2,
    background: "#7c3aed",
    border: "none",
    borderRadius: 8,
    padding: "10px 0",
    fontSize: 13,
    fontWeight: 600,
    color: "#fff",
    cursor: "pointer",
  },
  errorBox: {
    background: "rgba(226,75,74,0.12)",
    border: "1px solid rgba(226,75,74,0.3)",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 13,
    color: "#f87171",
    marginBottom: 14,
  },
  // Toasts
  toastContainer: {
    position: "fixed",
    bottom: 24,
    right: 24,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    zIndex: 200,
  },
  toast: {
    padding: "12px 20px",
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 500,
    color: "#fff",
    boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
    maxWidth: 300,
  },
};