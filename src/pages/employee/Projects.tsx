import { useState, useRef } from "react";
import '../../styles/Employee/Projects.css';

// ── Types ──────────────────────────────────────────────────────────────────
type ProjectStatus = "active" | "review" | "completed" | "hold" | "overdue";
type TaskPriority = "high" | "medium" | "low";
type MilestoneStatus = "done" | "active" | "upcoming";
type ActiveTab = "tasks" | "milestones" | "team" | "activity" | "files";

interface TeamMember {
  id: number;
  initials: string;
  name: string;
  role: string;
  hours: number;
  color: string;
  textColor: string;
}

interface Task {
  id: number;
  name: string;
  assignee: string;
  due: string;
  dueStatus: "ok" | "warn" | "late" | "done";
  done: boolean;
  priority: TaskPriority;
}

interface Milestone {
  id: number;
  name: string;
  date: string;
  status: MilestoneStatus;
}

interface ActivityItem {
  id: number;
  icon: string;
  action: string;
  user: string;
  time: string;
  color: string;
}

interface FileItem {
  id: number;
  name: string;
  type: string;
  size: string;
  uploadedBy: string;
  date: string;
  icon: string;
}

interface Project {
  id: number;
  name: string;
  client: string;
  department: string;
  status: ProjectStatus;
  progress: number;
  deadline: string;
  tasksTotal: number;
  tasksDone: number;
  hoursLogged: number;
  daysLate?: number;
  team: TeamMember[];
  tasks: Task[];
  milestones: Milestone[];
  activity: ActivityItem[];
  files: FileItem[];
  description: string;
}

// ── Mock Data ──────────────────────────────────────────────────────────────
const PROJECTS: Project[] = [
  {
    id: 1,
    name: "E-commerce Platform Redesign",
    client: "RetailCo",
    department: "Product & Design",
    status: "active",
    progress: 68,
    deadline: "Jun 30, 2026",
    tasksTotal: 20,
    tasksDone: 14,
    hoursLogged: 142,
    description: "Full redesign of the RetailCo online storefront including cart, checkout, and account flows.",
    team: [
      { id: 1, initials: "SJ", name: "Sarah Johnson", role: "Lead Designer", hours: 68, color: "#1a3a5c", textColor: "#85B7EB" },
      { id: 2, initials: "KP", name: "Karan Patel", role: "UI Designer", hours: 42, color: "#2d1f5e", textColor: "#AFA9EC" },
      { id: 3, initials: "AM", name: "Aisha Malik", role: "UX Researcher", hours: 32, color: "#0f3d2e", textColor: "#5DCAA5" },
      { id: 4, initials: "JC", name: "James Carter", role: "Project Manager", hours: 28, color: "#3d1f2e", textColor: "#ED93B1" },
    ],
    tasks: [
      { id: 1, name: "Wireframe homepage layout", assignee: "SJ", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 2, name: "Design component library", assignee: "KP", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 3, name: "Prototype cart flow", assignee: "SJ", due: "May 18", dueStatus: "warn", done: false, priority: "high" },
      { id: 4, name: "Usability testing — round 2", assignee: "AM", due: "May 22", dueStatus: "warn", done: false, priority: "medium" },
      { id: 5, name: "Final handoff to dev team", assignee: "SJ", due: "Overdue", dueStatus: "late", done: false, priority: "high" },
      { id: 6, name: "Accessibility audit", assignee: "AM", due: "Jun 5", dueStatus: "ok", done: false, priority: "medium" },
    ],
    milestones: [
      { id: 1, name: "Kickoff & discovery", date: "Mar 1, 2026", status: "done" },
      { id: 2, name: "Design system delivered", date: "Apr 10, 2026", status: "done" },
      { id: 3, name: "Prototype approved", date: "May 25, 2026", status: "active" },
      { id: 4, name: "Dev handoff", date: "Jun 10, 2026", status: "upcoming" },
      { id: 5, name: "Final launch", date: "Jun 30, 2026", status: "upcoming" },
    ],
    activity: [
      { id: 1, icon: "✅", action: "Completed task: Design component library", user: "Karan Patel", time: "2 hours ago", color: "#0f3d2e" },
      { id: 2, icon: "📎", action: "Uploaded file: cart-prototype-v3.fig", user: "Sarah Johnson", time: "5 hours ago", color: "#1a3a5c" },
      { id: 3, icon: "💬", action: "Left a comment on Prototype cart flow", user: "James Carter", time: "Yesterday", color: "#3d1f2e" },
      { id: 4, icon: "🚩", action: "Milestone reached: Design system delivered", user: "System", time: "Apr 10", color: "#2d1f5e" },
    ],
    files: [
      { id: 1, name: "cart-prototype-v3.fig", type: "Figma", size: "18.4 MB", uploadedBy: "Sarah Johnson", date: "May 14", icon: "🎨" },
      { id: 2, name: "component-library.fig", type: "Figma", size: "42.1 MB", uploadedBy: "Karan Patel", date: "Apr 10", icon: "🎨" },
      { id: 3, name: "ux-research-report.pdf", type: "PDF", size: "3.2 MB", uploadedBy: "Aisha Malik", date: "Apr 5", icon: "📄" },
      { id: 4, name: "project-brief.docx", type: "Word", size: "0.8 MB", uploadedBy: "James Carter", date: "Mar 1", icon: "📝" },
    ],
  },
  {
    id: 2,
    name: "Mobile App v2 Launch",
    client: "Internal",
    department: "Engineering",
    status: "review",
    progress: 91,
    deadline: "May 20, 2026",
    tasksTotal: 23,
    tasksDone: 21,
    hoursLogged: 310,
    description: "Major version upgrade of the internal employee mobile app with new modules and redesigned navigation.",
    team: [
      { id: 1, initials: "RB", name: "Riya Bose", role: "Tech Lead", hours: 120, color: "#1a3a5c", textColor: "#85B7EB" },
      { id: 2, initials: "OM", name: "Omar Mansoor", role: "Backend Dev", hours: 95, color: "#0f3d2e", textColor: "#5DCAA5" },
      { id: 3, initials: "PL", name: "Priya Lal", role: "QA Engineer", hours: 60, color: "#3d2a0f", textColor: "#EF9F27" },
    ],
    tasks: [
      { id: 1, name: "API integration — attendance module", assignee: "OM", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 2, name: "Push notification system", assignee: "RB", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 3, name: "Final QA regression testing", assignee: "PL", due: "May 17", dueStatus: "warn", done: false, priority: "high" },
      { id: 4, name: "App Store submission", assignee: "RB", due: "May 19", dueStatus: "warn", done: false, priority: "high" },
    ],
    milestones: [
      { id: 1, name: "Feature freeze", date: "Apr 30, 2026", status: "done" },
      { id: 2, name: "Beta release", date: "May 7, 2026", status: "done" },
      { id: 3, name: "QA sign-off", date: "May 17, 2026", status: "active" },
      { id: 4, name: "App Store launch", date: "May 20, 2026", status: "upcoming" },
    ],
    activity: [
      { id: 1, icon: "✅", action: "Completed: Push notification system", user: "Riya Bose", time: "1 day ago", color: "#1a3a5c" },
      { id: 2, icon: "🐛", action: "Reported 3 bugs in QA round", user: "Priya Lal", time: "2 days ago", color: "#3d2a0f" },
    ],
    files: [
      { id: 1, name: "app-v2-release-notes.pdf", type: "PDF", size: "1.1 MB", uploadedBy: "Riya Bose", date: "May 10", icon: "📄" },
      { id: 2, name: "qa-test-plan.xlsx", type: "Excel", size: "0.5 MB", uploadedBy: "Priya Lal", date: "May 5", icon: "📊" },
    ],
  },
  {
    id: 3,
    name: "Brand Identity Refresh",
    client: "HealthPlus",
    department: "Marketing",
    status: "overdue",
    progress: 44,
    deadline: "May 1, 2026",
    tasksTotal: 18,
    tasksDone: 8,
    hoursLogged: 96,
    daysLate: 13,
    description: "Comprehensive brand refresh for HealthPlus including logo, color palette, typography and brand guidelines.",
    team: [
      { id: 1, initials: "TN", name: "Tara Nair", role: "Brand Designer", hours: 58, color: "#3d1f2e", textColor: "#ED93B1" },
      { id: 2, initials: "SJ", name: "Sarah Johnson", role: "Art Director", hours: 38, color: "#1a3a5c", textColor: "#85B7EB" },
    ],
    tasks: [
      { id: 1, name: "Logo concept exploration", assignee: "TN", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 2, name: "Color palette finalization", assignee: "TN", due: "Overdue", dueStatus: "late", done: false, priority: "high" },
      { id: 3, name: "Typography system", assignee: "SJ", due: "Overdue", dueStatus: "late", done: false, priority: "medium" },
      { id: 4, name: "Brand guidelines document", assignee: "TN", due: "May 28", dueStatus: "warn", done: false, priority: "high" },
    ],
    milestones: [
      { id: 1, name: "Client brief received", date: "Mar 15, 2026", status: "done" },
      { id: 2, name: "Logo concepts presented", date: "Apr 1, 2026", status: "done" },
      { id: 3, name: "Brand guide delivery", date: "May 1, 2026", status: "active" },
      { id: 4, name: "Final approval", date: "May 28, 2026", status: "upcoming" },
    ],
    activity: [
      { id: 1, icon: "⚠️", action: "Project is 13 days overdue", user: "System", time: "Today", color: "#4d1a1a" },
      { id: 2, icon: "💬", action: "Client requested revisions on logo", user: "Tara Nair", time: "3 days ago", color: "#3d1f2e" },
    ],
    files: [
      { id: 1, name: "logo-concepts-v1.pdf", type: "PDF", size: "8.7 MB", uploadedBy: "Tara Nair", date: "Apr 1", icon: "📄" },
    ],
  },
  {
    id: 4,
    name: "Dashboard Analytics Module",
    client: "Internal",
    department: "Engineering",
    status: "completed",
    progress: 100,
    deadline: "Apr 15, 2026",
    tasksTotal: 28,
    tasksDone: 28,
    hoursLogged: 210,
    description: "Built the analytics dashboard module with real-time charts, KPI cards, and export functionality.",
    team: [
      { id: 1, initials: "RB", name: "Riya Bose", role: "Tech Lead", hours: 88, color: "#1a3a5c", textColor: "#85B7EB" },
      { id: 2, initials: "OM", name: "Omar Mansoor", role: "Backend Dev", hours: 72, color: "#0f3d2e", textColor: "#5DCAA5" },
      { id: 3, initials: "KP", name: "Karan Patel", role: "UI Designer", hours: 50, color: "#2d1f5e", textColor: "#AFA9EC" },
    ],
    tasks: [
      { id: 1, name: "Chart component library", assignee: "KP", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 2, name: "Real-time data pipeline", assignee: "OM", due: "Done", dueStatus: "done", done: true, priority: "high" },
      { id: 3, name: "Export to CSV/PDF", assignee: "RB", due: "Done", dueStatus: "done", done: true, priority: "medium" },
      { id: 4, name: "Performance optimisation", assignee: "RB", due: "Done", dueStatus: "done", done: true, priority: "medium" },
    ],
    milestones: [
      { id: 1, name: "Architecture approved", date: "Feb 10, 2026", status: "done" },
      { id: 2, name: "Alpha release", date: "Mar 20, 2026", status: "done" },
      { id: 3, name: "QA completed", date: "Apr 10, 2026", status: "done" },
      { id: 4, name: "Production launch", date: "Apr 15, 2026", status: "done" },
    ],
    activity: [
      { id: 1, icon: "🎉", action: "Project marked as completed!", user: "System", time: "Apr 15", color: "#0f3d2e" },
      { id: 2, icon: "✅", action: "All 28 tasks completed", user: "Riya Bose", time: "Apr 14", color: "#1a3a5c" },
    ],
    files: [
      { id: 1, name: "analytics-module-docs.pdf", type: "PDF", size: "5.3 MB", uploadedBy: "Riya Bose", date: "Apr 15", icon: "📄" },
      { id: 2, name: "api-spec.yaml", type: "YAML", size: "0.2 MB", uploadedBy: "Omar Mansoor", date: "Feb 12", icon: "⚙️" },
    ],
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<ProjectStatus, { label: string; bg: string; text: string; bar: string }> = {
  active:    { label: "Active",      bg: "#1a3a5c", text: "#85B7EB", bar: "#378ADD" },
  review:    { label: "In review",   bg: "#3d2a0f", text: "#EF9F27", bar: "#BA7517" },
  completed: { label: "Completed",   bg: "#0f3d2e", text: "#5DCAA5", bar: "#1D9E75" },
  hold:      { label: "On hold",     bg: "#2a2a2a", text: "#888780", bar: "#5F5E5A" },
  overdue:   { label: "Overdue",     bg: "#4d1a1a", text: "#F09595", bar: "#E24B4A" },
};

const DUE_CONFIG = {
  ok:   { bg: "#0f3d2e", text: "#5DCAA5" },
  warn: { bg: "#3d2a0f", text: "#EF9F27" },
  late: { bg: "#4d1a1a", text: "#F09595" },
  done: { bg: "#1e1b2e", text: "#6b6a80" },
};

const PRIORITY_CONFIG: Record<TaskPriority, { color: string; label: string }> = {
  high:   { color: "#E24B4A", label: "High" },
  medium: { color: "#EF9F27", label: "Med" },
  low:    { color: "#1D9E75", label: "Low" },
};

const MILESTONE_CONFIG: Record<MilestoneStatus, { dot: string; text: string; label: string }> = {
  done:     { dot: "#1D9E75", text: "#5DCAA5", label: "Completed" },
  active:   { dot: "#378ADD", text: "#85B7EB", label: "In progress" },
  upcoming: { dot: "#3d3656", text: "#6b6a80", label: "Upcoming" },
};

// ── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: 99,
      fontSize: 11, fontWeight: 600, letterSpacing: .3,
      background: cfg.bg, color: cfg.text,
    }}>{cfg.label}</span>
  );
}

function AvatarCircle({ initials, color, textColor, size = 28 }: { initials: string; color: string; textColor: string; size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color, color: textColor,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 600, flexShrink: 0,
      border: "1.5px solid rgba(255,255,255,0.06)",
    }}>{initials}</div>
  );
}

function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 5, borderRadius: 99, background: "rgba(255,255,255,0.08)" }}>
        <div style={{ height: "100%", borderRadius: 99, width: `${pct}%`, background: color, transition: "width .5s ease" }} />
      </div>
      <span style={{ fontSize: 11, fontWeight: 600, color: "#7b7a96", minWidth: 28, textAlign: "right" }}>{pct}%</span>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: 10, fontWeight: 700, color: "#4d4c65", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>
      {children}
    </p>
  );
}

function EmptyState({ icon, message }: { icon: string; message: string }) {
  return (
    <div style={{ padding: "32px 0", textAlign: "center" }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
      <p style={{ fontSize: 13, color: "#4d4c65" }}>{message}</p>
    </div>
  );
}

// ── Add Task Modal ─────────────────────────────────────────────────────────
function AddTaskModal({ onClose, onAdd }: { onClose: () => void; onAdd: (task: Omit<Task, "id">) => void }) {
  const [name, setName] = useState("");
  const [assignee, setAssignee] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [err, setErr] = useState("");

  const submit = () => {
    if (!name.trim()) { setErr("Task name is required."); return; }
    onAdd({ name: name.trim(), assignee: assignee || "—", due: due || "No date", dueStatus: "ok", done: false, priority });
    onClose();
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "9px 12px", borderRadius: 8, fontSize: 13,
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)",
    color: "#e2e0f0", outline: "none", boxSizing: "border-box",
  };

  return (
    <div style={{ position: "relative", zIndex: 50 }}>
      <div style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
      }} onClick={onClose}>
        <div style={{
          background: "#1a1728", border: "1px solid rgba(167,139,250,0.2)",
          borderRadius: 18, padding: 24, width: 360,
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        }} onClick={e => e.stopPropagation()}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 600, color: "#e2e0f0" }}>➕ Add new task</h3>

          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 4, textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>Task name</label>
          <input style={{ ...inputStyle, marginBottom: 12 }} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Review design mockups" />

          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 4, textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>Assignee initials</label>
          <input style={{ ...inputStyle, marginBottom: 12 }} value={assignee} onChange={e => setAssignee(e.target.value)} placeholder="e.g. SJ" maxLength={3} />

          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 4, textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>Due date</label>
          <input style={{ ...inputStyle, marginBottom: 12 }} value={due} onChange={e => setDue(e.target.value)} placeholder="e.g. Jun 15" />

          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 6, textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>Priority</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {(["high", "medium", "low"] as TaskPriority[]).map(p => (
              <button key={p} onClick={() => setPriority(p)} style={{
                flex: 1, padding: "7px 0", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: `1px solid ${priority === p ? PRIORITY_CONFIG[p].color : "rgba(255,255,255,0.09)"}`,
                background: priority === p ? `${PRIORITY_CONFIG[p].color}22` : "transparent",
                color: priority === p ? PRIORITY_CONFIG[p].color : "#7b7a96",
                textTransform: "capitalize",
              }}>{p}</button>
            ))}
          </div>

          {err && <p style={{ fontSize: 12, color: "#f87171", marginBottom: 10 }}>{err}</p>}

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onClose} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#9997b4", cursor: "pointer", fontSize: 13 }}>Cancel</button>
            <button onClick={submit} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Add task</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Project Card ───────────────────────────────────────────────────────────
function ProjectCard({ project, selected, onClick }: { project: Project; selected: boolean; onClick: () => void }) {
  const cfg = STATUS_CONFIG[project.status];
  return (
    <div onClick={onClick} style={{
      background: selected ? "rgba(124,58,237,0.08)" : "rgba(255,255,255,0.02)",
      border: `1px solid ${selected ? "rgba(167,139,250,0.35)" : "rgba(255,255,255,0.07)"}`,
      borderRadius: 14, padding: "16px 18px", cursor: "pointer",
      transition: "all .15s", marginBottom: 10,
    }} className="projects-card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#e2e0f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{project.name}</p>
          <p style={{ margin: "3px 0 0", fontSize: 11, color: "#4d4c65" }}>{project.department} · {project.client}</p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <ProgressBar pct={project.progress} color={cfg.bar} />

      <div style={{ display: "flex", gap: 12, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 11, color: "#4d4c65", display: "flex", alignItems: "center", gap: 3 }}>
          📅 {project.deadline}
        </span>
        <span style={{ fontSize: 11, color: "#4d4c65", display: "flex", alignItems: "center", gap: 3 }}>
          ✅ {project.tasksDone}/{project.tasksTotal}
        </span>
        <span style={{ fontSize: 11, color: "#4d4c65", display: "flex", alignItems: "center", gap: 3 }}>
          🕐 {project.hoursLogged} hrs
        </span>
        {project.daysLate && (
          <span style={{ marginLeft: "auto", fontSize: 11, color: "#F09595", fontWeight: 600 }}>⚠ {project.daysLate}d late</span>
        )}
        {!project.daysLate && (
          <div style={{ marginLeft: "auto", display: "flex" }}>
            {project.team.slice(0, 3).map((m, i) => (
              <div key={m.id} style={{ marginLeft: i > 0 ? -6 : 0 }}>
                <AvatarCircle initials={m.initials} color={m.color} textColor={m.textColor} size={22} />
              </div>
            ))}
            {project.team.length > 3 && (
              <div style={{ marginLeft: -6, width: 22, height: 22, borderRadius: "50%", background: "#2a2440", color: "#7b7a96", fontSize: 9, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
                +{project.team.length - 3}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Detail Panel Tabs ──────────────────────────────────────────────────────
function TasksTab({ project, tasks, setTasks }: { project: Project; tasks: Task[]; setTasks: (t: Task[]) => void }) {
  const [showModal, setShowModal] = useState(false);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done, dueStatus: !t.done ? "done" : "ok" } : t));
  };

  const addTask = (task: Omit<Task, "id">) => {
    setTasks([...tasks, { ...task, id: Date.now() }]);
  };

  const deleteTask = (id: number) => setTasks(tasks.filter(t => t.id !== id));

  return (
    <>
      {showModal && <AddTaskModal onClose={() => setShowModal(false)} onAdd={addTask} />}
      <SectionLabel>Task breakdown — {tasks.filter(t => t.done).length}/{tasks.length} done</SectionLabel>
      {tasks.length === 0 && <EmptyState icon="📋" message="No tasks yet. Add your first one!" />}
      {tasks.map(task => (
        <div key={task.id} style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}>
          <div onClick={() => toggleTask(task.id)} style={{
            width: 18, height: 18, borderRadius: 5, flexShrink: 0, cursor: "pointer",
            border: `1.5px solid ${task.done ? "#1D9E75" : "rgba(255,255,255,0.15)"}`,
            background: task.done ? "rgba(29,158,117,0.2)" : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all .15s",
          }}>
            {task.done && <span style={{ fontSize: 10, color: "#1D9E75" }}>✓</span>}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ fontSize: 13, color: task.done ? "#4d4c65" : "#e2e0f0", textDecoration: task.done ? "line-through" : "none" }}>
              {task.name}
            </span>
          </div>

          <span style={{
            fontSize: 9, padding: "2px 6px", borderRadius: 4, fontWeight: 700,
            background: `${PRIORITY_CONFIG[task.priority].color}22`,
            color: PRIORITY_CONFIG[task.priority].color,
          }}>{PRIORITY_CONFIG[task.priority].label}</span>

          <span style={{ fontSize: 11, color: "#4d4c65", minWidth: 22, textAlign: "center" }}>{task.assignee}</span>

          <span style={{
            fontSize: 10, padding: "2px 8px", borderRadius: 99, fontWeight: 600,
            background: DUE_CONFIG[task.dueStatus].bg,
            color: DUE_CONFIG[task.dueStatus].text,
            minWidth: 46, textAlign: "center",
          }}>{task.due}</span>

          <button onClick={() => deleteTask(task.id)} style={{
            background: "none", border: "none", color: "#3d3c55", cursor: "pointer",
            fontSize: 13, padding: "0 2px", lineHeight: 1, flexShrink: 0,
            transition: "color .15s",
          }}
            onMouseEnter={e => (e.currentTarget.style.color = "#f87171")}
            onMouseLeave={e => (e.currentTarget.style.color = "#3d3c55")}
          >✕</button>
        </div>
      ))}
      <button onClick={() => setShowModal(true)} style={{
        marginTop: 12, padding: "8px 14px", borderRadius: 8, border: "1px dashed rgba(167,139,250,0.3)",
        background: "rgba(124,58,237,0.06)", color: "#a78bfa", cursor: "pointer", fontSize: 12, fontWeight: 500,
      }}>+ Add task</button>
    </>
  );
}

function MilestonesTab({ milestones }: { milestones: Milestone[] }) {
  return (
    <>
      <SectionLabel>Project milestones</SectionLabel>
      <div style={{ position: "relative", paddingLeft: 24 }}>
        <div style={{ position: "absolute", left: 5, top: 6, bottom: 6, width: 1.5, background: "rgba(255,255,255,0.07)", borderRadius: 99 }} />
        {milestones.map((m, i) => {
          const cfg = MILESTONE_CONFIG[m.status];
          return (
            <div key={m.id} style={{ position: "relative", marginBottom: i < milestones.length - 1 ? 18 : 0 }}>
              <div style={{
                position: "absolute", left: -20, top: 3,
                width: 11, height: 11, borderRadius: "50%",
                background: cfg.dot,
                boxShadow: m.status === "active" ? `0 0 8px ${cfg.dot}99` : "none",
                border: `1.5px solid ${m.status === "upcoming" ? "#2a2440" : cfg.dot}`,
              }} />
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: "10px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: m.status === "upcoming" ? "#4d4c65" : "#e2e0f0" }}>{m.name}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 11, color: "#4d4c65" }}>{m.date}</span>
                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 99, fontWeight: 600, background: `${cfg.dot}22`, color: cfg.text }}>{cfg.label}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function TeamTab({ team }: { team: TeamMember[] }) {
  const total = team.reduce((s, m) => s + m.hours, 0);
  return (
    <>
      <SectionLabel>Team members — {team.length} people · {total} hrs total</SectionLabel>
      {team.map(member => (
        <div key={member.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <AvatarCircle initials={member.initials} color={member.color} textColor={member.textColor} size={34} />
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#e2e0f0" }}>{member.name}</p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: "#4d4c65" }}>{member.role}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#a78bfa" }}>{member.hours} hrs</p>
            <div style={{ height: 3, borderRadius: 99, background: "rgba(255,255,255,0.07)", width: 80, marginTop: 4 }}>
              <div style={{ height: "100%", borderRadius: 99, width: `${Math.round((member.hours / total) * 100)}%`, background: member.textColor }} />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

function ActivityTab({ activity }: { activity: ActivityItem[] }) {
  if (activity.length === 0) return <EmptyState icon="📭" message="No recent activity." />;
  return (
    <>
      <SectionLabel>Recent activity</SectionLabel>
      {activity.map(item => (
        <div key={item.id} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%", background: item.color,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, flexShrink: 0,
          }}>{item.icon}</div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 13, color: "#c2c0d8", lineHeight: 1.5 }}>{item.action}</p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: "#4d4c65" }}>{item.user} · {item.time}</p>
          </div>
        </div>
      ))}
    </>
  );
}

function FilesTab({ files }: { files: FileItem[] }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [localFiles, setLocalFiles] = useState(files);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalFiles(prev => [...prev, {
      id: Date.now(),
      name: file.name,
      type: file.name.split(".").pop()?.toUpperCase() || "FILE",
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      uploadedBy: "You",
      date: "Just now",
      icon: "📎",
    }]);
  };

  if (localFiles.length === 0) return (
    <div style={{ padding: "32px 0", textAlign: "center" }}>
      <div style={{ fontSize: 28, marginBottom: 8 }}>📂</div>
      <p style={{ fontSize: 13, color: "#4d4c65", marginBottom: 12 }}>No files uploaded yet.</p>
      <button onClick={() => fileInput.current?.click()} style={{ padding: "8px 18px", borderRadius: 8, border: "1px dashed rgba(167,139,250,0.3)", background: "rgba(124,58,237,0.06)", color: "#a78bfa", cursor: "pointer", fontSize: 12 }}>
        Upload first file
      </button>
      <input ref={fileInput} type="file" style={{ display: "none" }} onChange={handleUpload} />
    </div>
  );

  return (
    <>
      <SectionLabel>File attachments — {localFiles.length} files</SectionLabel>
      {localFiles.map(f => (
        <div key={f.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <span style={{ fontSize: 20 }}>{f.icon}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 13, color: "#e2e0f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{f.name}</p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: "#4d4c65" }}>{f.uploadedBy} · {f.date}</p>
          </div>
          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 4, background: "rgba(255,255,255,0.05)", color: "#7b7a96", fontWeight: 600 }}>{f.type}</span>
          <span style={{ fontSize: 11, color: "#4d4c65" }}>{f.size}</span>
          <button style={{ background: "none", border: "none", color: "#7b7a96", cursor: "pointer", fontSize: 12 }} title="Download">⬇</button>
        </div>
      ))}
      <button onClick={() => fileInput.current?.click()} style={{ marginTop: 12, padding: "8px 14px", borderRadius: 8, border: "1px dashed rgba(167,139,250,0.3)", background: "rgba(124,58,237,0.06)", color: "#a78bfa", cursor: "pointer", fontSize: 12, fontWeight: 500 }}>
        + Upload file
      </button>
      <input ref={fileInput} type="file" style={{ display: "none" }} onChange={handleUpload} />
    </>
  );
}

// ── Detail Panel ───────────────────────────────────────────────────────────
function DetailPanel({ project }: { project: Project }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("tasks");
  const [tasks, setTasks] = useState<Task[]>(project.tasks);
  const cfg = STATUS_CONFIG[project.status];

  const TABS: { key: ActiveTab; label: string; icon: string }[] = [
    { key: "tasks",      label: "Tasks",      icon: "✅" },
    { key: "milestones", label: "Milestones", icon: "🚩" },
    { key: "team",       label: "Team",       icon: "👥" },
    { key: "activity",   label: "Activity",   icon: "⚡" },
    { key: "files",      label: "Files",      icon: "📎" },
  ];

  return (
    <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "20px 22px" }} className="projects-detail-panel">
      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 4 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#f0eeff" }}>{project.name}</h2>
          <StatusBadge status={project.status} />
        </div>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#4d4c65", lineHeight: 1.5 }}>{project.description}</p>
        <div style={{ marginTop: 10 }}>
          <ProgressBar pct={project.progress} color={cfg.bar} />
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 10, flexWrap: "wrap" }}>
          {[
            { label: "Deadline", value: project.deadline },
            { label: "Tasks done", value: `${tasks.filter(t => t.done).length}/${project.tasksTotal}` },
            { label: "Hours logged", value: `${project.hoursLogged} hrs` },
            { label: "Team size", value: `${project.team.length} members` },
          ].map(m => (
            <div key={m.label}>
              <p style={{ margin: 0, fontSize: 9, color: "#4d4c65", textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>{m.label}</p>
              <p style={{ margin: "2px 0 0", fontSize: 13, fontWeight: 600, color: "#c2c0d8" }}>{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.07)", marginBottom: 16, gap: 2 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            padding: "8px 12px", border: "none", borderBottom: `2px solid ${activeTab === t.key ? "#7c3aed" : "transparent"}`,
            background: "transparent", color: activeTab === t.key ? "#a78bfa" : "#4d4c65",
            cursor: "pointer", fontSize: 12, fontWeight: activeTab === t.key ? 600 : 400,
            marginBottom: -1, transition: "all .15s",
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <span style={{ fontSize: 11 }}>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "tasks"      && <TasksTab project={project} tasks={tasks} setTasks={setTasks} />}
      {activeTab === "milestones" && <MilestonesTab milestones={project.milestones} />}
      {activeTab === "team"       && <TeamTab team={project.team} />}
      {activeTab === "activity"   && <ActivityTab activity={project.activity} />}
      {activeTab === "files"      && <FilesTab files={project.files} />}
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function ProjectsSection() {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [filter, setFilter] = useState<ProjectStatus | "all">("all");
  const [search, setSearch] = useState("");

  const selectedProject = PROJECTS.find(p => p.id === selectedId) ?? PROJECTS[0];

  const filtered = PROJECTS.filter(p => {
    const matchStatus = filter === "all" || p.status === filter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.client.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = [
    { label: "Total", value: PROJECTS.length, color: "#e2e0f0" },
    { label: "Active", value: PROJECTS.filter(p => p.status === "active").length, color: "#85B7EB" },
    { label: "Completed", value: PROJECTS.filter(p => p.status === "completed").length, color: "#5DCAA5" },
    { label: "Overdue", value: PROJECTS.filter(p => p.status === "overdue").length, color: "#F09595" },
  ];

  const FILTERS: { key: ProjectStatus | "all"; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "review", label: "In review" },
    { key: "completed", label: "Completed" },
    { key: "overdue", label: "Overdue" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#13112a",
      color: "#e2e0f0",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: "28px 24px",
    }} className="projects-container">
      {/* Page header */}
      <div style={{ marginBottom: 22 }} className="projects-header">
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#f0eeff" }}>Projects</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#4d4c65" }}>Track your assigned projects, tasks, and milestones</p>
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }} className="projects-stats-card">
            <p style={{ margin: 0, fontSize: 10, color: "#4d4c65", textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>{s.label}</p>
            <p style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Two-column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "340px 1fr", gap: 16, alignItems: "start" }}>

        {/* Left: project list */}
        <div>
          {/* Filter + Search */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {FILTERS.map(f => (
                <button key={f.key} onClick={() => setFilter(f.key)} style={{
                  padding: "5px 11px", borderRadius: 99, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 500,
                  background: filter === f.key ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.04)",
                  color: filter === f.key ? "#d4c8ff" : "#4d4c65",
                  transition: "all .15s",
                }}>{f.label}</button>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 9, padding: "7px 12px" }}>
              <span style={{ fontSize: 13, color: "#4d4c65" }}>🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search projects or clients…"
                style={{ flex: 1, border: "none", background: "transparent", fontSize: 12, color: "#e2e0f0", outline: "none" }}
              />
            </div>
          </div>

          {filtered.length === 0
            ? <EmptyState icon="🔍" message="No projects match your search." />
            : filtered.map(p => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  selected={p.id === selectedId}
                  onClick={() => setSelectedId(p.id)}
                />
              ))
          }
        </div>

        {/* Right: detail panel */}
        <DetailPanel key={selectedProject.id} project={selectedProject} />
      </div>
    </div>
  );
}