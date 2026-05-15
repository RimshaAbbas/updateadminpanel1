import { useState, useEffect } from "react";
import "../../styles/Employee/Shift.css";

// ── Types ──────────────────────────────────────────────────────────────────
type ShiftType = "morning" | "evening" | "night" | "off";
type SwapStatus = "pending" | "approved" | "declined";
type ActiveTab = "schedule" | "upcoming" | "swaps" | "history" | "summary";

interface Shift {
  id: number;
  type: ShiftType;
  date: string;           // display string e.g. "Mon, May 12"
  dateKey: string;        // sort key e.g. "2026-05-12"
  start: string;
  end: string;
  hours: number;
  location: string;
  isToday?: boolean;
  note?: string;
}

interface TeamMember {
  id: number;
  name: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  shifts: Record<string, ShiftType>; // dateKey → ShiftType
}

interface SwapRequest {
  id: number;
  fromMember: { name: string; initials: string; avatarBg: string; avatarText: string };
  theirShift: { date: string; type: ShiftType; time: string };
  yourShift:  { date: string; type: ShiftType; time: string };
  status: SwapStatus;
  sentAt: string;
}

interface HistoryEntry extends Shift {
  managerNote?: string;
  overtime?: number;
}

// ── Constants ──────────────────────────────────────────────────────────────
const SHIFT_CONFIG: Record<ShiftType, {
  label: string; time: string; bg: string; text: string; iconBg: string; icon: string
}> = {
  morning: { label: "Morning", time: "9:00 AM – 5:00 PM", bg: "rgba(55,138,221,0.15)", text: "#85B7EB", iconBg: "rgba(55,138,221,0.12)", icon: "☀️" },
  evening: { label: "Evening", time: "2:00 PM – 10:00 PM", bg: "rgba(186,117,23,0.15)", text: "#EF9F27", iconBg: "rgba(186,117,23,0.12)", icon: "🌅" },
  night:   { label: "Night",   time: "10:00 PM – 6:00 AM", bg: "rgba(124,58,237,0.18)", text: "#AFA9EC", iconBg: "rgba(124,58,237,0.12)", icon: "🌙" },
  off:     { label: "Day off", time: "—",                  bg: "rgba(255,255,255,0.03)", text: "#4d4c65", iconBg: "rgba(255,255,255,0.04)", icon: "—" },
};

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ── Mock Data ──────────────────────────────────────────────────────────────
const MY_UPCOMING: Shift[] = [
  { id: 1, type: "morning", date: "Thu, May 15", dateKey: "2026-05-15", start: "9:00 AM", end: "5:00 PM",  hours: 8, location: "Product floor",  isToday: true },
  { id: 2, type: "morning", date: "Fri, May 16", dateKey: "2026-05-16", start: "9:00 AM", end: "5:00 PM",  hours: 8, location: "Product floor" },
  { id: 3, type: "evening", date: "Wed, May 21", dateKey: "2026-05-21", start: "2:00 PM", end: "10:00 PM", hours: 8, location: "Operations" },
  { id: 4, type: "night",   date: "Thu, May 22", dateKey: "2026-05-22", start: "10:00 PM",end: "6:00 AM",  hours: 8, location: "Security" },
  { id: 5, type: "morning", date: "Fri, May 23", dateKey: "2026-05-23", start: "9:00 AM", end: "5:00 PM",  hours: 8, location: "Product floor" },
];

const MY_SCHEDULE: Record<string, ShiftType> = {
  "2026-05-12": "morning", "2026-05-13": "morning", "2026-05-14": "evening",
  "2026-05-15": "morning", "2026-05-16": "morning",
  "2026-05-17": "off",     "2026-05-18": "off",
};

const TEAM: TeamMember[] = [
  {
    id: 1, name: "Karan Patel", initials: "KP", avatarBg: "rgba(124,58,237,0.2)", avatarText: "#AFA9EC",
    shifts: {
      "2026-05-12": "evening", "2026-05-13": "off",     "2026-05-14": "morning",
      "2026-05-15": "evening", "2026-05-16": "night",   "2026-05-17": "morning", "2026-05-18": "off",
    },
  },
  {
    id: 2, name: "Aisha Malik", initials: "AM", avatarBg: "rgba(29,158,117,0.2)", avatarText: "#5DCAA5",
    shifts: {
      "2026-05-12": "night",   "2026-05-13": "night",   "2026-05-14": "off",
      "2026-05-15": "off",     "2026-05-16": "evening",  "2026-05-17": "night",  "2026-05-18": "night",
    },
  },
  {
    id: 3, name: "James Carter", initials: "JC", avatarBg: "rgba(212,83,126,0.2)", avatarText: "#ED93B1",
    shifts: {
      "2026-05-12": "morning", "2026-05-13": "evening",  "2026-05-14": "morning",
      "2026-05-15": "morning", "2026-05-16": "off",       "2026-05-17": "evening","2026-05-18": "morning",
    },
  },
];

const WEEK_KEYS = [
  "2026-05-12","2026-05-13","2026-05-14","2026-05-15","2026-05-16","2026-05-17","2026-05-18",
];

const SWAP_REQUESTS: SwapRequest[] = [
  {
    id: 1,
    fromMember: { name: "Karan Patel", initials: "KP", avatarBg: "rgba(124,58,237,0.2)", avatarText: "#AFA9EC" },
    theirShift: { date: "Fri, May 16", type: "night",   time: "10 PM–6 AM" },
    yourShift:  { date: "Fri, May 16", type: "morning", time: "9 AM–5 PM"  },
    status: "pending",
    sentAt: "2 hours ago",
  },
  {
    id: 2,
    fromMember: { name: "Aisha Malik", initials: "AM", avatarBg: "rgba(29,158,117,0.2)", avatarText: "#5DCAA5" },
    theirShift: { date: "Sat, May 17", type: "night",   time: "10 PM–6 AM" },
    yourShift:  { date: "Sat, May 17", type: "off",     time: "Day off"     },
    status: "pending",
    sentAt: "Yesterday",
  },
];

const HISTORY: HistoryEntry[] = [
  { id: 10, type: "morning", date: "Wed, May 14", dateKey: "2026-05-14", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Operations",    managerNote: "Covered for Karan" },
  { id: 11, type: "morning", date: "Tue, May 13", dateKey: "2026-05-13", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Product floor" },
  { id: 12, type: "morning", date: "Mon, May 12", dateKey: "2026-05-12", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Product floor" },
  { id: 13, type: "evening", date: "Fri, May 9",  dateKey: "2026-05-09", start: "2:00 PM",  end: "10:00 PM",  hours: 8, location: "Operations",    overtime: 1 },
  { id: 14, type: "night",   date: "Thu, May 8",  dateKey: "2026-05-08", start: "10:00 PM", end: "6:00 AM",   hours: 8, location: "Security" },
  { id: 15, type: "morning", date: "Wed, May 7",  dateKey: "2026-05-07", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Product floor" },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function ShiftPill({ type, compact = false }: { type: ShiftType; compact?: boolean }) {
  const cfg = SHIFT_CONFIG[type];
  if (type === "off") return (
    <span style={{ fontSize: 10, color: "#4d4c65", display: "block", padding: "4px 2px", textAlign: "center" }}>Off</span>
  );
  return (
    <span style={{
      display: "block", padding: compact ? "3px 2px" : "4px 6px",
      borderRadius: 6, background: cfg.bg, color: cfg.text,
      fontSize: 10, fontWeight: 600, lineHeight: 1.35, textAlign: "center",
    }}>
      {cfg.label}{!compact && <><br /><span style={{ fontWeight: 400 }}>{cfg.time.split("–")[0].trim()}</span></>}
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: 10, fontWeight: 700, color: "#4d4c65", letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>
      {children}
    </p>
  );
}

function Avatar({ initials, bg, text, size = 32 }: { initials: string; bg: string; text: string; size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: bg, color: text, fontWeight: 600,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.34, flexShrink: 0,
      border: "1.5px solid rgba(255,255,255,0.06)",
    }}>{initials}</div>
  );
}

// ── Weekly Grid ────────────────────────────────────────────────────────────
function WeeklyGrid() {
  const rows = [
    { label: "You", initials: "Me", bg: "rgba(55,138,221,0.15)", text: "#85B7EB", shifts: MY_SCHEDULE },
    ...TEAM.map(m => ({ label: m.name.split(" ")[0], initials: m.initials, bg: m.avatarBg, text: m.avatarText, shifts: m.shifts })),
  ];

  const cell: React.CSSProperties = {
    padding: "5px 4px",
    borderRight: "1px solid rgba(255,255,255,0.05)",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  };

  return (
    <div style={{ overflowX: "auto", marginBottom: 20 }}>
      <div style={{ minWidth: 560 }}>
        {/* Header */}
        <div style={{ display: "grid", gridTemplateColumns: "72px repeat(7,1fr)" }}>
          <div style={{ ...cell, background: "rgba(255,255,255,0.03)", borderRadius: "12px 0 0 0" }} />
          {WEEK_DAYS.map((d, i) => {
            const isToday = WEEK_KEYS[i] === "2026-05-15";
            return (
              <div key={d} style={{
                ...cell, padding: "8px 4px", textAlign: "center",
                background: "rgba(255,255,255,0.03)",
                fontSize: 10, fontWeight: 600, letterSpacing: .4,
                color: isToday ? "#85B7EB" : "#4d4c65",
                textTransform: "uppercase",
                borderRadius: i === 6 ? "0 12px 0 0" : 0,
              }}>
                {d}{isToday ? " ●" : ""}
              </div>
            );
          })}
        </div>

        {/* Rows */}
        {rows.map((row, ri) => (
          <div key={ri} style={{ display: "grid", gridTemplateColumns: "72px repeat(7,1fr)" }}>
            {/* Row label */}
            <div style={{
              ...cell, padding: "8px", background: "rgba(255,255,255,0.02)",
              display: "flex", alignItems: "center", gap: 6,
              borderRadius: ri === rows.length - 1 ? "0 0 0 12px" : 0,
            }}>
              <Avatar initials={row.initials} bg={row.bg} text={row.text} size={22} />
              <span style={{ fontSize: 11, color: "#9997b4", fontWeight: 500 }}>{row.label}</span>
            </div>

            {/* Shift cells */}
            {WEEK_KEYS.map((key, ci) => {
              const type: ShiftType = (row.shifts[key] as ShiftType) || "off";
              const isToday = key === "2026-05-15";
              return (
                <div key={key} style={{
                  ...cell, padding: 5,
                  background: isToday ? "rgba(55,138,221,0.04)" : "transparent",
                  borderRadius: ri === rows.length - 1 && ci === 6 ? "0 0 12px 0" : 0,
                }}>
                  <ShiftPill type={type} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Upcoming Shifts ────────────────────────────────────────────────────────
function UpcomingShifts({ onSwapRequest }: { onSwapRequest: () => void }) {
  return (
    <>
      <SectionLabel>Your next shifts</SectionLabel>
      {MY_UPCOMING.map(shift => {
        const cfg = SHIFT_CONFIG[shift.type];
        const daysUntil = shift.isToday
          ? null
          : Math.ceil((new Date(shift.dateKey).getTime() - new Date("2026-05-15").getTime()) / 86400000);

        return (
          <div key={shift.id} style={{
            display: "flex", alignItems: "center", gap: 14,
            background: "rgba(255,255,255,0.02)",
            border: `1px solid ${shift.isToday ? "rgba(29,158,117,0.35)" : "rgba(255,255,255,0.07)"}`,
            borderRadius: 14, padding: "14px 16px", marginBottom: 10,
            transition: "border-color .15s",
          }}
            className="tt-shift-card"
          >
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: cfg.iconBg, display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 20, flexShrink: 0,
            }}>{cfg.icon}</div>

            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#e2e0f0" }}>
                {cfg.label} shift — {shift.date}
              </p>
              <p style={{ margin: "3px 0 0", fontSize: 12, color: "#4d4c65" }}>
                🕐 {shift.start} – {shift.end} &nbsp;·&nbsp; {shift.hours}h &nbsp;·&nbsp; {shift.location}
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {shift.isToday ? (
                <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 99, fontWeight: 600, background: "rgba(29,158,117,0.18)", color: "#5DCAA5" }}>
                  Active now
                </span>
              ) : (
                <>
                  <span style={{ fontSize: 11, color: "#4d4c65" }}>In {daysUntil}d</span>
                  <button onClick={onSwapRequest} style={{
                    padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 500,
                    border: "1px solid rgba(255,255,255,0.1)", background: "transparent",
                    color: "#9997b4", cursor: "pointer", transition: "all .15s",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(167,139,250,0.4)"; e.currentTarget.style.color = "#a78bfa"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#9997b4"; }}
                  >↔ Swap</button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}

// ── Swap Requests ──────────────────────────────────────────────────────────
function SwapRequests() {
  const [swaps, setSwaps] = useState<SwapRequest[]>(SWAP_REQUESTS);
  const [showForm, setShowForm] = useState(false);
  const [newSwap, setNewSwap] = useState({ targetMember: "", theirDate: "", yourDate: "" });
  const [toast, setToast] = useState("");

  const respond = (id: number, status: SwapStatus) => {
    setSwaps(s => s.map(sw => sw.id === id ? { ...sw, status } : sw));
    setToast(status === "approved" ? "✓ Swap accepted — schedules updated" : "✕ Swap declined");
    setTimeout(() => setToast(""), 3000);
  };

  const submitSwap = () => {
    if (!newSwap.targetMember) return;
    setToast("📤 Swap request sent to " + newSwap.targetMember);
    setShowForm(false);
    setNewSwap({ targetMember: "", theirDate: "", yourDate: "" });
    setTimeout(() => setToast(""), 3000);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "9px 12px", borderRadius: 8, fontSize: 13,
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)",
    color: "#e2e0f0", outline: "none", boxSizing: "border-box",
  };

  const pending = swaps.filter(s => s.status === "pending");
  const resolved = swaps.filter(s => s.status !== "pending");

  return (
    <>
      {toast && (
        <div style={{
          padding: "10px 16px", borderRadius: 10, marginBottom: 14, fontSize: 13, fontWeight: 500,
          background: toast.startsWith("✓") ? "rgba(29,158,117,0.18)" : toast.startsWith("📤") ? "rgba(55,138,221,0.18)" : "rgba(226,75,74,0.18)",
          color: toast.startsWith("✓") ? "#5DCAA5" : toast.startsWith("📤") ? "#85B7EB" : "#F09595",
          border: `1px solid ${toast.startsWith("✓") ? "rgba(29,158,117,0.3)" : toast.startsWith("📤") ? "rgba(55,138,221,0.3)" : "rgba(226,75,74,0.3)"}`,
        }}>{toast}</div>
      )}

      {pending.length > 0 && (
        <>
          <SectionLabel>Incoming requests — {pending.length} pending</SectionLabel>
          {pending.map(sw => (
            <div key={sw.id} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "14px 16px", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
                <Avatar initials={sw.fromMember.initials} bg={sw.fromMember.avatarBg} text={sw.fromMember.avatarText} size={34} />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#e2e0f0" }}>{sw.fromMember.name}</p>
                  <p style={{ margin: "3px 0 0", fontSize: 12, color: "#4d4c65" }}>Sent {sw.sentAt}</p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
                <div style={{ padding: "6px 12px", borderRadius: 8, background: SHIFT_CONFIG[sw.theirShift.type].bg, textAlign: "center" }}>
                  <p style={{ margin: 0, fontSize: 10, color: "#4d4c65" }}>Their shift</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, fontWeight: 600, color: SHIFT_CONFIG[sw.theirShift.type].text }}>{SHIFT_CONFIG[sw.theirShift.type].label} · {sw.theirShift.date}</p>
                  <p style={{ margin: "1px 0 0", fontSize: 11, color: "#4d4c65" }}>{sw.theirShift.time}</p>
                </div>
                <span style={{ fontSize: 18, color: "#4d4c65" }}>⇄</span>
                <div style={{ padding: "6px 12px", borderRadius: 8, background: SHIFT_CONFIG[sw.yourShift.type].bg, textAlign: "center" }}>
                  <p style={{ margin: 0, fontSize: 10, color: "#4d4c65" }}>Your shift</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, fontWeight: 600, color: SHIFT_CONFIG[sw.yourShift.type].text }}>{SHIFT_CONFIG[sw.yourShift.type].label} · {sw.yourShift.date}</p>
                  <p style={{ margin: "1px 0 0", fontSize: 11, color: "#4d4c65" }}>{sw.yourShift.time}</p>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => respond(sw.id, "approved")} style={{
                  flex: 1, padding: "9px 0", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
                  background: "rgba(29,158,117,0.2)", color: "#5DCAA5",
                }}>✓ Accept swap</button>
                <button onClick={() => respond(sw.id, "declined")} style={{
                  flex: 1, padding: "9px 0", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 500,
                  border: "1px solid rgba(226,75,74,0.3)", background: "rgba(226,75,74,0.1)", color: "#F09595",
                }}>✕ Decline</button>
              </div>
            </div>
          ))}
        </>
      )}

      {resolved.length > 0 && (
        <>
          <SectionLabel style={{ marginTop: 16 }}>Resolved</SectionLabel>
          {resolved.map(sw => (
            <div key={sw.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", opacity: 0.6 }}>
              <Avatar initials={sw.fromMember.initials} bg={sw.fromMember.avatarBg} text={sw.fromMember.avatarText} size={28} />
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: 13, color: "#9997b4" }}>{sw.fromMember.name} — {sw.theirShift.date}</span>
              </div>
              <span style={{ fontSize: 11, padding: "2px 9px", borderRadius: 99, fontWeight: 600, background: sw.status === "approved" ? "rgba(29,158,117,0.15)" : "rgba(226,75,74,0.15)", color: sw.status === "approved" ? "#5DCAA5" : "#F09595" }}>
                {sw.status === "approved" ? "Accepted" : "Declined"}
              </span>
            </div>
          ))}
        </>
      )}

      {pending.length === 0 && resolved.length === 0 && (
        <div style={{ padding: "28px 0", textAlign: "center" }}>
          <div style={{ fontSize: 28, marginBottom: 8 }}>🔄</div>
          <p style={{ fontSize: 13, color: "#4d4c65" }}>No swap requests yet.</p>
        </div>
      )}

      {/* Request a swap form */}
      {showForm ? (
        <div style={{ marginTop: 16, padding: 16, borderRadius: 14, background: "rgba(124,58,237,0.08)", border: "1px solid rgba(167,139,250,0.2)" }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#a78bfa", marginBottom: 12 }}>↔ New swap request</p>
          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 4, textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>Swap with</label>
          <select value={newSwap.targetMember} onChange={e => setNewSwap(p => ({ ...p, targetMember: e.target.value }))}
            style={{ ...inputStyle, marginBottom: 10 }}>
            <option value="">Select teammate…</option>
            {TEAM.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
          </select>
          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 4, textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>Your shift to give up</label>
          <input style={{ ...inputStyle, marginBottom: 10 }} placeholder="e.g. Fri May 16 — Morning" value={newSwap.yourDate} onChange={e => setNewSwap(p => ({ ...p, yourDate: e.target.value }))} />
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#9997b4", cursor: "pointer", fontSize: 13 }}>Cancel</button>
            <button onClick={submitSwap} style={{ flex: 1, padding: "9px 0", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Send request</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} style={{
          marginTop: 14, width: "100%", padding: "10px 0", borderRadius: 12,
          border: "1px dashed rgba(167,139,250,0.3)", background: "rgba(124,58,237,0.06)",
          color: "#a78bfa", cursor: "pointer", fontSize: 13, fontWeight: 500,
        }}>+ Request a shift swap</button>
      )}
    </>
  );
}

// ── History ────────────────────────────────────────────────────────────────
function ShiftHistory() {
  const [filter, setFilter] = useState<ShiftType | "all">("all");
  const filtered = filter === "all" ? HISTORY : HISTORY.filter(h => h.type === filter);

  return (
    <>
      <div style={{ display: "flex", gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
        {(["all", "morning", "evening", "night"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "5px 12px", borderRadius: 99, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 500,
            background: filter === f ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.04)",
            color: filter === f ? "#d4c8ff" : "#4d4c65",
            textTransform: "capitalize",
          }}>{f === "all" ? "All shifts" : SHIFT_CONFIG[f].label}</button>
        ))}
      </div>

      {filtered.map((h, i) => {
        const cfg = SHIFT_CONFIG[h.type];
        return (
          <div key={h.id} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
          }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: cfg.iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{cfg.icon}</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#e2e0f0" }}>{cfg.label} shift — {h.date}</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#4d4c65" }}>{h.start} – {h.end} · {h.location}</p>
              {h.managerNote && <p style={{ margin: "3px 0 0", fontSize: 11, color: "#7b6ab0", fontStyle: "italic" }}>"{h.managerNote}"</p>}
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#9997b4" }}>{h.hours}h</p>
              {h.overtime && <p style={{ margin: "2px 0 0", fontSize: 10, color: "#EF9F27" }}>+{h.overtime}h OT</p>}
            </div>
          </div>
        );
      })}
    </>
  );
}

// ── Monthly Summary ────────────────────────────────────────────────────────
function MonthlySummary() {
  const breakdown = [
    { type: "morning" as ShiftType, count: 12, hours: 96 },
    { type: "evening" as ShiftType, count: 6,  hours: 48 },
    { type: "night"   as ShiftType, count: 3,  hours: 24 },
  ];
  const totalHours = breakdown.reduce((s, b) => s + b.hours, 0);
  const totalShifts = breakdown.reduce((s, b) => s + b.count, 0);

  const statItems = [
    { label: "Total shifts", value: totalShifts, sub: "This month" },
    { label: "Total hours", value: `${totalHours}h`, sub: "Of 168 target" },
    { label: "Days off", value: 9, sub: "Weekends + holidays" },
    { label: "Overtime", value: "2h 40m", sub: "Approved" },
  ];

  return (
    <>
      <SectionLabel>May 2026 summary</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        {statItems.map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#4d4c65", textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>{s.label}</p>
            <p style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 700, color: "#e2e0f0" }}>{s.value}</p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: "#4d4c65" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <SectionLabel>Shift type breakdown</SectionLabel>
      {breakdown.map(b => {
        const cfg = SHIFT_CONFIG[b.type];
        const pct = Math.round((b.hours / totalHours) * 100);
        return (
          <div key={b.type} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
              <span style={{ fontSize: 13, color: "#e2e0f0", display: "flex", alignItems: "center", gap: 6 }}>
                <span>{cfg.icon}</span> {cfg.label}
              </span>
              <span style={{ fontSize: 12, color: cfg.text, fontWeight: 600 }}>{b.count} shifts · {b.hours}h</span>
            </div>
            <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.07)" }}>
              <div style={{ height: "100%", borderRadius: 99, width: `${pct}%`, background: cfg.text, transition: "width .6s ease" }} />
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: 16, padding: "14px 16px", borderRadius: 12, background: "rgba(55,138,221,0.08)", border: "1px solid rgba(55,138,221,0.2)" }}>
        <p style={{ margin: 0, fontSize: 13, color: "#85B7EB", fontWeight: 600 }}>📊 Productivity insight</p>
        <p style={{ margin: "6px 0 0", fontSize: 12, color: "#4d4c65", lineHeight: 1.6 }}>
          You completed <strong style={{ color: "#e2e0f0" }}>100%</strong> of your assigned shifts this month with <strong style={{ color: "#e2e0f0" }}>2 overtime sessions</strong>. Morning shifts are your most frequent type (57%).
        </p>
      </div>
    </>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function ShiftsSection() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("schedule");

  const pendingSwaps = SWAP_REQUESTS.filter(s => s.status === "pending").length;

  const TABS: { key: ActiveTab; label: string }[] = [
    { key: "schedule", label: "Schedule" },
    { key: "upcoming", label: "Upcoming" },
    { key: "swaps",    label: `Swaps${pendingSwaps > 0 ? ` (${pendingSwaps})` : ""}` },
    { key: "history",  label: "History" },
    { key: "summary",  label: "Summary" },
  ];

  const stats = [
    { label: "This week", value: "5",         sub: "Shifts assigned",       color: "#e2e0f0" },
    { label: "Next shift",value: "Tomorrow",   sub: "Morning · 9:00 AM",    color: "#85B7EB" },
    { label: "Swap reqs", value: String(pendingSwaps), sub: "Pending approval", color: pendingSwaps > 0 ? "#EF9F27" : "#e2e0f0" },
    { label: "Hours/week",value: "40",         sub: "5 × 8h shifts",        color: "#e2e0f0" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#13112a",
      color: "#e2e0f0",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      padding: "28px 24px",
    }}>
      {/* Page header */}
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#f0eeff" }}>Shifts</h1>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "#4d4c65" }}>View your schedule, manage shift swaps, and track your work hours</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 22 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#4d4c65", textTransform: "uppercase", letterSpacing: .6, fontWeight: 700 }}>{s.label}</p>
            <p style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: "#4d4c65" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 12 }}>
        {(["morning","evening","night"] as ShiftType[]).map(t => {
          const cfg = SHIFT_CONFIG[t];
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#7b7a96" }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: cfg.bg, border: `1px solid ${cfg.text}66` }} />
              {cfg.icon} {cfg.label} · {cfg.time}
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 2, borderBottom: "1px solid rgba(255,255,255,0.07)", marginBottom: 20 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            padding: "9px 16px", border: "none", borderBottom: `2px solid ${activeTab === t.key ? "#7c3aed" : "transparent"}`,
            background: "transparent", cursor: "pointer", fontSize: 13, marginBottom: -1,
            color: activeTab === t.key ? "#a78bfa" : "#4d4c65",
            fontWeight: activeTab === t.key ? 600 : 400,
            transition: "all .15s",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "schedule" && <WeeklyGrid />}
      {activeTab === "upcoming" && <UpcomingShifts onSwapRequest={() => setActiveTab("swaps")} />}
      {activeTab === "swaps"    && <SwapRequests />}
      {activeTab === "history"  && <ShiftHistory />}
      {activeTab === "summary"  && <MonthlySummary />}
    </div>
  );
}