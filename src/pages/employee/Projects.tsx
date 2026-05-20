import { useState, useRef } from "react";
import '../../styles/Employee/Projects.css';

type ProjectStatus = "active" | "review" | "completed" | "hold" | "overdue";
type TaskPriority = "high" | "medium" | "low";
type MilestoneStatus = "done" | "active" | "upcoming";
type ActiveTab = "tasks" | "milestones" | "team" | "activity" | "files";

interface TeamMember { id: number; initials: string; name: string; role: string; hours: number; color: string; textColor: string; }
interface Task { id: number; name: string; assignee: string; due: string; dueStatus: "ok"|"warn"|"late"|"done"; done: boolean; priority: TaskPriority; }
interface Milestone { id: number; name: string; date: string; status: MilestoneStatus; }
interface ActivityItem { id: number; icon: string; action: string; user: string; time: string; color: string; }
interface FileItem { id: number; name: string; type: string; size: string; uploadedBy: string; date: string; icon: string; }
interface Project { id: number; name: string; client: string; department: string; status: ProjectStatus; progress: number; deadline: string; tasksTotal: number; tasksDone: number; hoursLogged: number; daysLate?: number; team: TeamMember[]; tasks: Task[]; milestones: Milestone[]; activity: ActivityItem[]; files: FileItem[]; description: string; }

const PROJECTS: Project[] = [
  { id:1, name:"E-commerce Platform Redesign", client:"RetailCo", department:"Product & Design", status:"active", progress:68, deadline:"Jun 30, 2026", tasksTotal:20, tasksDone:14, hoursLogged:142,
    description:"Full redesign of the RetailCo online storefront including cart, checkout, and account flows.",
    team:[
      { id:1, initials:"SJ", name:"Sarah Johnson",  role:"Lead Designer",    hours:68, color:"rgba(168,85,247,0.3)",  textColor:"#c4b5fd" },
      { id:2, initials:"KP", name:"Karan Patel",    role:"UI Designer",      hours:42, color:"rgba(236,72,153,0.3)",  textColor:"#f9a8d4" },
      { id:3, initials:"AM", name:"Aisha Malik",    role:"UX Researcher",    hours:32, color:"rgba(52,211,153,0.25)", textColor:"#6ee7b7" },
      { id:4, initials:"JC", name:"James Carter",   role:"Project Manager",  hours:28, color:"rgba(251,191,36,0.25)", textColor:"#fde68a" },
    ],
    tasks:[
      { id:1, name:"Wireframe homepage layout",    assignee:"SJ", due:"Done",    dueStatus:"done", done:true,  priority:"high"   },
      { id:2, name:"Design component library",     assignee:"KP", due:"Done",    dueStatus:"done", done:true,  priority:"high"   },
      { id:3, name:"Prototype cart flow",          assignee:"SJ", due:"May 18",  dueStatus:"warn", done:false, priority:"high"   },
      { id:4, name:"Usability testing — round 2",  assignee:"AM", due:"May 22",  dueStatus:"warn", done:false, priority:"medium" },
      { id:5, name:"Final handoff to dev team",    assignee:"SJ", due:"Overdue", dueStatus:"late", done:false, priority:"high"   },
      { id:6, name:"Accessibility audit",          assignee:"AM", due:"Jun 5",   dueStatus:"ok",   done:false, priority:"medium" },
    ],
    milestones:[
      { id:1, name:"Kickoff & discovery",      date:"Mar 1, 2026",  status:"done"     },
      { id:2, name:"Design system delivered",  date:"Apr 10, 2026", status:"done"     },
      { id:3, name:"Prototype approved",       date:"May 25, 2026", status:"active"   },
      { id:4, name:"Dev handoff",              date:"Jun 10, 2026", status:"upcoming" },
      { id:5, name:"Final launch",             date:"Jun 30, 2026", status:"upcoming" },
    ],
    activity:[
      { id:1, icon:"✅", action:"Completed task: Design component library", user:"Karan Patel",  time:"2 hours ago", color:"rgba(52,211,153,0.2)"  },
      { id:2, icon:"📎", action:"Uploaded file: cart-prototype-v3.fig",     user:"Sarah Johnson", time:"5 hours ago", color:"rgba(168,85,247,0.2)"  },
      { id:3, icon:"💬", action:"Left a comment on Prototype cart flow",     user:"James Carter",  time:"Yesterday",   color:"rgba(251,191,36,0.2)"  },
      { id:4, icon:"🚩", action:"Milestone: Design system delivered",        user:"System",        time:"Apr 10",      color:"rgba(236,72,153,0.2)"  },
    ],
    files:[
      { id:1, name:"cart-prototype-v3.fig",  type:"Figma", size:"18.4 MB", uploadedBy:"Sarah Johnson", date:"May 14", icon:"🎨" },
      { id:2, name:"component-library.fig",  type:"Figma", size:"42.1 MB", uploadedBy:"Karan Patel",   date:"Apr 10", icon:"🎨" },
      { id:3, name:"ux-research-report.pdf", type:"PDF",   size:"3.2 MB",  uploadedBy:"Aisha Malik",   date:"Apr 5",  icon:"📄" },
      { id:4, name:"project-brief.docx",     type:"Word",  size:"0.8 MB",  uploadedBy:"James Carter",  date:"Mar 1",  icon:"📝" },
    ],
  },
  { id:2, name:"Mobile App v2 Launch", client:"Internal", department:"Engineering", status:"review", progress:91, deadline:"May 20, 2026", tasksTotal:23, tasksDone:21, hoursLogged:310,
    description:"Major version upgrade of the internal employee mobile app with new modules and redesigned navigation.",
    team:[
      { id:1, initials:"RB", name:"Riya Bose",     role:"Tech Lead",    hours:120, color:"rgba(168,85,247,0.3)",  textColor:"#c4b5fd" },
      { id:2, initials:"OM", name:"Omar Mansoor",  role:"Backend Dev",  hours:95,  color:"rgba(52,211,153,0.25)", textColor:"#6ee7b7" },
      { id:3, initials:"PL", name:"Priya Lal",     role:"QA Engineer",  hours:60,  color:"rgba(251,191,36,0.25)", textColor:"#fde68a" },
    ],
    tasks:[
      { id:1, name:"API integration — attendance module", assignee:"OM", due:"Done",    dueStatus:"done", done:true,  priority:"high" },
      { id:2, name:"Push notification system",            assignee:"RB", due:"Done",    dueStatus:"done", done:true,  priority:"high" },
      { id:3, name:"Final QA regression testing",         assignee:"PL", due:"May 17",  dueStatus:"warn", done:false, priority:"high" },
      { id:4, name:"App Store submission",                assignee:"RB", due:"May 19",  dueStatus:"warn", done:false, priority:"high" },
    ],
    milestones:[
      { id:1, name:"Feature freeze",  date:"Apr 30, 2026", status:"done"     },
      { id:2, name:"Beta release",    date:"May 7, 2026",  status:"done"     },
      { id:3, name:"QA sign-off",     date:"May 17, 2026", status:"active"   },
      { id:4, name:"App Store launch",date:"May 20, 2026", status:"upcoming" },
    ],
    activity:[
      { id:1, icon:"✅", action:"Completed: Push notification system", user:"Riya Bose", time:"1 day ago",  color:"rgba(168,85,247,0.2)" },
      { id:2, icon:"🐛", action:"Reported 3 bugs in QA round",         user:"Priya Lal", time:"2 days ago", color:"rgba(251,191,36,0.2)" },
    ],
    files:[
      { id:1, name:"app-v2-release-notes.pdf", type:"PDF",   size:"1.1 MB", uploadedBy:"Riya Bose", date:"May 10", icon:"📄" },
      { id:2, name:"qa-test-plan.xlsx",         type:"Excel", size:"0.5 MB", uploadedBy:"Priya Lal", date:"May 5",  icon:"📊" },
    ],
  },
  { id:3, name:"Brand Identity Refresh", client:"HealthPlus", department:"Marketing", status:"overdue", progress:44, deadline:"May 1, 2026", tasksTotal:18, tasksDone:8, hoursLogged:96, daysLate:13,
    description:"Comprehensive brand refresh for HealthPlus including logo, color palette, typography and brand guidelines.",
    team:[
      { id:1, initials:"TN", name:"Tara Nair",     role:"Brand Designer", hours:58, color:"rgba(236,72,153,0.3)",  textColor:"#f9a8d4" },
      { id:2, initials:"SJ", name:"Sarah Johnson", role:"Art Director",   hours:38, color:"rgba(168,85,247,0.3)",  textColor:"#c4b5fd" },
    ],
    tasks:[
      { id:1, name:"Logo concept exploration",    assignee:"TN", due:"Done",    dueStatus:"done", done:true,  priority:"high"   },
      { id:2, name:"Color palette finalization",  assignee:"TN", due:"Overdue", dueStatus:"late", done:false, priority:"high"   },
      { id:3, name:"Typography system",           assignee:"SJ", due:"Overdue", dueStatus:"late", done:false, priority:"medium" },
      { id:4, name:"Brand guidelines document",   assignee:"TN", due:"May 28",  dueStatus:"warn", done:false, priority:"high"   },
    ],
    milestones:[
      { id:1, name:"Client brief received",     date:"Mar 15, 2026", status:"done"     },
      { id:2, name:"Logo concepts presented",   date:"Apr 1, 2026",  status:"done"     },
      { id:3, name:"Brand guide delivery",      date:"May 1, 2026",  status:"active"   },
      { id:4, name:"Final approval",            date:"May 28, 2026", status:"upcoming" },
    ],
    activity:[
      { id:1, icon:"⚠️", action:"Project is 13 days overdue",          user:"System",    time:"Today",      color:"rgba(248,113,113,0.2)" },
      { id:2, icon:"💬", action:"Client requested revisions on logo",   user:"Tara Nair", time:"3 days ago", color:"rgba(236,72,153,0.2)"  },
    ],
    files:[{ id:1, name:"logo-concepts-v1.pdf", type:"PDF", size:"8.7 MB", uploadedBy:"Tara Nair", date:"Apr 1", icon:"📄" }],
  },
  { id:4, name:"Dashboard Analytics Module", client:"Internal", department:"Engineering", status:"completed", progress:100, deadline:"Apr 15, 2026", tasksTotal:28, tasksDone:28, hoursLogged:210,
    description:"Built the analytics dashboard module with real-time charts, KPI cards, and export functionality.",
    team:[
      { id:1, initials:"RB", name:"Riya Bose",    role:"Tech Lead",    hours:88, color:"rgba(168,85,247,0.3)",  textColor:"#c4b5fd" },
      { id:2, initials:"OM", name:"Omar Mansoor", role:"Backend Dev",  hours:72, color:"rgba(52,211,153,0.25)", textColor:"#6ee7b7" },
      { id:3, initials:"KP", name:"Karan Patel",  role:"UI Designer",  hours:50, color:"rgba(236,72,153,0.3)",  textColor:"#f9a8d4" },
    ],
    tasks:[
      { id:1, name:"Chart component library",   assignee:"KP", due:"Done", dueStatus:"done", done:true, priority:"high"   },
      { id:2, name:"Real-time data pipeline",   assignee:"OM", due:"Done", dueStatus:"done", done:true, priority:"high"   },
      { id:3, name:"Export to CSV/PDF",         assignee:"RB", due:"Done", dueStatus:"done", done:true, priority:"medium" },
      { id:4, name:"Performance optimisation",  assignee:"RB", due:"Done", dueStatus:"done", done:true, priority:"medium" },
    ],
    milestones:[
      { id:1, name:"Architecture approved", date:"Feb 10, 2026", status:"done" },
      { id:2, name:"Alpha release",         date:"Mar 20, 2026", status:"done" },
      { id:3, name:"QA completed",          date:"Apr 10, 2026", status:"done" },
      { id:4, name:"Production launch",     date:"Apr 15, 2026", status:"done" },
    ],
    activity:[
      { id:1, icon:"🎉", action:"Project marked as completed!", user:"System",    time:"Apr 15", color:"rgba(52,211,153,0.2)"  },
      { id:2, icon:"✅", action:"All 28 tasks completed",       user:"Riya Bose", time:"Apr 14", color:"rgba(168,85,247,0.2)"  },
    ],
    files:[
      { id:1, name:"analytics-module-docs.pdf", type:"PDF",  size:"5.3 MB", uploadedBy:"Riya Bose",    date:"Apr 15", icon:"📄" },
      { id:2, name:"api-spec.yaml",             type:"YAML", size:"0.2 MB", uploadedBy:"Omar Mansoor", date:"Feb 12", icon:"⚙️" },
    ],
  },
];

// ── Theme config ────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<ProjectStatus, { label:string; bg:string; text:string; bar:string }> = {
  active:    { label:"Active",    bg:"rgba(96,165,250,0.18)",  text:"#93c5fd", bar:"linear-gradient(90deg,#60a5fa,#a78bfa)" },
  review:    { label:"In review", bg:"rgba(251,191,36,0.18)",  text:"#fde68a", bar:"linear-gradient(90deg,#f59e0b,#ec4899)" },
  completed: { label:"Completed", bg:"rgba(52,211,153,0.18)",  text:"#6ee7b7", bar:"linear-gradient(90deg,#10b981,#06b6d4)" },
  hold:      { label:"On hold",   bg:"rgba(107,114,128,0.18)", text:"#9ca3af", bar:"linear-gradient(90deg,#6b7280,#9ca3af)" },
  overdue:   { label:"Overdue",   bg:"rgba(248,113,113,0.18)", text:"#fca5a5", bar:"linear-gradient(90deg,#ef4444,#f97316)" },
};

const DUE_CONFIG = {
  ok:   { bg:"rgba(52,211,153,0.15)",  text:"#6ee7b7" },
  warn: { bg:"rgba(251,191,36,0.15)",  text:"#fde68a" },
  late: { bg:"rgba(248,113,113,0.15)", text:"#fca5a5" },
  done: { bg:"rgba(168,85,247,0.12)",  text:"rgba(196,181,253,0.5)" },
};

const PRIORITY_CONFIG: Record<TaskPriority,{ color:string; label:string }> = {
  high:   { color:"#f87171", label:"High" },
  medium: { color:"#fbbf24", label:"Med"  },
  low:    { color:"#34d399", label:"Low"  },
};

const MILESTONE_CONFIG: Record<MilestoneStatus,{ dot:string; text:string; label:string }> = {
  done:     { dot:"#34d399", text:"#6ee7b7", label:"Completed"   },
  active:   { dot:"#a78bfa", text:"#c4b5fd", label:"In progress" },
  upcoming: { dot:"rgba(255,255,255,0.15)", text:"rgba(255,255,255,0.3)", label:"Upcoming" },
};

// shared text colors
const T = { primary:"#f1eeff", secondary:"#c4b5fd", muted:"rgba(196,181,253,0.45)", dim:"rgba(196,181,253,0.25)" };

// ── Shared small components ─────────────────────────────────────────────────
function StatusBadge({ status }: { status: ProjectStatus }) {
  const cfg = STATUS_CONFIG[status];
  return <span style={{ display:"inline-block", padding:"3px 11px", borderRadius:99, fontSize:11, fontWeight:700, letterSpacing:.4, background:cfg.bg, color:cfg.text }}>{cfg.label}</span>;
}

function AvatarCircle({ initials, color, textColor, size=28 }: { initials:string; color:string; textColor:string; size?:number }) {
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:color, color:textColor, display:"flex", alignItems:"center", justifyContent:"center", fontSize:size*.35, fontWeight:700, flexShrink:0, border:"1.5px solid rgba(255,255,255,0.1)" }}>
      {initials}
    </div>
  );
}

function ProgressBar({ pct, bar }: { pct:number; bar:string }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
      <div style={{ flex:1, height:6, borderRadius:99, background:"rgba(255,255,255,0.07)" }}>
        <div style={{ height:"100%", borderRadius:99, width:`${pct}%`, background:bar, transition:"width .5s ease", boxShadow:`0 0 8px rgba(168,85,247,0.4)` }} />
      </div>
      <span style={{ fontSize:11, fontWeight:700, color:T.secondary, minWidth:28, textAlign:"right" }}>{pct}%</span>
    </div>
  );
}

function SectionLabel({ children }: { children:React.ReactNode }) {
  return <p style={{ fontSize:10, fontWeight:700, color:T.muted, letterSpacing:1.1, textTransform:"uppercase", marginBottom:14 }}>{children}</p>;
}

function EmptyState({ icon, message }: { icon:string; message:string }) {
  return (
    <div style={{ padding:"36px 0", textAlign:"center" }}>
      <div style={{ fontSize:30, marginBottom:10 }}>{icon}</div>
      <p style={{ fontSize:13, color:T.muted }}>{message}</p>
    </div>
  );
}

// ── Add Task Modal ──────────────────────────────────────────────────────────
function AddTaskModal({ onClose, onAdd }: { onClose:()=>void; onAdd:(t:Omit<Task,"id">)=>void }) {
  const [name, setName] = useState("");
  const [assignee, setAssignee] = useState("");
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [err, setErr] = useState("");

  const inputStyle: React.CSSProperties = {
    width:"100%", padding:"9px 13px", borderRadius:9, fontSize:13,
    background:"rgba(255,255,255,0.06)", border:"1px solid rgba(196,132,252,0.2)",
    color:T.primary, outline:"none", boxSizing:"border-box", marginBottom:12,
  };

  const submit = () => {
    if (!name.trim()) { setErr("Task name is required."); return; }
    onAdd({ name:name.trim(), assignee:assignee||"—", due:due||"No date", dueStatus:"ok", done:false, priority });
    onClose();
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200 }} onClick={onClose}>
      <div style={{ background:"linear-gradient(135deg,#1e0640,#2a0a50)", border:"1px solid rgba(196,132,252,0.3)", borderRadius:18, padding:26, width:370, boxShadow:"0 24px 60px rgba(0,0,0,0.7)" }} onClick={e=>e.stopPropagation()}>
        <h3 style={{ margin:"0 0 20px", fontSize:16, fontWeight:700, color:T.primary }}>➕ Add new task</h3>
        <label style={{ display:"block", fontSize:10, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:.8, fontWeight:700 }}>Task name</label>
        <input style={inputStyle} value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Review design mockups" />
        <label style={{ display:"block", fontSize:10, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:.8, fontWeight:700 }}>Assignee initials</label>
        <input style={inputStyle} value={assignee} onChange={e=>setAssignee(e.target.value)} placeholder="e.g. SJ" maxLength={3} />
        <label style={{ display:"block", fontSize:10, color:T.muted, marginBottom:5, textTransform:"uppercase", letterSpacing:.8, fontWeight:700 }}>Due date</label>
        <input style={inputStyle} value={due} onChange={e=>setDue(e.target.value)} placeholder="e.g. Jun 15" />
        <label style={{ display:"block", fontSize:10, color:T.muted, marginBottom:8, textTransform:"uppercase", letterSpacing:.8, fontWeight:700 }}>Priority</label>
        <div style={{ display:"flex", gap:8, marginBottom:18 }}>
          {(["high","medium","low"] as TaskPriority[]).map(p=>(
            <button key={p} onClick={()=>setPriority(p)} style={{ flex:1, padding:"8px 0", borderRadius:9, fontSize:12, fontWeight:700, cursor:"pointer", textTransform:"capitalize", border:`1px solid ${priority===p ? PRIORITY_CONFIG[p].color : "rgba(255,255,255,0.1)"}`, background:priority===p ? `${PRIORITY_CONFIG[p].color}22` : "transparent", color:priority===p ? PRIORITY_CONFIG[p].color : T.muted }}>{p}</button>
          ))}
        </div>
        {err && <p style={{ fontSize:12, color:"#f87171", marginBottom:10 }}>{err}</p>}
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={onClose} style={{ flex:1, padding:"10px 0", borderRadius:10, border:"1px solid rgba(196,132,252,0.2)", background:"transparent", color:T.muted, cursor:"pointer", fontSize:13 }}>Cancel</button>
          <button onClick={submit} style={{ flex:1, padding:"10px 0", borderRadius:10, border:"none", background:"linear-gradient(135deg,#EC4899,#a855f7)", color:"#fff", cursor:"pointer", fontSize:13, fontWeight:700, boxShadow:"0 4px 16px rgba(236,72,153,0.35)" }}>Add task</button>
        </div>
      </div>
    </div>
  );
}

// ── Project Card ────────────────────────────────────────────────────────────
function ProjectCard({ project, selected, onClick }: { project:Project; selected:boolean; onClick:()=>void }) {
  const cfg = STATUS_CONFIG[project.status];
  return (
    <div onClick={onClick} style={{
      background: selected ? "linear-gradient(135deg,rgba(168,85,247,0.2),rgba(236,72,153,0.12))" : "rgba(255,255,255,0.03)",
      border:`1px solid ${selected ? "rgba(196,132,252,0.45)" : "rgba(255,255,255,0.08)"}`,
      borderRadius:14, padding:"16px 18px", cursor:"pointer", transition:"all .18s", marginBottom:10,
      boxShadow: selected ? "0 4px 24px rgba(168,85,247,0.2)" : "none",
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <div style={{ flex:1, minWidth:0, paddingRight:10 }}>
          <p style={{ margin:0, fontSize:14, fontWeight:700, color:T.primary, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{project.name}</p>
          <p style={{ margin:"3px 0 0", fontSize:11, color:T.muted }}>{project.department} · {project.client}</p>
        </div>
        <StatusBadge status={project.status} />
      </div>
      <ProgressBar pct={project.progress} bar={cfg.bar} />
      <div style={{ display:"flex", gap:12, marginTop:10, flexWrap:"wrap", alignItems:"center" }}>
        <span style={{ fontSize:11, color:T.muted }}>📅 {project.deadline}</span>
        <span style={{ fontSize:11, color:T.muted }}>✅ {project.tasksDone}/{project.tasksTotal}</span>
        <span style={{ fontSize:11, color:T.muted }}>🕐 {project.hoursLogged} hrs</span>
        {project.daysLate
          ? <span style={{ marginLeft:"auto", fontSize:11, color:"#fca5a5", fontWeight:700 }}>⚠ {project.daysLate}d late</span>
          : <div style={{ marginLeft:"auto", display:"flex" }}>
              {project.team.slice(0,3).map((m,i)=>(
                <div key={m.id} style={{ marginLeft:i>0?-7:0 }}>
                  <AvatarCircle initials={m.initials} color={m.color} textColor={m.textColor} size={22} />
                </div>
              ))}
              {project.team.length>3 && <div style={{ marginLeft:-7, width:22, height:22, borderRadius:"50%", background:"rgba(168,85,247,0.25)", color:T.secondary, fontSize:9, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center" }}>+{project.team.length-3}</div>}
            </div>
        }
      </div>
    </div>
  );
}

// ── Tab components ──────────────────────────────────────────────────────────
function TasksTab({ project, tasks, setTasks }: { project:Project; tasks:Task[]; setTasks:(t:Task[])=>void }) {
  const [showModal, setShowModal] = useState(false);
  const toggleTask = (id:number) => setTasks(tasks.map(t=>t.id===id?{...t,done:!t.done,dueStatus:!t.done?"done":"ok"}:t));
  const addTask = (task:Omit<Task,"id">) => setTasks([...tasks,{...task,id:Date.now()}]);
  const deleteTask = (id:number) => setTasks(tasks.filter(t=>t.id!==id));
  return (
    <>
      {showModal && <AddTaskModal onClose={()=>setShowModal(false)} onAdd={addTask} />}
      <SectionLabel>Task breakdown — {tasks.filter(t=>t.done).length}/{tasks.length} done</SectionLabel>
      {tasks.length===0 && <EmptyState icon="📋" message="No tasks yet. Add your first one!" />}
      {tasks.map(task=>(
        <div key={task.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
          <div onClick={()=>toggleTask(task.id)} style={{ width:18, height:18, borderRadius:5, flexShrink:0, cursor:"pointer", border:`1.5px solid ${task.done?"#34d399":"rgba(196,132,252,0.3)"}`, background:task.done?"rgba(52,211,153,0.18)":"transparent", display:"flex", alignItems:"center", justifyContent:"center", transition:"all .15s" }}>
            {task.done && <span style={{ fontSize:10, color:"#34d399" }}>✓</span>}
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <span style={{ fontSize:13, color:task.done?T.dim:T.primary, textDecoration:task.done?"line-through":"none" }}>{task.name}</span>
          </div>
          <span style={{ fontSize:9, padding:"2px 7px", borderRadius:4, fontWeight:700, background:`${PRIORITY_CONFIG[task.priority].color}22`, color:PRIORITY_CONFIG[task.priority].color }}>{PRIORITY_CONFIG[task.priority].label}</span>
          <span style={{ fontSize:11, color:T.muted, minWidth:22, textAlign:"center" }}>{task.assignee}</span>
          <span style={{ fontSize:10, padding:"2px 9px", borderRadius:99, fontWeight:600, background:DUE_CONFIG[task.dueStatus].bg, color:DUE_CONFIG[task.dueStatus].text, minWidth:48, textAlign:"center" }}>{task.due}</span>
          <button onClick={()=>deleteTask(task.id)} style={{ background:"none", border:"none", color:T.dim, cursor:"pointer", fontSize:13, padding:"0 2px", lineHeight:1, flexShrink:0, transition:"color .15s" }}
            onMouseEnter={e=>(e.currentTarget.style.color="#f87171")} onMouseLeave={e=>(e.currentTarget.style.color=T.dim)}>✕</button>
        </div>
      ))}
      <button onClick={()=>setShowModal(true)} style={{ marginTop:14, padding:"9px 16px", borderRadius:9, border:"1px dashed rgba(196,132,252,0.3)", background:"rgba(168,85,247,0.08)", color:"#c4b5fd", cursor:"pointer", fontSize:12, fontWeight:600 }}>+ Add task</button>
    </>
  );
}

function MilestonesTab({ milestones }: { milestones:Milestone[] }) {
  return (
    <>
      <SectionLabel>Project milestones</SectionLabel>
      <div style={{ position:"relative", paddingLeft:24 }}>
        <div style={{ position:"absolute", left:5, top:6, bottom:6, width:1.5, background:"rgba(255,255,255,0.07)", borderRadius:99 }} />
        {milestones.map((m,i)=>{
          const cfg=MILESTONE_CONFIG[m.status];
          return (
            <div key={m.id} style={{ position:"relative", marginBottom:i<milestones.length-1?16:0 }}>
              <div style={{ position:"absolute", left:-20, top:4, width:11, height:11, borderRadius:"50%", background:cfg.dot, boxShadow:m.status==="active"?`0 0 10px ${cfg.dot}`:m.status==="done"?"0 0 6px rgba(52,211,153,0.5)":"none", border:"1.5px solid rgba(255,255,255,0.1)" }} />
              <div style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:10, padding:"10px 14px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:13, fontWeight:500, color:m.status==="upcoming"?T.muted:T.primary }}>{m.name}</span>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontSize:11, color:T.muted }}>{m.date}</span>
                    <span style={{ fontSize:10, padding:"2px 9px", borderRadius:99, fontWeight:700, background:`${cfg.dot}22`, color:cfg.text }}>{cfg.label}</span>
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

function TeamTab({ team }: { team:TeamMember[] }) {
  const total=team.reduce((s,m)=>s+m.hours,0);
  return (
    <>
      <SectionLabel>Team members — {team.length} people · {total} hrs total</SectionLabel>
      {team.map(member=>(
        <div key={member.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"11px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
          <AvatarCircle initials={member.initials} color={member.color} textColor={member.textColor} size={36} />
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontSize:13, fontWeight:700, color:T.primary }}>{member.name}</p>
            <p style={{ margin:"2px 0 0", fontSize:11, color:T.muted }}>{member.role}</p>
          </div>
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontSize:13, fontWeight:700, color:"#c4b5fd" }}>{member.hours} hrs</p>
            <div style={{ height:3, borderRadius:99, background:"rgba(255,255,255,0.07)", width:80, marginTop:5 }}>
              <div style={{ height:"100%", borderRadius:99, width:`${Math.round((member.hours/total)*100)}%`, background:member.textColor }} />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

function ActivityTab({ activity }: { activity:ActivityItem[] }) {
  if(activity.length===0) return <EmptyState icon="📭" message="No recent activity." />;
  return (
    <>
      <SectionLabel>Recent activity</SectionLabel>
      {activity.map(item=>(
        <div key={item.id} style={{ display:"flex", gap:12, padding:"10px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ width:34, height:34, borderRadius:"50%", background:item.color, border:"1px solid rgba(255,255,255,0.08)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, flexShrink:0 }}>{item.icon}</div>
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontSize:13, color:T.secondary, lineHeight:1.5 }}>{item.action}</p>
            <p style={{ margin:"3px 0 0", fontSize:11, color:T.muted }}>{item.user} · {item.time}</p>
          </div>
        </div>
      ))}
    </>
  );
}

function FilesTab({ files }: { files:FileItem[] }) {
  const fileInput=useRef<HTMLInputElement>(null);
  const [localFiles,setLocalFiles]=useState(files);
  const handleUpload=(e:React.ChangeEvent<HTMLInputElement>)=>{
    const file=e.target.files?.[0]; if(!file) return;
    setLocalFiles(prev=>[...prev,{ id:Date.now(), name:file.name, type:file.name.split(".").pop()?.toUpperCase()||"FILE", size:`${(file.size/1024/1024).toFixed(1)} MB`, uploadedBy:"You", date:"Just now", icon:"📎" }]);
  };
  if(localFiles.length===0) return (
    <div style={{ padding:"36px 0", textAlign:"center" }}>
      <div style={{ fontSize:30, marginBottom:10 }}>📂</div>
      <p style={{ fontSize:13, color:T.muted, marginBottom:14 }}>No files uploaded yet.</p>
      <button onClick={()=>fileInput.current?.click()} style={{ padding:"9px 20px", borderRadius:9, border:"1px dashed rgba(196,132,252,0.3)", background:"rgba(168,85,247,0.08)", color:"#c4b5fd", cursor:"pointer", fontSize:12, fontWeight:600 }}>Upload first file</button>
      <input ref={fileInput} type="file" style={{ display:"none" }} onChange={handleUpload} />
    </div>
  );
  return (
    <>
      <SectionLabel>File attachments — {localFiles.length} files</SectionLabel>
      {localFiles.map(f=>(
        <div key={f.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
          <span style={{ fontSize:20 }}>{f.icon}</span>
          <div style={{ flex:1, minWidth:0 }}>
            <p style={{ margin:0, fontSize:13, color:T.primary, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{f.name}</p>
            <p style={{ margin:"2px 0 0", fontSize:11, color:T.muted }}>{f.uploadedBy} · {f.date}</p>
          </div>
          <span style={{ fontSize:10, padding:"2px 8px", borderRadius:4, background:"rgba(168,85,247,0.15)", color:"#c4b5fd", fontWeight:700 }}>{f.type}</span>
          <span style={{ fontSize:11, color:T.muted }}>{f.size}</span>
          <button style={{ background:"none", border:"none", color:T.muted, cursor:"pointer", fontSize:13 }}>⬇</button>
        </div>
      ))}
      <button onClick={()=>fileInput.current?.click()} style={{ marginTop:14, padding:"9px 16px", borderRadius:9, border:"1px dashed rgba(196,132,252,0.3)", background:"rgba(168,85,247,0.08)", color:"#c4b5fd", cursor:"pointer", fontSize:12, fontWeight:600 }}>+ Upload file</button>
      <input ref={fileInput} type="file" style={{ display:"none" }} onChange={handleUpload} />
    </>
  );
}

// ── Detail Panel ────────────────────────────────────────────────────────────
function DetailPanel({ project }: { project:Project }) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("tasks");
  const [tasks, setTasks] = useState<Task[]>(project.tasks);
  const cfg = STATUS_CONFIG[project.status];
  const TABS: { key:ActiveTab; label:string; icon:string }[] = [
    { key:"tasks",      label:"Tasks",      icon:"✅" },
    { key:"milestones", label:"Milestones", icon:"🚩" },
    { key:"team",       label:"Team",       icon:"👥" },
    { key:"activity",   label:"Activity",   icon:"⚡" },
    { key:"files",      label:"Files",      icon:"📎" },
  ];
  return (
    <div style={{ background:"linear-gradient(135deg,rgba(168,85,247,0.1),rgba(236,72,153,0.06))", border:"1px solid rgba(196,132,252,0.2)", borderRadius:18, padding:"22px 24px", boxShadow:"0 8px 32px rgba(0,0,0,0.3)" }}>
      {/* Header */}
      <div style={{ marginBottom:18 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, marginBottom:6 }}>
          <h2 style={{ margin:0, fontSize:18, fontWeight:800, color:T.primary, letterSpacing:"-0.3px" }}>{project.name}</h2>
          <StatusBadge status={project.status} />
        </div>
        <p style={{ margin:"4px 0 12px", fontSize:12, color:T.muted, lineHeight:1.6 }}>{project.description}</p>
        <ProgressBar pct={project.progress} bar={cfg.bar} />
        <div style={{ display:"flex", gap:20, marginTop:14, flexWrap:"wrap" }}>
          {[
            { label:"Deadline",    value:project.deadline },
            { label:"Tasks done",  value:`${tasks.filter(t=>t.done).length}/${project.tasksTotal}` },
            { label:"Hours logged",value:`${project.hoursLogged} hrs` },
            { label:"Team size",   value:`${project.team.length} members` },
          ].map(m=>(
            <div key={m.label}>
              <p style={{ margin:0, fontSize:9, color:T.muted, textTransform:"uppercase", letterSpacing:.8, fontWeight:700 }}>{m.label}</p>
              <p style={{ margin:"3px 0 0", fontSize:14, fontWeight:700, color:T.secondary }}>{m.value}</p>
            </div>
          ))}
        </div>
      </div>
      {/* Tabs */}
      <div style={{ display:"flex", borderBottom:"1px solid rgba(196,132,252,0.15)", marginBottom:18, gap:2 }}>
        {TABS.map(t=>(
          <button key={t.key} onClick={()=>setActiveTab(t.key)} style={{ padding:"9px 13px", border:"none", borderBottom:`2px solid ${activeTab===t.key?"#EC4899":"transparent"}`, background:"transparent", color:activeTab===t.key?"#f9a8d4":T.muted, cursor:"pointer", fontSize:12, fontWeight:activeTab===t.key?700:400, marginBottom:-1, transition:"all .15s", display:"flex", alignItems:"center", gap:5 }}>
            <span style={{ fontSize:11 }}>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>
      {activeTab==="tasks"      && <TasksTab project={project} tasks={tasks} setTasks={setTasks} />}
      {activeTab==="milestones" && <MilestonesTab milestones={project.milestones} />}
      {activeTab==="team"       && <TeamTab team={project.team} />}
      {activeTab==="activity"   && <ActivityTab activity={project.activity} />}
      {activeTab==="files"      && <FilesTab files={project.files} />}
    </div>
  );
}

// ── Main ────────────────────────────────────────────────────────────────────
export default function ProjectsSection() {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [filter, setFilter] = useState<ProjectStatus|"all">("all");
  const [search, setSearch] = useState("");
  const selectedProject = PROJECTS.find(p=>p.id===selectedId) ?? PROJECTS[0];
  const filtered = PROJECTS.filter(p=>{
    const matchStatus = filter==="all" || p.status===filter;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.client.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = [
    { label:"Total",     value:PROJECTS.length,                                    accent:"#c4b5fd" },
    { label:"Active",    value:PROJECTS.filter(p=>p.status==="active").length,     accent:"#93c5fd" },
    { label:"Completed", value:PROJECTS.filter(p=>p.status==="completed").length,  accent:"#6ee7b7" },
    { label:"Overdue",   value:PROJECTS.filter(p=>p.status==="overdue").length,    accent:"#fca5a5" },
  ];

  const FILTERS: { key:ProjectStatus|"all"; label:string }[] = [
    { key:"all",       label:"All"       },
    { key:"active",    label:"Active"    },
    { key:"review",    label:"In review" },
    { key:"completed", label:"Completed" },
    { key:"overdue",   label:"Overdue"   },
  ];

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#12002a 0%,#1e0640 25%,#2a0a50 50%,#1a0435 75%,#0f0025 100%)", color:T.primary, fontFamily:"'Poppins','Segoe UI',sans-serif", padding:"28px 28px" }}>

      {/* Page header */}
      <div style={{ marginBottom:24 }}>
        <h1 style={{ margin:0, fontSize:32, fontWeight:800, letterSpacing:"-0.8px", background:"linear-gradient(135deg,#ffffff 0%,#e9d5ff 40%,#EC4899 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text" }}>Projects</h1>
        <p style={{ margin:"5px 0 0", fontSize:13, color:T.muted }}>Track your assigned projects, tasks, and milestones</p>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:22 }}>
        {stats.map(s=>(
          <div key={s.label} style={{ background:"linear-gradient(135deg,rgba(168,85,247,0.18),rgba(236,72,153,0.1))", border:"1px solid rgba(196,132,252,0.25)", borderRadius:14, padding:"16px 18px", boxShadow:"0 4px 20px rgba(168,85,247,0.15)" }}>
            <p style={{ margin:0, fontSize:10, color:T.muted, textTransform:"uppercase", letterSpacing:.9, fontWeight:700 }}>{s.label}</p>
            <p style={{ margin:"6px 0 0", fontSize:28, fontWeight:800, color:s.accent, lineHeight:1 }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Two-column layout */}
      <div style={{ display:"grid", gridTemplateColumns:"340px 1fr", gap:18, alignItems:"start" }}>

        {/* Left list */}
        <div>
          <div style={{ marginBottom:14 }}>
            <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:10 }}>
              {FILTERS.map(f=>(
                <button key={f.key} onClick={()=>setFilter(f.key)} style={{ padding:"5px 13px", borderRadius:99, border:"none", cursor:"pointer", fontSize:11, fontWeight:600, transition:"all .15s", background:filter===f.key?"linear-gradient(135deg,#EC4899,#a855f7)":"rgba(255,255,255,0.05)", color:filter===f.key?"#fff":T.muted, boxShadow:filter===f.key?"0 2px 12px rgba(236,72,153,0.3)":"none" }}>{f.label}</button>
              ))}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.05)", border:"1px solid rgba(196,132,252,0.2)", borderRadius:10, padding:"8px 13px" }}>
              <span style={{ fontSize:13, color:T.muted }}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search projects or clients…" style={{ flex:1, border:"none", background:"transparent", fontSize:12, color:T.primary, outline:"none" }} />
            </div>
          </div>
          {filtered.length===0
            ? <EmptyState icon="🔍" message="No projects match your search." />
            : filtered.map(p=><ProjectCard key={p.id} project={p} selected={p.id===selectedId} onClick={()=>setSelectedId(p.id)} />)
          }
        </div>

        {/* Right detail */}
        <DetailPanel key={selectedProject.id} project={selectedProject} />
      </div>
    </div>
  );
}