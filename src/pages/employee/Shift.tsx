import { useState } from "react";

// ── Types ──────────────────────────────────────────────────────────────────
type ShiftType = "morning" | "evening" | "night" | "off";
type SwapStatus = "pending" | "approved" | "declined";
type ActiveTab = "schedule" | "upcoming" | "swaps" | "history" | "summary";
type ToastType = "approved" | "declined" | "sent";

interface ShiftConfig {
  label: string;
  time: string;
  bg: string;
  text: string;
  iconBg: string;
  icon: string;
  border: string;
}

interface Shift {
  id: number;
  type: ShiftType;
  date: string;
  dateKey: string;
  start: string;
  end: string;
  hours: number;
  location: string;
  isToday?: boolean;
}

interface TeamMember {
  id: number;
  name: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
  shifts: Record<string, ShiftType>;
}

interface SwapShiftDetail {
  date: string;
  type: ShiftType;
  time: string;
}

interface SwapMember {
  name: string;
  initials: string;
  avatarBg: string;
  avatarText: string;
}

interface SwapRequest {
  id: number;
  fromMember: SwapMember;
  theirShift: SwapShiftDetail;
  yourShift: SwapShiftDetail;
  status: SwapStatus;
  sentAt: string;
}

interface HistoryEntry {
  id: number;
  type: ShiftType;
  date: string;
  start: string;
  end: string;
  hours: number;
  location: string;
  managerNote?: string;
  overtime?: number;
}

interface StatItem {
  label: string;
  value: string | number;
  sub: string;
  color: string;
}

interface AvatarProps {
  initials: string;
  bg: string;
  text: string;
  size?: number;
}

interface SectionLabelProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

interface ShiftPillProps {
  type: ShiftType;
}

interface UpcomingShiftsProps {
  onSwapRequest: () => void;
}

interface ToastState {
  msg: string;
  type: ToastType;
}

// ── Constants ──────────────────────────────────────────────────────────────
const SHIFT_CONFIG: Record<ShiftType, ShiftConfig> = {
  morning: { label: "Morning", time: "9:00 AM – 5:00 PM",   bg: "rgba(55,138,221,0.15)",  text: "#85B7EB", iconBg: "rgba(55,138,221,0.12)",  icon: "☀️", border: "rgba(55,138,221,0.25)"  },
  evening: { label: "Evening", time: "2:00 PM – 10:00 PM",  bg: "rgba(186,117,23,0.15)",  text: "#EF9F27", iconBg: "rgba(186,117,23,0.12)",  icon: "🌅", border: "rgba(186,117,23,0.25)"  },
  night:   { label: "Night",   time: "10:00 PM – 6:00 AM",  bg: "rgba(124,58,237,0.18)",  text: "#AFA9EC", iconBg: "rgba(124,58,237,0.12)",  icon: "🌙", border: "rgba(124,58,237,0.25)"  },
  off:     { label: "Day off", time: "—",                   bg: "rgba(255,255,255,0.03)", text: "#4d4c65", iconBg: "rgba(255,255,255,0.04)", icon: "—",  border: "rgba(255,255,255,0.05)" },
};

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEK_KEYS = [
  "2026-05-12","2026-05-13","2026-05-14","2026-05-15",
  "2026-05-16","2026-05-17","2026-05-18",
];
const TODAY = "2026-05-15";

// ── Mock Data ──────────────────────────────────────────────────────────────
const MY_SCHEDULE: Record<string, ShiftType> = {
  "2026-05-12": "morning", "2026-05-13": "morning", "2026-05-14": "evening",
  "2026-05-15": "morning", "2026-05-16": "morning",
  "2026-05-17": "off",     "2026-05-18": "off",
};

const MY_UPCOMING: Shift[] = [
  { id: 1, type: "morning", date: "Thu, May 15", dateKey: "2026-05-15", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Product floor", isToday: true },
  { id: 2, type: "morning", date: "Fri, May 16", dateKey: "2026-05-16", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Product floor" },
  { id: 3, type: "evening", date: "Wed, May 21", dateKey: "2026-05-21", start: "2:00 PM",  end: "10:00 PM",  hours: 8, location: "Operations" },
  { id: 4, type: "night",   date: "Thu, May 22", dateKey: "2026-05-22", start: "10:00 PM", end: "6:00 AM",   hours: 8, location: "Security" },
  { id: 5, type: "morning", date: "Fri, May 23", dateKey: "2026-05-23", start: "9:00 AM",  end: "5:00 PM",   hours: 8, location: "Product floor" },
];

const TEAM: TeamMember[] = [
  { id: 1, name: "Karan Patel",  initials: "KP", avatarBg: "rgba(124,58,237,0.25)", avatarText: "#AFA9EC",
    shifts: { "2026-05-12": "evening","2026-05-13": "off","2026-05-14": "morning","2026-05-15": "evening","2026-05-16": "night","2026-05-17": "morning","2026-05-18": "off" } },
  { id: 2, name: "Aisha Malik",  initials: "AM", avatarBg: "rgba(29,158,117,0.25)",  avatarText: "#5DCAA5",
    shifts: { "2026-05-12": "night","2026-05-13": "night","2026-05-14": "off","2026-05-15": "off","2026-05-16": "evening","2026-05-17": "night","2026-05-18": "night" } },
  { id: 3, name: "James Carter", initials: "JC", avatarBg: "rgba(212,83,126,0.25)",  avatarText: "#ED93B1",
    shifts: { "2026-05-12": "morning","2026-05-13": "evening","2026-05-14": "morning","2026-05-15": "morning","2026-05-16": "off","2026-05-17": "evening","2026-05-18": "morning" } },
];

const SWAP_REQUESTS_INIT: SwapRequest[] = [
  { id: 1,
    fromMember: { name: "Karan Patel",  initials: "KP", avatarBg: "rgba(124,58,237,0.25)", avatarText: "#AFA9EC" },
    theirShift: { date: "Fri, May 16", type: "night",   time: "10 PM–6 AM" },
    yourShift:  { date: "Fri, May 16", type: "morning", time: "9 AM–5 PM"  },
    status: "pending", sentAt: "2 hours ago" },
  { id: 2,
    fromMember: { name: "Aisha Malik",  initials: "AM", avatarBg: "rgba(29,158,117,0.25)",  avatarText: "#5DCAA5" },
    theirShift: { date: "Sat, May 17", type: "night",   time: "10 PM–6 AM" },
    yourShift:  { date: "Sat, May 17", type: "off",     time: "Day off"    },
    status: "pending", sentAt: "Yesterday" },
];

const HISTORY: HistoryEntry[] = [
  { id: 10, type: "morning", date: "Wed, May 14", start: "9:00 AM",  end: "5:00 PM",  hours: 8, location: "Operations",    managerNote: "Covered for Karan" },
  { id: 11, type: "morning", date: "Tue, May 13", start: "9:00 AM",  end: "5:00 PM",  hours: 8, location: "Product floor" },
  { id: 12, type: "morning", date: "Mon, May 12", start: "9:00 AM",  end: "5:00 PM",  hours: 8, location: "Product floor" },
  { id: 13, type: "evening", date: "Fri, May 9",  start: "2:00 PM",  end: "10:00 PM", hours: 8, location: "Operations",    overtime: 1 },
  { id: 14, type: "night",   date: "Thu, May 8",  start: "10:00 PM", end: "6:00 AM",  hours: 8, location: "Security" },
  { id: 15, type: "morning", date: "Wed, May 7",  start: "9:00 AM",  end: "5:00 PM",  hours: 8, location: "Product floor" },
];

// ── Shared Sub-components ──────────────────────────────────────────────────
function Avatar({ initials, bg, text, size = 32 }: AvatarProps) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: bg, color: text,
      fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.33, flexShrink: 0, border: "1.5px solid rgba(255,255,255,0.08)",
      letterSpacing: 0.3,
    }}>{initials}</div>
  );
}

function SectionLabel({ children, style = {} }: SectionLabelProps) {
  return (
    <p style={{
      fontSize: 10, fontWeight: 700, color: "#4d4c65", letterSpacing: 1.2,
      textTransform: "uppercase", marginBottom: 14, marginTop: 0, ...style,
    }}>{children}</p>
  );
}

function ShiftPill({ type }: ShiftPillProps) {
  const cfg = SHIFT_CONFIG[type];
  if (type === "off") {
    return (
      <span style={{ fontSize: 10, color: "#3d3c55", display: "block", padding: "5px 2px", textAlign: "center", fontWeight: 500 }}>
        Off
      </span>
    );
  }
  return (
    <span style={{
      display: "block", padding: "4px 5px", borderRadius: 6,
      background: cfg.bg, color: cfg.text,
      fontSize: 10, fontWeight: 600, lineHeight: 1.4, textAlign: "center",
      border: `1px solid ${cfg.border}`,
    }}>
      {cfg.label}<br />
      <span style={{ fontWeight: 400, opacity: 0.75 }}>{cfg.time.split("–")[0].trim()}</span>
    </span>
  );
}

// ── Tab: Schedule (Weekly Grid) ────────────────────────────────────────────
function WeeklyGrid() {
  const rows = [
    { label: "You", initials: "Me", bg: "rgba(55,138,221,0.22)", text: "#85B7EB", shifts: MY_SCHEDULE },
    ...TEAM.map(m => ({ label: m.name.split(" ")[0], initials: m.initials, bg: m.avatarBg, text: m.avatarText, shifts: m.shifts })),
  ];

  const cell: React.CSSProperties = {
    borderRight: "1px solid rgba(255,255,255,0.04)",
    borderBottom: "1px solid rgba(255,255,255,0.04)",
  };

  return (
    <div>
      <SectionLabel>Week of May 12–18, 2026</SectionLabel>
      <div style={{ overflowX: "auto", borderRadius: 14, border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.015)" }}>
        <div style={{ minWidth: 540 }}>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "80px repeat(7,1fr)" }}>
            <div style={{ ...cell, padding: "10px 8px", background: "rgba(255,255,255,0.02)" }} />
            {WEEK_DAYS.map((d, i) => {
              const isToday = WEEK_KEYS[i] === TODAY;
              return (
                <div key={d} style={{
                  ...cell, padding: "10px 4px", textAlign: "center",
                  background: isToday ? "rgba(55,138,221,0.07)" : "rgba(255,255,255,0.02)",
                  fontSize: 10, fontWeight: 700, letterSpacing: 0.5,
                  color: isToday ? "#85B7EB" : "#4d4c65", textTransform: "uppercase",
                }}>
                  {d}{isToday && <span style={{ color: "#85B7EB", marginLeft: 2 }}>●</span>}
                </div>
              );
            })}
          </div>

          {/* Rows */}
          {rows.map((row, ri) => (
            <div key={ri} style={{ display: "grid", gridTemplateColumns: "80px repeat(7,1fr)" }}>
              <div style={{ ...cell, padding: "8px 10px", background: "rgba(255,255,255,0.015)", display: "flex", alignItems: "center", gap: 7 }}>
                <Avatar initials={row.initials} bg={row.bg} text={row.text} size={24} />
                <span style={{ fontSize: 11, color: "#8e8caa", fontWeight: 500 }}>{row.label}</span>
              </div>
              {WEEK_KEYS.map((key) => {
                const type: ShiftType = (row.shifts[key] as ShiftType) || "off";
                const isToday = key === TODAY;
                return (
                  <div key={key} style={{ ...cell, padding: 5, background: isToday ? "rgba(55,138,221,0.05)" : "transparent" }}>
                    <ShiftPill type={type} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
        {(["morning", "evening", "night"] as ShiftType[]).map(t => {
          const cfg = SHIFT_CONFIG[t];
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11, color: "#6e6c87" }}>
              <div style={{ width: 9, height: 9, borderRadius: 3, background: cfg.bg, border: `1px solid ${cfg.border}` }} />
              {cfg.icon} {cfg.label} · {cfg.time}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Tab: Upcoming Shifts ───────────────────────────────────────────────────
function UpcomingShifts({ onSwapRequest }: UpcomingShiftsProps) {
  return (
    <div>
      <SectionLabel>Your next shifts</SectionLabel>
      {MY_UPCOMING.map(shift => {
        const cfg = SHIFT_CONFIG[shift.type];
        const daysUntil = shift.isToday
          ? null
          : Math.ceil((new Date(shift.dateKey).getTime() - new Date(TODAY).getTime()) / 86400000);

        return (
          <div key={shift.id} style={{
            display: "flex", alignItems: "center", gap: 14,
            background: shift.isToday ? "rgba(29,158,117,0.06)" : "rgba(255,255,255,0.02)",
            border: `1px solid ${shift.isToday ? "rgba(29,158,117,0.3)" : "rgba(255,255,255,0.07)"}`,
            borderRadius: 14, padding: "14px 16px", marginBottom: 10,
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12, background: cfg.iconBg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 21, flexShrink: 0, border: `1px solid ${cfg.border}`,
            }}>{cfg.icon}</div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#e2e0f0" }}>
                {cfg.label} shift — {shift.date}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#5d5b78" }}>
                🕐 {shift.start} – {shift.end} &nbsp;·&nbsp; {shift.hours}h &nbsp;·&nbsp; 📍 {shift.location}
              </p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              {shift.isToday ? (
                <span style={{
                  fontSize: 11, padding: "4px 11px", borderRadius: 99, fontWeight: 700,
                  background: "rgba(29,158,117,0.18)", color: "#5DCAA5", border: "1px solid rgba(29,158,117,0.3)",
                }}>Active now</span>
              ) : (
                <>
                  <span style={{ fontSize: 11, color: "#4d4c65", minWidth: 30 }}>In {daysUntil}d</span>
                  <button onClick={onSwapRequest} style={{
                    padding: "6px 13px", borderRadius: 8, fontSize: 12, fontWeight: 500,
                    border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.03)",
                    color: "#9997b4", cursor: "pointer",
                  }}>↔ Swap</button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Tab: Swap Requests ─────────────────────────────────────────────────────
function SwapRequests() {
  const [swaps, setSwaps] = useState<SwapRequest[]>(SWAP_REQUESTS_INIT);
  const [showForm, setShowForm] = useState(false);
  const [newSwap, setNewSwap] = useState({ targetMember: "", yourDate: "" });
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (msg: string, type: ToastType) => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const respond = (id: number, status: SwapStatus) => {
    setSwaps(s => s.map(sw => sw.id === id ? { ...sw, status } : sw));
    showToast(
      status === "approved" ? "✓ Swap accepted — schedules updated" : "✕ Swap declined",
      status as ToastType,
    );
  };

  const submitSwap = () => {
    if (!newSwap.targetMember) return;
    showToast("📤 Swap request sent to " + newSwap.targetMember, "sent");
    setShowForm(false);
    setNewSwap({ targetMember: "", yourDate: "" });
  };

  const pending  = swaps.filter(s => s.status === "pending");
  const resolved = swaps.filter(s => s.status !== "pending");

  const toastColors: Record<ToastType, { bg: string; border: string; color: string }> = {
    approved: { bg: "rgba(29,158,117,0.16)",  border: "rgba(29,158,117,0.3)", color: "#5DCAA5" },
    declined: { bg: "rgba(226,75,74,0.14)",   border: "rgba(226,75,74,0.3)",  color: "#F09595" },
    sent:     { bg: "rgba(55,138,221,0.14)",  border: "rgba(55,138,221,0.3)", color: "#85B7EB" },
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "9px 12px", borderRadius: 9, fontSize: 13,
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)",
    color: "#e2e0f0", outline: "none", boxSizing: "border-box",
  };

  return (
    <div>
      {toast && (
        <div style={{
          padding: "11px 16px", borderRadius: 10, marginBottom: 16, fontSize: 13, fontWeight: 500,
          background: toastColors[toast.type].bg,
          color: toastColors[toast.type].color,
          border: `1px solid ${toastColors[toast.type].border}`,
        }}>{toast.msg}</div>
      )}

      {pending.length > 0 && (
        <>
          <SectionLabel>Incoming requests — {pending.length} pending</SectionLabel>
          {pending.map(sw => (
            <div key={sw.id} style={{
              background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 14, padding: "16px", marginBottom: 12,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 14 }}>
                <Avatar initials={sw.fromMember.initials} bg={sw.fromMember.avatarBg} text={sw.fromMember.avatarText} size={36} />
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#e2e0f0" }}>{sw.fromMember.name}</p>
                  <p style={{ margin: "3px 0 0", fontSize: 12, color: "#4d4c65" }}>Sent {sw.sentAt}</p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
                {([
                  { label: "Their shift", shift: sw.theirShift },
                  { label: "Your shift",  shift: sw.yourShift  },
                ] as { label: string; shift: SwapShiftDetail }[]).map(({ label, shift }, idx) => (
                  <div key={idx} style={{
                    flex: 1, minWidth: 120, padding: "10px 14px", borderRadius: 10, textAlign: "center",
                    background: SHIFT_CONFIG[shift.type].bg,
                    border: `1px solid ${SHIFT_CONFIG[shift.type].border}`,
                  }}>
                    <p style={{ margin: 0, fontSize: 10, color: "#5d5b78", textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 700 }}>{label}</p>
                    <p style={{ margin: "4px 0 1px", fontSize: 13, fontWeight: 700, color: SHIFT_CONFIG[shift.type].text }}>
                      {SHIFT_CONFIG[shift.type].label}
                    </p>
                    <p style={{ margin: 0, fontSize: 11, color: "#5d5b78" }}>{shift.date} · {shift.time}</p>
                  </div>
                ))}
                <span style={{ fontSize: 20, color: "#3d3c55" }}>⇄</span>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => respond(sw.id, "approved")} style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, border: "none", cursor: "pointer",
                  fontSize: 13, fontWeight: 700, background: "rgba(29,158,117,0.2)", color: "#5DCAA5",
                }}>✓ Accept swap</button>
                <button onClick={() => respond(sw.id, "declined")} style={{
                  flex: 1, padding: "10px 0", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600,
                  border: "1px solid rgba(226,75,74,0.3)", background: "rgba(226,75,74,0.08)", color: "#F09595",
                }}>✕ Decline</button>
              </div>
            </div>
          ))}
        </>
      )}

      {resolved.length > 0 && (
        <>
          <SectionLabel style={{ marginTop: 8 }}>Resolved</SectionLabel>
          {resolved.map(sw => (
            <div key={sw.id} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
              borderBottom: "1px solid rgba(255,255,255,0.05)", opacity: 0.55,
            }}>
              <Avatar initials={sw.fromMember.initials} bg={sw.fromMember.avatarBg} text={sw.fromMember.avatarText} size={28} />
              <span style={{ flex: 1, fontSize: 13, color: "#9997b4" }}>{sw.fromMember.name} — {sw.theirShift.date}</span>
              <span style={{
                fontSize: 11, padding: "3px 10px", borderRadius: 99, fontWeight: 700,
                background: sw.status === "approved" ? "rgba(29,158,117,0.15)" : "rgba(226,75,74,0.15)",
                color: sw.status === "approved" ? "#5DCAA5" : "#F09595",
              }}>
                {sw.status === "approved" ? "Accepted" : "Declined"}
              </span>
            </div>
          ))}
        </>
      )}

      {pending.length === 0 && resolved.length === 0 && (
        <div style={{ padding: "36px 0", textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>🔄</div>
          <p style={{ fontSize: 13, color: "#4d4c65" }}>No swap requests yet.</p>
        </div>
      )}

      {showForm ? (
        <div style={{ marginTop: 18, padding: 16, borderRadius: 14, background: "rgba(124,58,237,0.07)", border: "1px solid rgba(167,139,250,0.2)" }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: "#a78bfa", marginBottom: 14 }}>↔ New swap request</p>
          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 700 }}>Swap with</label>
          <select
            value={newSwap.targetMember}
            onChange={e => setNewSwap(p => ({ ...p, targetMember: e.target.value }))}
            style={{ ...inp, marginBottom: 12 }}
          >
            <option value="">Select teammate…</option>
            {TEAM.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
          </select>
          <label style={{ display: "block", fontSize: 10, color: "#7b7a96", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 700 }}>Your shift to give up</label>
          <input
            style={{ ...inp, marginBottom: 14 }}
            placeholder="e.g. Fri May 16 — Morning"
            value={newSwap.yourDate}
            onChange={e => setNewSwap(p => ({ ...p, yourDate: e.target.value }))}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "#9997b4", cursor: "pointer", fontSize: 13 }}>Cancel</button>
            <button onClick={submitSwap} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#7c3aed,#a855f7)", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>Send request</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setShowForm(true)} style={{
          marginTop: 16, width: "100%", padding: "11px 0", borderRadius: 12,
          border: "1px dashed rgba(167,139,250,0.3)", background: "rgba(124,58,237,0.05)",
          color: "#a78bfa", cursor: "pointer", fontSize: 13, fontWeight: 500,
        }}>+ Request a shift swap</button>
      )}
    </div>
  );
}

// ── Tab: History ───────────────────────────────────────────────────────────
function ShiftHistory() {
  const [filter, setFilter] = useState<ShiftType | "all">("all");
  const filtered = filter === "all" ? HISTORY : HISTORY.filter(h => h.type === filter);

  return (
    <div>
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {(["all", "morning", "evening", "night"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "5px 14px", borderRadius: 99, border: "none", cursor: "pointer",
            fontSize: 11, fontWeight: 600, textTransform: "capitalize", letterSpacing: 0.3,
            background: filter === f ? "rgba(124,58,237,0.45)" : "rgba(255,255,255,0.04)",
            color: filter === f ? "#d4c8ff" : "#4d4c65",
          }}>
            {f === "all" ? "All shifts" : SHIFT_CONFIG[f].label}
          </button>
        ))}
      </div>

      {filtered.map(h => {
        const cfg = SHIFT_CONFIG[h.type];
        return (
          <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 13, padding: "13px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10, background: cfg.iconBg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 17, flexShrink: 0, border: `1px solid ${cfg.border}`,
            }}>{cfg.icon}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#e2e0f0" }}>{cfg.label} shift — {h.date}</p>
              <p style={{ margin: "3px 0 0", fontSize: 11, color: "#5d5b78" }}>{h.start} – {h.end} · {h.location}</p>
              {h.managerNote && <p style={{ margin: "3px 0 0", fontSize: 11, color: "#7b6ab0", fontStyle: "italic" }}>"{h.managerNote}"</p>}
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#9997b4" }}>{h.hours}h</p>
              {h.overtime && <p style={{ margin: "2px 0 0", fontSize: 10, color: "#EF9F27", fontWeight: 600 }}>+{h.overtime}h OT</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Tab: Monthly Summary ───────────────────────────────────────────────────
function MonthlySummary() {
  const breakdown: { type: ShiftType; count: number; hours: number }[] = [
    { type: "morning", count: 12, hours: 96 },
    { type: "evening", count: 6,  hours: 48 },
    { type: "night",   count: 3,  hours: 24 },
  ];
  const totalHours  = breakdown.reduce((s, b) => s + b.hours, 0);
  const totalShifts = breakdown.reduce((s, b) => s + b.count, 0);

  const statItems: StatItem[] = [
    { label: "Total shifts", value: totalShifts,    sub: "This month",          color: "#e2e0f0" },
    { label: "Total hours",  value: `${totalHours}h`, sub: "Of 168 target",     color: "#e2e0f0" },
    { label: "Days off",     value: 9,              sub: "Weekends + holidays",  color: "#e2e0f0" },
    { label: "Overtime",     value: "2h 40m",       sub: "Approved",             color: "#EF9F27" },
  ];

  return (
    <div>
      <SectionLabel>May 2026 summary</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 22 }}>
        {statItems.map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "15px 16px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#4d4c65", textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 700 }}>{s.label}</p>
            <p style={{ margin: "5px 0 0", fontSize: 24, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</p>
            <p style={{ margin: "4px 0 0", fontSize: 11, color: "#4d4c65" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <SectionLabel>Shift type breakdown</SectionLabel>
      {breakdown.map(b => {
        const cfg = SHIFT_CONFIG[b.type];
        const pct = Math.round((b.hours / totalHours) * 100);
        return (
          <div key={b.type} style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 13, color: "#c4c2da", display: "flex", alignItems: "center", gap: 7 }}>
                <span>{cfg.icon}</span>{cfg.label}
              </span>
              <span style={{ fontSize: 12, color: cfg.text, fontWeight: 700 }}>{b.count} shifts · {b.hours}h</span>
            </div>
            <div style={{ height: 7, borderRadius: 99, background: "rgba(255,255,255,0.06)" }}>
              <div style={{ height: "100%", borderRadius: 99, width: `${pct}%`, background: cfg.text }} />
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 10, color: "#4d4c65" }}>{pct}% of total hours</p>
          </div>
        );
      })}

      <div style={{ marginTop: 20, padding: "15px 16px", borderRadius: 12, background: "rgba(55,138,221,0.07)", border: "1px solid rgba(55,138,221,0.18)" }}>
        <p style={{ margin: 0, fontSize: 13, color: "#85B7EB", fontWeight: 600 }}>📊 Productivity insight</p>
        <p style={{ margin: "7px 0 0", fontSize: 12, color: "#5d5b78", lineHeight: 1.7 }}>
          You completed <strong style={{ color: "#e2e0f0" }}>100%</strong> of assigned shifts this month with{" "}
          <strong style={{ color: "#e2e0f0" }}>2 overtime sessions</strong>. Morning shifts are your most frequent (57% of total hours).
        </p>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function Shift() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("schedule");
  const pendingSwaps = SWAP_REQUESTS_INIT.filter(s => s.status === "pending").length;

  const TABS: { key: ActiveTab; label: string }[] = [
    { key: "schedule", label: "Schedule" },
    { key: "upcoming", label: "Upcoming" },
    { key: "swaps",    label: `Swaps${pendingSwaps > 0 ? ` (${pendingSwaps})` : ""}` },
    { key: "history",  label: "History" },
    { key: "summary",  label: "Summary" },
  ];

  const stats: StatItem[] = [
    { label: "This week",  value: "5",                  sub: "Shifts assigned",    color: "#e2e0f0" },
    { label: "Next shift", value: "Tomorrow",            sub: "Morning · 9:00 AM", color: "#85B7EB" },
    { label: "Swap reqs",  value: String(pendingSwaps), sub: "Pending approval",   color: pendingSwaps > 0 ? "#EF9F27" : "#e2e0f0" },
    { label: "Hours/week", value: "40",                 sub: "5 × 8h shifts",      color: "#e2e0f0" },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: "#13112a", color: "#e2e0f0",
      fontFamily: "'Segoe UI', system-ui, sans-serif", padding: "28px 24px 48px",
    }}>
      {/* Page header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#f0eeff", letterSpacing: -0.3 }}>Shifts</h1>
        <p style={{ margin: "5px 0 0", fontSize: 13, color: "#4d4c65" }}>
          View your schedule, manage shift swaps, and track your work hours
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
            <p style={{ margin: 0, fontSize: 10, color: "#4d4c65", textTransform: "uppercase", letterSpacing: 0.6, fontWeight: 700 }}>{s.label}</p>
            <p style={{ margin: "5px 0 0", fontSize: 22, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</p>
            <p style={{ margin: "4px 0 0", fontSize: 11, color: "#4d4c65" }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.07)", marginBottom: 22 }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            padding: "9px 18px", border: "none",
            borderBottom: `2px solid ${activeTab === t.key ? "#7c3aed" : "transparent"}`,
            background: "transparent", cursor: "pointer", fontSize: 13, marginBottom: -1,
            color: activeTab === t.key ? "#c4aeff" : "#4d4c65",
            fontWeight: activeTab === t.key ? 600 : 400, transition: "color .15s",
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